import os
import sys
from pathlib import Path
import pytest

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app import create_app
from app.config import TestConfig
from app.extensions import SessionLocal, get_db
from app.services.seed_service import seed_initial_data


@pytest.fixture(scope="function")
def app(tmp_path):
    db_file = tmp_path / "vishwaas_test.db"

    class LocalTestConfig(TestConfig):
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{db_file}"
        AUTO_SEED_DATA = False
        GEMINI_API_KEY = ""

    flask_app = create_app(LocalTestConfig)
    with flask_app.app_context():
        db = get_db()
        seed_initial_data(db)
        SessionLocal.remove()

    yield flask_app

    with flask_app.app_context():
        SessionLocal.remove()


@pytest.fixture()
def client(app):
    return app.test_client()


def auth_headers(client, email, password):
    resp = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200
    token = resp.get_json()["data"]["token"]
    return {"Authorization": f"Bearer {token}"}
