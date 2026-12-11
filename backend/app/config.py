import os
import ssl
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse
from dotenv import load_dotenv

load_dotenv()


def normalize_database_url(raw_url: str | None) -> tuple[str, bool]:
    """Normalize PostgreSQL URLs for SQLAlchemy + pg8000 and detect SSL requirement."""
    if not raw_url:
        return "postgresql+pg8000://postgres:postgres@localhost:5432/vishwaasAI", False

    url = raw_url.strip()
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://") :]

    # Prefer pg8000 if no explicit driver is set so it works seamlessly across Python versions
    if url.startswith("postgresql://"):
        url = "postgresql+pg8000://" + url[len("postgresql://") :]

    parsed = urlparse(url)
    query_pairs = parse_qsl(parsed.query, keep_blank_values=True)
    require_ssl = False
    filtered_pairs = []
    for k, v in query_pairs:
        if k.lower() == "sslmode":
            if v.lower() in ("require", "verify-ca", "verify-full"):
                require_ssl = True
        else:
            filtered_pairs.append((k, v))

    # Render external postgres hosts require TLS even if ?sslmode wasn't appended
    if parsed.hostname and parsed.hostname.endswith("render.com"):
        require_ssl = True

    clean_url = urlunparse(parsed._replace(query=urlencode(filtered_pairs)))
    return clean_url, require_ssl


def _build_engine_options(require_ssl: bool) -> dict:
    opts = {
        "pool_pre_ping": True,
        "pool_recycle": 300,
    }
    if require_ssl:
        ctx = ssl.create_default_context()
        opts["connect_args"] = {"ssl_context": ctx}
    return opts


class Config:
    """Application configuration driven by environment variables."""

    FLASK_ENV = os.getenv("FLASK_ENV", "development")
    DEBUG = FLASK_ENV == "development"
    TESTING = False

    SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-change-in-production-vishwaas-secret")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-only-change-in-production-vishwaas-jwt")
    JWT_EXPIRATION_HOURS = int(os.getenv("JWT_EXPIRATION_HOURS", "24"))

    SQLALCHEMY_DATABASE_URI, _REQUIRE_SSL = normalize_database_url(os.getenv("DATABASE_URL"))
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = _build_engine_options(_REQUIRE_SSL)

    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()
    TESSERACT_CMD = os.getenv("TESSERACT_CMD", "").strip()

    AUTO_SEED_DATA = os.getenv("AUTO_SEED_DATA", "true").lower() in ("1", "true", "yes")

    # Upload limits (bytes)
    MAX_CONTENT_LENGTH = 12 * 1024 * 1024  # 12 MB ceiling
    MAX_IMAGE_SIZE = 5 * 1024 * 1024       # 5 MB for images
    MAX_AUDIO_SIZE = 10 * 1024 * 1024      # 10 MB for audio

    # Data retention policy (days)
    UPLOAD_METADATA_RETENTION_DAYS = int(os.getenv("UPLOAD_METADATA_RETENTION_DAYS", "30"))


class TestConfig(Config):
    """Test configuration."""

    TESTING = True
    DEBUG = False
    SQLALCHEMY_DATABASE_URI, _TEST_SSL = normalize_database_url(
        os.getenv("TEST_DATABASE_URL", os.getenv("DATABASE_URL"))
    )
    SQLALCHEMY_ENGINE_OPTIONS = _build_engine_options(_TEST_SSL)
    AUTO_SEED_DATA = False
