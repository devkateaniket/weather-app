from flask import Blueprint, current_app, jsonify

health_bp = Blueprint("health", __name__)


@health_bp.get("/health")
def health():
    db = current_app.extensions.get("firestore_db")
    return jsonify({"ok": True, "firebase": db is not None})
