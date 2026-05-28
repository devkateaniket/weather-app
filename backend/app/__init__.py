from dotenv import load_dotenv

load_dotenv()

from flask import Flask
from flask_cors import CORS

from app.config import Config
from app.firebase_client import init_firebase
from app.routes import register_blueprints


def create_app() -> Flask:
    app = Flask(__name__)
    app.config.from_object(Config)

    if Config.CORS_ORIGINS:
        origins = [o.strip() for o in Config.CORS_ORIGINS.split(",") if o.strip()]
        CORS(app, resources={r"/api/*": {"origins": origins}}, supports_credentials=True)
    else:
        CORS(app, resources={r"/api/*": {"origins": "*"}})

    db = init_firebase(Config.FIREBASE_CREDENTIALS_PATH)
    app.extensions["firestore_db"] = db

    register_blueprints(app)
    return app
