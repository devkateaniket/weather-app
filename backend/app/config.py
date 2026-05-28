import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent


def resolve_credentials_path() -> str:
    raw = os.environ.get("FIREBASE_CREDENTIALS", "serviceAccountKey.json")
    p = Path(raw)
    if not p.is_absolute():
        p = BASE_DIR / p
    return str(p)


class Config:
    FIREBASE_CREDENTIALS_PATH = resolve_credentials_path()
    CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "").strip()
