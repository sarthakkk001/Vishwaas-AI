import logging
import sys
from pathlib import Path
from flask import Flask
from flask_cors import CORS

# Ensure backend directory is importable regardless of cwd
BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.config import Config
from app.extensions import SessionLocal, get_db, init_db_engine
from app.models import *  # noqa: F401, F403
from app.routes import register_blueprints
from app.services.seed_service import seed_initial_data
from app.utils.responses import error_response, success_response
from migrations.migrate import run_migrations


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    logging.basicConfig(
        level=logging.INFO if not app.debug else logging.DEBUG,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )

    allowed_origins = [
        origin.strip()
        for origin in str(app.config.get("FRONTEND_URL", "http://localhost:5173")).split(",")
        if origin.strip()
    ]
    CORS(
        app,
        resources={r"/api/*": {"origins": allowed_origins or "*"}},
        supports_credentials=True,
    )

    engine = init_db_engine(
        app.config["SQLALCHEMY_DATABASE_URI"],
        app.config.get("SQLALCHEMY_ENGINE_OPTIONS"),
    )

    with app.app_context():
        run_migrations(engine)
        if app.config.get("AUTO_SEED_DATA"):
            db = get_db()
            try:
                seed_initial_data(db)
            finally:
                SessionLocal.remove()

    register_blueprints(app)

    @app.get("/")
    def root_index():
        return success_response(
            {
                "service": "Vishwaas AI API",
                "tagline": "Pause. Verify. Trust Safely.",
                "health_endpoint": "/api/v1/health",
            },
            message="Vishwaas AI backend is running.",
        )

    @app.after_request
    def apply_security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response

    @app.teardown_appcontext
    def shutdown_session(exception=None):
        SessionLocal.remove()

    @app.errorhandler(404)
    def handle_404(_err):
        return error_response("The requested endpoint was not found.", 404, code="NOT_FOUND")

    @app.errorhandler(413)
    def handle_413(_err):
        return error_response("Uploaded file exceeds the maximum allowed size.", 413, code="FILE_TOO_LARGE")

    @app.errorhandler(500)
    def handle_500(err):
        app.logger.exception("Unhandled internal error: %s", err)
        return error_response("An unexpected server error occurred. Please try again.", 500, code="SERVER_ERROR")

    return app
