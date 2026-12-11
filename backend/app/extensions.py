from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, scoped_session, sessionmaker


class Base(DeclarativeBase):
    """Base declarative class for all SQLAlchemy models."""


db_engine = None
SessionLocal = scoped_session(sessionmaker(autocommit=False, autoflush=False))


def init_db_engine(database_uri: str, engine_options: dict | None = None):
    """Initialize SQLAlchemy engine and bind scoped session."""
    global db_engine
    options = dict(engine_options or {})
    if database_uri.startswith("sqlite"):
        options.pop("pool_recycle", None)
        options.pop("pool_pre_ping", None)
    db_engine = create_engine(database_uri, **options)
    SessionLocal.configure(bind=db_engine)
    return db_engine


def get_db():
    """Return the current scoped database session."""
    return SessionLocal()
