from __future__ import annotations

import logging
import os
from typing import Optional

import firebase_admin
from firebase_admin import credentials, firestore

logger = logging.getLogger(__name__)


def init_firebase(cred_path: str) -> Optional[firestore.Client]:
    if not os.path.isfile(cred_path):
        logger.warning(
            "Firebase credentials not found at %s — auth and Firestore routes will fail until configured.",
            cred_path,
        )
        return None
    try:
        if not firebase_admin._apps:
            firebase_admin.initialize_app(credentials.Certificate(cred_path))
        return firestore.client()
    except Exception as e:
        logger.error("Firebase init failed: %s", e)
        return None
