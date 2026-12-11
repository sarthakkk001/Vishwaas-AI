from tests.conftest import auth_headers


def test_family_verification_end_to_end_and_authorization(client):
    senior_headers = auth_headers(client, "senior@vishwaas.in", "VishwaasSenior@2026")
    family_headers = auth_headers(client, "family@vishwaas.in", "VishwaasFamily@2026")
    admin_headers = auth_headers(client, "admin@vishwaas.in", "VishwaasAdmin@2026")

    # 1. Senior fetches active trusted contact
    contacts_resp = client.get("/api/v1/family/contacts", headers=senior_headers)
    assert contacts_resp.status_code == 200
    contacts = contacts_resp.get_json()["data"]["contacts"]
    assert len(contacts) >= 1
    contact_id = contacts[0]["id"]

    # 2. Must confirm consent
    no_consent = client.post(
        "/api/v1/family/verification-requests",
        json={
            "trusted_contact_id": contact_id,
            "request_title": "Grandpa ₹25,000 request",
            "shared_summary": "Message asking for ₹25,000 urgently without calling.",
            "consent_confirmed": False,
        },
        headers=senior_headers,
    )
    assert no_consent.status_code == 400

    # 3. Senior sends verification request with consent
    created = client.post(
        "/api/v1/family/verification-requests",
        json={
            "trusted_contact_id": contact_id,
            "request_title": "Grandpa ₹25,000 request",
            "shared_summary": "Message asking for ₹25,000 urgently without calling.",
            "consent_confirmed": True,
        },
        headers=senior_headers,
    )
    assert created.status_code == 201
    req_id = created.get_json()["data"]["verification_request"]["id"]

    # 4. Unauthorized user (admin or senior) cannot respond on behalf of family member
    unauth_reply = client.post(
        f"/api/v1/family/verification-requests/{req_id}/respond",
        json={"response_type": "cannot_confirm"},
        headers=senior_headers,
    )
    assert unauth_reply.status_code == 403

    # 5. Connected family member responds
    fam_reply = client.post(
        f"/api/v1/family/verification-requests/{req_id}/respond",
        json={
            "response_type": "cannot_confirm",
            "family_notes": "I called your grandson directly—he did not send this message.",
        },
        headers=family_headers,
    )
    assert fam_reply.status_code == 200
    vr = fam_reply.get_json()["data"]["verification_request"]
    assert vr["status"] == "responded"
    assert vr["family_response_type"] == "cannot_confirm"

    # 6. Senior sees the updated response
    senior_list = client.get("/api/v1/family/verification-requests", headers=senior_headers)
    assert any(r["id"] == req_id and r["status"] == "responded" for r in senior_list.get_json()["data"]["verification_requests"])
    assert admin_headers is not None
