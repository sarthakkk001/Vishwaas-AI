from datetime import datetime, timezone
from flask import Blueprint, request
from sqlalchemy import select
from app.extensions import get_db
from app.models.community import Notification
from app.models.family import FamilyInvitation, TrustedContact
from app.models.user import User, UserPreference
from app.security import create_access_token, hash_password, rate_limit, sanitize_text, verify_password
from app.services.activity_service import record_activity
from app.utils.responses import error_response, success_response
from app.utils.validators import normalize_language, validate_email

auth_bp = Blueprint("auth", __name__, url_prefix="/api/v1/auth")


def serialize_user(user: User) -> dict:
    prefs = user.preferences
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "phone": user.phone,
        "role": user.role,
        "age_group": user.age_group,
        "city": user.city,
        "is_active": user.is_active,
        "onboarding_completed": user.onboarding_completed,
        "created_at": user.created_at.isoformat() if user.created_at else None,
        "preferences": {
            "language": prefs.language if prefs else "en",
            "font_scale": prefs.font_scale if prefs else "normal",
            "high_contrast": prefs.high_contrast if prefs else False,
            "reduced_motion": prefs.reduced_motion if prefs else False,
            "voice_speed": prefs.voice_speed if prefs else "normal",
            "auto_read_results": prefs.auto_read_results if prefs else False,
            "family_share_consent": prefs.family_share_consent if prefs else True,
            "available_for_verification": prefs.available_for_verification if prefs else True,
        },
    }


@auth_bp.post("/register")
@rate_limit(limit=15, window_seconds=60, key_prefix="register")
def register():
    payload = request.get_json(silent=True) or {}
    full_name = sanitize_text(payload.get("full_name"), max_length=120)
    email = sanitize_text(payload.get("email"), max_length=255).lower()
    password = payload.get("password") or ""
    phone = sanitize_text(payload.get("phone"), max_length=20) or None
    city = sanitize_text(payload.get("city"), max_length=100) or None
    age_group = sanitize_text(payload.get("age_group"), max_length=30) or "60+"
    role = (payload.get("role") or "senior").strip().lower()
    language = normalize_language(payload.get("language"))

    if role not in ("senior", "family"):
        return error_response("Registration supports 'senior' or 'family' accounts.", 400)
    if len(full_name) < 2:
        return error_response("Please enter your full name (at least 2 characters).", 400)
    if not validate_email(email):
        return error_response("Please enter a valid email address.", 400)
    if len(password) < 8:
        return error_response("Password must be at least 8 characters long.", 400)

    db = get_db()
    existing = db.scalar(select(User).where(User.email == email))
    if existing:
        return error_response("An account with this email already exists.", 409, code="EMAIL_EXISTS")

    user = User(
        full_name=full_name,
        email=email,
        phone=phone,
        password_hash=hash_password(password),
        role=role,
        age_group=age_group,
        city=city,
        onboarding_completed=(role == "family"),
    )
    db.add(user)
    db.flush()

    prefs = UserPreference(
        user_id=user.id,
        language=language,
        font_scale="large" if role == "senior" else "normal",
    )
    db.add(prefs)

    # Link any pending family invitations addressed to this email
    if role == "family":
        pending_invites = db.scalars(
            select(FamilyInvitation).where(
                FamilyInvitation.invitee_email == email,
                FamilyInvitation.status == "pending",
            )
        ).all()
        for inv in pending_invites:
            db.add(
                Notification(
                    user_id=user.id,
                    category="invitation",
                    title="Family Trust Circle Invitation",
                    message=f"You have a pending invitation ({inv.relationship_label}) to join a Family Trust Circle.",
                    action_url="/family-dashboard",
                )
            )

    record_activity(db, user.id, "auth", "Created Vishwaas AI account")
    db.commit()
    db.refresh(user)

    token = create_access_token(user)
    return success_response(
        {"token": token, "user": serialize_user(user)},
        message="Account created successfully.",
        status_code=201,
    )


@auth_bp.post("/login")
@rate_limit(limit=20, window_seconds=60, key_prefix="login")
def login():
    payload = request.get_json(silent=True) or {}
    email = sanitize_text(payload.get("email"), max_length=255).lower()
    password = payload.get("password") or ""

    if not validate_email(email) or not password:
        return error_response("Please enter both your email address and password.", 400)

    db = get_db()
    user = db.scalar(select(User).where(User.email == email))
    if not user or not verify_password(password, user.password_hash):
        return error_response("Incorrect email or password.", 401, code="INVALID_CREDENTIALS")

    if not user.is_active:
        return error_response("This account is currently deactivated. Contact support.", 403, code="ACCOUNT_DISABLED")

    user.last_login_at = datetime.now(timezone.utc)
    record_activity(db, user.id, "auth", "Signed in to Vishwaas AI")
    db.commit()
    db.refresh(user)

    token = create_access_token(user)
    return success_response(
        {"token": token, "user": serialize_user(user)},
        message="Signed in successfully.",
    )


@auth_bp.post("/session")
def auto_senior_session():
    """Issue a session token for the fixed default senior profile for frictionless access."""
    db = get_db()
    user = db.scalar(
        select(User).where(User.email == "senior@vishwaas.in", User.is_active == True)  # noqa: E712
    )
    if not user:
        user = db.scalar(
            select(User).where(User.role == "senior", User.is_active == True)  # noqa: E712
        )
    if not user:
        user = User(
            full_name="Ramesh Kulkarni",
            email="senior@vishwaas.in",
            phone="+91-9800000001",
            password_hash=hash_password("VishwaasSenior@2026"),
            role="senior",
            age_group="65-74",
            city="Pune",
            onboarding_completed=True,
        )
        db.add(user)
        db.flush()
        db.add(
            UserPreference(
                user_id=user.id,
                language="en",
                font_scale="normal",
                high_contrast=False,
                reduced_motion=False,
                family_share_consent=True,
            )
        )
        db.commit()
        db.refresh(user)

    token = create_access_token(user)
    return success_response(
        {"token": token, "user": serialize_user(user)},
        message="Session ready.",
    )
