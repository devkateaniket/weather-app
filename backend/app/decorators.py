from functools import wraps

from firebase_admin import auth
from flask import current_app, g, jsonify

from app.utils.auth import get_bearer_token


def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        db = current_app.extensions.get("firestore_db")
        if db is None:
            return jsonify({"error": "Server misconfiguration: Firebase not initialized"}), 503
        token = get_bearer_token()
        if not token:
            return jsonify({"error": "Missing or invalid Authorization header"}), 401
        try:
            decoded = auth.verify_id_token(token)
        except Exception:
            return jsonify({"error": "Invalid or expired token"}), 401
        g.uid = decoded["uid"]
        g.email = decoded.get("email")
        g.name = decoded.get("name") or decoded.get("email", "")
        raw_name = decoded.get("name")
        g.firebase_display_name = (
            str(raw_name).strip() if isinstance(raw_name, str) and raw_name.strip() else None
        )
        return f(*args, **kwargs)

    return decorated
