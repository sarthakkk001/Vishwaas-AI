from flask import Blueprint
from sqlalchemy import text
from app.extensions import get_db
from app.utils.responses import error_response, success_response

health_bp = Blueprint("health", __name__, url_prefix="/api/v1")


@health_bp.get("/health")
def health_check():
    db_status = "disconnected"
    try:
        db = get_db()
        db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception:
        return error_response(
            "Database connection check failed.",
            503,
            code="DB_UNAVAILABLE",
            details={"database": db_status},
        )

    return success_response(
        {
            "service": "Vishwaas AI API",
            "status": "healthy",
            "database": db_status,
            "version": "1.0.0",
        },
        message="Vishwaas AI backend is healthy.",
    )
