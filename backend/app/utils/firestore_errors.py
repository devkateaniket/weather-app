from __future__ import annotations

from functools import wraps
from typing import Any, Callable, TypeVar

from flask import current_app, jsonify
from google.api_core import exceptions as google_exceptions

F = TypeVar("F", bound=Callable[..., Any])


def handle_firestore_errors(f: F) -> F:
    """Return JSON errors instead of a 500 when Firestore / Google API is misconfigured."""

    @wraps(f)
    def wrapper(*args: Any, **kwargs: Any):
        try:
            return f(*args, **kwargs)
        except google_exceptions.PermissionDenied as e:
            current_app.logger.warning("Firestore PermissionDenied: %s", e)
            return (
                jsonify(
                    {
                        "error": (
                            "Cloud Firestore API is disabled or access was denied for this Google Cloud project. "
                            "Enable the Cloud Firestore API, then create a Firestore database in the Firebase console."
                        ),
                        "technical": str(e),
                    }
                ),
                503,
            )
        except google_exceptions.GoogleAPIError as e:
            current_app.logger.exception("Firestore GoogleAPIError")
            return (
                jsonify(
                    {
                        "error": "Firestore request failed. Check that Firestore is enabled and the database exists.",
                        "technical": str(e),
                    }
                ),
                502,
            )

    return wrapper  # type: ignore[return-value]
