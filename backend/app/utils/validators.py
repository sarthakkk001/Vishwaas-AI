import re

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
SUPPORTED_LANGUAGES = {"en", "hi", "mr"}
SUPPORTED_FONT_SCALES = {"normal", "large", "xlarge"}
SUPPORTED_ROLES = {"senior", "family", "admin"}


def validate_email(email: str | None) -> bool:
    return bool(email and len(email) <= 255 and _EMAIL_RE.match(email.strip()))


def normalize_language(lang: str | None) -> str:
    if lang and lang.strip().lower() in SUPPORTED_LANGUAGES:
        return lang.strip().lower()
    return "en"
