from flask import Blueprint, g, request
from sqlalchemy import desc, select
from app.extensions import get_db
from app.models.community import UserActivity
from app.models.user import UserPreference
from app.routes.auth import serialize_user
from app.security import require_auth, sanitize_text
from app.services.activity_service import record_activity
from app.utils.responses import error_response, success_response
from app.utils.validators import SUPPORTED_FONT_SCALES, normalize_language

users_bp = Blueprint("users", __name__, url_prefix="/api/v1/users")


@users_bp.get("/me")
@require_auth()
def get_me():
    return success_response({"user": serialize_user(g.current_user)})


@users_bp.put("/me")
@require_auth()
def update_profile():
    payload = request.get_json(silent=True) or {}
    user = g.current_user
    db = get_db()

    if "full_name" in payload:
        name = sanitize_text(payload.get("full_name"), max_length=120)
        if len(name) < 2:
            return error_response("Full name must be at least 2 characters.", 400)
        user.full_name = name

    if "phone" in payload:
        user.phone = sanitize_text(payload.get("phone"), max_length=20) or None
    if "city" in payload:
        user.city = sanitize_text(payload.get("city"), max_length=100) or None
    if "age_group" in payload:
        user.age_group = sanitize_text(payload.get("age_group"), max_length=30) or user.age_group
    if "onboarding_completed" in payload:
        user.onboarding_completed = bool(payload.get("onboarding_completed"))

    record_activity(db, user.id, "profile", "Updated profile information")
    db.commit()
    db.refresh(user)
    return success_response({"user": serialize_user(user)}, message="Profile updated.")


@users_bp.put("/preferences")
@require_auth()
def update_preferences():
    payload = request.get_json(silent=True) or {}
    user = g.current_user
    db = get_db()

    prefs = user.preferences
    if not prefs:
        prefs = UserPreference(user_id=user.id)
        db.add(prefs)
        db.flush()

    if "language" in payload:
        prefs.language = normalize_language(payload.get("language"))
    if "font_scale" in payload:
        scale = str(payload.get("font_scale")).strip().lower()
        if scale not in SUPPORTED_FONT_SCALES:
            return error_response("font_scale must be normal, large, or xlarge.", 400)
        prefs.font_scale = scale
    if "high_contrast" in payload:
        prefs.high_contrast = bool(payload.get("high_contrast"))
    if "reduced_motion" in payload:
        prefs.reduced_motion = bool(payload.get("reduced_motion"))
    if "voice_speed" in payload:
        speed = str(payload.get("voice_speed")).strip().lower()
        if speed in ("slow", "normal", "fast"):
            prefs.voice_speed = speed
    if "auto_read_results" in payload:
        prefs.auto_read_results = bool(payload.get("auto_read_results"))
    if "family_share_consent" in payload:
        prefs.family_share_consent = bool(payload.get("family_share_consent"))
    if "available_for_verification" in payload:
        prefs.available_for_verification = bool(payload.get("available_for_verification"))

    if payload.get("onboarding_completed") is True:
        user.onboarding_completed = True

    db.commit()
    db.refresh(user)
    return success_response({"user": serialize_user(user)}, message="Preferences saved.")


@users_bp.get("/activity")
@require_auth()
def list_activity():
    db = get_db()
    limit = min(100, max(1, int(request.args.get("limit", 40))))
    activity_type = sanitize_text(request.args.get("type"), max_length=50)

    stmt = select(UserActivity).where(UserActivity.user_id == g.current_user.id)
    if activity_type:
        stmt = stmt.where(UserActivity.activity_type == activity_type)
    stmt = stmt.order_by(desc(UserActivity.created_at)).limit(limit)

    rows = db.scalars(stmt).all()
    return success_response(
        {
            "activities": [
                {
                    "id": row.id,
                    "activity_type": row.activity_type,
                    "title": row.title,
                    "details": row.details,
                    "reference_id": row.reference_id,
                    "created_at": row.created_at.isoformat() if row.created_at else None,
                }
                for row in rows
            ]
        }
    )
