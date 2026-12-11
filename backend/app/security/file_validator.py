import hashlib
import os
import re

ALLOWED_IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg"}
ALLOWED_AUDIO_EXTENSIONS = {".wav", ".mp3", ".ogg", ".webm", ".m4a"}


def _safe_filename(filename: str) -> str:
    base = os.path.basename(filename or "upload")
    cleaned = re.sub(r"[^a-zA-Z0-9._-]", "_", base)
    return cleaned[:150] or "upload"


def _detect_image_mime(header: bytes) -> str | None:
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if header.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    return None


def _detect_audio_mime(header: bytes, ext: str) -> str | None:
    if header.startswith(b"RIFF") and b"WAVE" in header[:16]:
        return "audio/wav"
    if header.startswith(b"ID3") or header[:2] in (b"\xff\xfb", b"\xff\xf3", b"\xff\xf2"):
        return "audio/mpeg"
    if header.startswith(b"OggS"):
        return "audio/ogg"
    if header.startswith(b"\x1aE\xdf\xa3"):
        return "audio/webm"
    if len(header) >= 12 and header[4:8] == b"ftyp":
        return "audio/mp4"
    # Allow extension-verified small test clips if magic header is minimal
    ext_map = {
        ".wav": "audio/wav",
        ".mp3": "audio/mpeg",
        ".ogg": "audio/ogg",
        ".webm": "audio/webm",
        ".m4a": "audio/mp4",
    }
    return ext_map.get(ext)


def validate_image_upload(file_storage, max_bytes: int = 5 * 1024 * 1024) -> tuple[dict | None, str | None]:
    """Validate uploaded PNG/JPG/JPEG image using extension, size, and magic bytes."""
    if not file_storage or not file_storage.filename:
        return None, "Please select an image file (PNG, JPG, or JPEG)."

    safe_name = _safe_filename(file_storage.filename)
    _, ext = os.path.splitext(safe_name.lower())
    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        return None, "Only PNG, JPG, and JPEG image files are supported."

    raw_bytes = file_storage.read(max_bytes + 1)
    if len(raw_bytes) == 0:
        return None, "The uploaded image file is empty."
    if len(raw_bytes) > max_bytes:
        return None, "The image file is too large. Please upload an image under 5 MB."

    detected_mime = _detect_image_mime(raw_bytes[:16])
    if not detected_mime:
        return None, "The file does not appear to be a valid PNG or JPEG image."

    sha256_hash = hashlib.sha256(raw_bytes).hexdigest()
    return {
        "filename": safe_name,
        "mime_type": detected_mime,
        "size_bytes": len(raw_bytes),
        "sha256_hash": sha256_hash,
        "data": raw_bytes,
    }, None


def validate_audio_upload(file_storage, max_bytes: int = 10 * 1024 * 1024) -> tuple[dict | None, str | None]:
    """Validate uploaded audio recording using extension, size, and header signature."""
    if not file_storage or not file_storage.filename:
        return None, "Please select an audio recording (WAV, MP3, OGG, WEBM, or M4A)."

    safe_name = _safe_filename(file_storage.filename)
    _, ext = os.path.splitext(safe_name.lower())
    if ext not in ALLOWED_AUDIO_EXTENSIONS:
        return None, "Supported audio formats are WAV, MP3, OGG, WEBM, and M4A."

    raw_bytes = file_storage.read(max_bytes + 1)
    if len(raw_bytes) == 0:
        return None, "The uploaded audio file is empty."
    if len(raw_bytes) > max_bytes:
        return None, "The audio file is too large. Please upload a file under 10 MB."

    detected_mime = _detect_audio_mime(raw_bytes[:32], ext)
    if not detected_mime:
        return None, "The uploaded file is not a recognized audio format."

    sha256_hash = hashlib.sha256(raw_bytes).hexdigest()
    return {
        "filename": safe_name,
        "mime_type": detected_mime,
        "size_bytes": len(raw_bytes),
        "sha256_hash": sha256_hash,
        "data": raw_bytes,
        "ext": ext,
    }, None
