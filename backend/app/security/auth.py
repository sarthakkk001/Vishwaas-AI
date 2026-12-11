import functools
from datetime import datetime, timedelta, timezone
import jwt
from flask import current_app, g, request
from werkzeug.security import check_password_hash, generate_password_hash
from app.extensions import get_db
from app.models.user import User
from app.utils.responses import error_response


def hash_password(plain_password: str) -> str:
    return generate_password_hash(plain_password, method="pbkdf2:sha256", salt_length=16)


def verify_password(plain_password: str, password_hash: str) -> bool:
    return check_password_hash(password_hash, plain_password)


def create_access_token(user: User) -> str:
    now = datetime.now(timezone.utc)
    hours = current_app.config.get("JWT_EXPIRATION_HOURS", 24)
    payload = {
        "sub": user.id,
        "role": user.role,
        "email": user.email,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(hours=hours)).timestamp()),
    }
    return jwt.encode(payload, current_app.config["JWT_SECRET_KEY"], algorithm="HS256")


def decode_access_token(token: str) -> dict:
    return jwt.decode(token, current_app.config["JWT_SECRET_KEY"], algorithms=["HS256"])


def require_auth(roles: list[str] | None = None):
    """Authenticate Bearer JWT token and enforce optional role-based authorization."""

    def decorator(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            auth_header = request.headers.get("Authorization", "")
            if not auth_header.startswith("Bearer "):
                return error_response("Authentication required. Please sign in.", 401, code="UNAUTHORIZED")

            token = auth_header[7:].strip()
            if not token:
                return error_response("Authentication token missing.", 401, code="UNAUTHORIZED")

            try:
                payload = decode_access_token(token)
            except jwt.ExpiredSignatureError:
                return error_response("Your session has expired. Please sign in again.", 401, code="TOKEN_EXPIRED")
            except jwt.InvalidTokenError:
                return error_response("Invalid authentication token.", 401, code="INVALID_TOKEN")

            db = get_db()
            user = db.get(User, payload.get("sub"))
            if not user or not user.is_active:
                return error_response("Account not found or inactive.", 401, code="ACCOUNT_INACTIVE")

            if roles and user.role not in roles:
                return error_response(
                    "You do not have permission to access this resource.",
                    403,
                    code="FORBIDDEN",
                )

            g.current_user = user
            return fn(*args, **kwargs)

        return wrapper

    return decorator
