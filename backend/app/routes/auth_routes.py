from flask import Blueprint, g, jsonify

from app.decorators import require_auth

auth_bp = Blueprint("auth", __name__)


@auth_bp.get("/me")
@require_auth
def auth_me():
    return jsonify(
        {
            "uid": g.uid,
            "email": g.email,
            "name": g.name,
        }
    )
