from app.config import normalize_database_url
from tests.conftest import auth_headers


def test_normalize_render_ssl_database_url():
    clean_url, require_ssl = normalize_database_url(
        "postgres://u:p@dpg-xyz-a.oregon-postgres.render.com:5432/vishwaas_ai?sslmode=require"
    )
    assert clean_url.startswith("postgresql+pg8000://")
    assert "sslmode" not in clean_url
    assert require_ssl is True


def test_health_endpoint(client):
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    assert resp.get_json()["data"]["database"] == "connected"


def test_invalid_login_rejected(client):
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": "senior@vishwaas.in", "password": "WrongPassword123"},
    )
    assert resp.status_code == 401


def test_register_and_preferences_persistence(client):
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Meera Joshi",
            "email": "meera@example.com",
            "password": "SafePassword@2026",
            "role": "senior",
            "language": "mr",
        },
    )
    assert reg.status_code == 201
    token = reg.get_json()["data"]["token"]
    headers = {"Authorization": f"Bearer {token}"}

    upd = client.put(
        "/api/v1/users/preferences",
        json={"font_scale": "xlarge", "high_contrast": True, "language": "hi"},
        headers=headers,
    )
    assert upd.status_code == 200

    me = client.get("/api/v1/users/me", headers=headers)
    assert me.status_code == 200
    prefs = me.get_json()["data"]["user"]["preferences"]
    assert prefs["font_scale"] == "xlarge"
    assert prefs["high_contrast"] is True
    assert prefs["language"] == "hi"


def test_fixed_senior_auto_session(client):
    resp = client.post("/api/v1/auth/session")
    assert resp.status_code == 200
    data = resp.get_json()["data"]
    assert data["user"]["role"] == "senior"
    assert data["user"]["email"] == "senior@vishwaas.in"
    assert len(data["token"]) > 20


def test_admin_routes_require_admin_role(client):
    senior_headers = auth_headers(client, "senior@vishwaas.in", "VishwaasSenior@2026")
    forbidden = client.get("/api/v1/admin/analytics", headers=senior_headers)
    assert forbidden.status_code == 403

    admin_headers = auth_headers(client, "admin@vishwaas.in", "VishwaasAdmin@2026")
    allowed = client.get("/api/v1/admin/analytics", headers=admin_headers)
    assert allowed.status_code == 200
    assert allowed.get_json()["data"]["summary"]["total_users"] >= 3
