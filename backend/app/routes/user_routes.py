from __future__ import annotations

from firebase_admin import firestore
from flask import Blueprint, current_app, g, jsonify, request

from app.decorators import require_auth
from app.utils.firestore_errors import handle_firestore_errors

user_bp = Blueprint("user", __name__)


def _clean_string_list(value) -> list[str]:
    if not isinstance(value, list):
        return []
    return [str(c).strip() for c in value if str(c).strip()]


def _normalize_doc(data: dict, email: str | None) -> dict:
    cities = data.get("savedCities") or []
    cities = _clean_string_list(cities) if isinstance(cities, list) else []
    return {
        "savedCities": cities,
        "username": str(data.get("username") or "").strip(),
        "locationCity": str(data.get("locationCity") or "").strip(),
        "locationCountry": str(data.get("locationCountry") or "").strip(),
        "alertsEnabled": bool(data.get("alertsEnabled", False)),
        "email": email or str(data.get("email") or ""),
    }


def _json_profile(norm: dict) -> dict:
    return {
        "savedCities": norm["savedCities"],
        "username": norm["username"],
        "locationCity": norm["locationCity"],
        "locationCountry": norm["locationCountry"],
        "alertsEnabled": norm["alertsEnabled"],
        "email": norm["email"],
    }


@user_bp.get("/profile")
@require_auth
@handle_firestore_errors
def get_profile():
    db = current_app.extensions["firestore_db"]
    ref = db.collection("users").document(g.uid)
    snap = ref.get()
    base = snap.to_dict() if snap.exists else {}
    norm = _normalize_doc(base, g.email)
    if not norm["username"]:
        fd = getattr(g, "firebase_display_name", None)
        if fd:
            norm = {**norm, "username": fd}
    return jsonify(_json_profile(norm))


@user_bp.put("/profile")
@require_auth
@handle_firestore_errors
def put_profile():
    db = current_app.extensions["firestore_db"]
    ref = db.collection("users").document(g.uid)
    snap = ref.get()
    body = request.get_json(silent=True) or {}

    # New user doc: only syncing sidebar cities must not write empty username/location fields,
    # which would race with signup PUT and can prevent city/country from persisting.
    if not snap.exists and set(body.keys()) == {"savedCities"}:
        if not isinstance(body.get("savedCities"), list):
            return jsonify({"error": "savedCities must be a list of strings"}), 400
        cities = _clean_string_list(body["savedCities"])
        ref.set(
            {"savedCities": cities, "updatedAt": firestore.SERVER_TIMESTAMP},
            merge=True,
        )
        norm = _normalize_doc({"savedCities": cities}, g.email)
        return jsonify(_json_profile(norm))

    merged: dict = dict(snap.to_dict() or {})

    if "savedCities" in body:
        if not isinstance(body["savedCities"], list):
            return jsonify({"error": "savedCities must be a list of strings"}), 400
        merged["savedCities"] = _clean_string_list(body["savedCities"])

    if "username" in body:
        merged["username"] = str(body.get("username") or "").strip()

    if "locationCity" in body:
        merged["locationCity"] = str(body.get("locationCity") or "").strip()

    if "locationCountry" in body:
        merged["locationCountry"] = str(body.get("locationCountry") or "").strip()

    if "alertsEnabled" in body:
        merged["alertsEnabled"] = bool(body.get("alertsEnabled"))

    norm = _normalize_doc(merged, g.email)
    ref.set(
        {
            **norm,
            "updatedAt": firestore.SERVER_TIMESTAMP,
        },
        merge=True,
    )
    return jsonify(_json_profile(norm))
