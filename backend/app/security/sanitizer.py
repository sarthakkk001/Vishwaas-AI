import re

_HTML_TAG_RE = re.compile(r"<[^>]+>")
_WHITESPACE_RE = re.compile(r"[ \t]+")
_PHONE_RE = re.compile(r"(?<!\d)(?:\+?91[-\s]?)?[6-9]\d{9}(?!\d)")
_LONG_DIGITS_RE = re.compile(r"(?<!\d)\d{9,18}(?!\d)")
_UPI_ID_RE = re.compile(r"\b[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}\b")
_EMAIL_RE = re.compile(r"\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b")


def sanitize_text(value: str | None, max_length: int = 5000) -> str:
    """Strip HTML tags, control characters, and trim excessive whitespace."""
    if not value:
        return ""
    cleaned = _HTML_TAG_RE.sub(" ", str(value))
    cleaned = "".join(ch for ch in cleaned if ch == "\n" or ch == "\t" or ord(ch) >= 32)
    cleaned = _WHITESPACE_RE.sub(" ", cleaned).strip()
    return cleaned[:max_length]


def mask_sensitive_info(text: str) -> str:
    """Automatically mask phone numbers, bank/card numbers, emails, and UPI handles."""
    if not text:
        return ""
    masked = _EMAIL_RE.sub("[masked-email]", text)
    masked = _UPI_ID_RE.sub("[masked-upi-id]", masked)
    masked = _PHONE_RE.sub("[masked-phone]", masked)
    masked = _LONG_DIGITS_RE.sub("[masked-number]", masked)
    return masked
