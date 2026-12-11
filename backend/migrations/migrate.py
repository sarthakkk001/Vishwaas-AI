from pathlib import Path
from sqlalchemy import text
from app.extensions import Base


def run_migrations(engine):
    """Apply SQL migrations on PostgreSQL or create schema via SQLAlchemy metadata."""
    dialect = engine.dialect.name
    if dialect == "postgresql":
        migrations_dir = Path(__file__).resolve().parent
        sql_files = sorted(migrations_dir.glob("*.sql"))
        with engine.begin() as conn:
            conn.execute(
                text(
                    """
                    CREATE TABLE IF NOT EXISTS schema_migrations (
                        filename VARCHAR(120) PRIMARY KEY,
                        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
                    )
                    """
                )
            )
            applied = {
                row[0]
                for row in conn.execute(text("SELECT filename FROM schema_migrations")).fetchall()
            }
            for sql_file in sql_files:
                if sql_file.name in applied:
                    continue
                sql_content = sql_file.read_text(encoding="utf-8")
                for statement in [s.strip() for s in sql_content.split(";") if s.strip()]:
                    conn.execute(text(statement))
                conn.execute(
                    text("INSERT INTO schema_migrations (filename) VALUES (:fn)"),
                    {"fn": sql_file.name},
                )
    else:
        Base.metadata.create_all(bind=engine)
