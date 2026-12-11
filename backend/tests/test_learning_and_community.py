from tests.conftest import auth_headers


def test_lessons_and_quiz_submission(client):
    headers = auth_headers(client, "senior@vishwaas.in", "VishwaasSenior@2026")
    lessons_resp = client.get("/api/v1/lessons?language=en", headers=headers)
    assert lessons_resp.status_code == 200
    lessons = lessons_resp.get_json()["data"]["lessons"]
    assert len(lessons) >= 12

    detail_resp = client.get(f"/api/v1/lessons/{lessons[0]['slug']}?language=en", headers=headers)
    assert detail_resp.status_code == 200
    lesson = detail_resp.get_json()["data"]["lesson"]
    answers = {q["id"]: 2 if idx == 0 else 0 for idx, q in enumerate(lesson["questions"])}

    attempt_resp = client.post(
        "/api/v1/quizzes/attempts",
        json={"lesson_id": lesson["id"], "answers": answers, "language": "en"},
        headers=headers,
    )
    assert attempt_resp.status_code == 201
    attempt = attempt_resp.get_json()["data"]["attempt"]
    assert attempt["total_questions"] == len(lesson["questions"])


def test_community_report_masks_sensitive_personal_info(client):
    headers = auth_headers(client, "senior@vishwaas.in", "VishwaasSenior@2026")
    resp = client.post(
        "/api/v1/community/reports",
        json={
            "category": "OTP / PIN Fraud",
            "channel": "Phone Call",
            "region": "Maharashtra",
            "warning_summary": "Caller demanded OTP from 9876543210",
            "pattern_description": "Caller from +91 9876543210 asked to send money to scammer@okaxis or account 123456789012.",
        },
        headers=headers,
    )
    assert resp.status_code == 201
    report = resp.get_json()["data"]["report"]
    assert "9876543210" not in report["masked_pattern"]
    assert "scammer@okaxis" not in report["masked_pattern"]
    assert "123456789012" not in report["masked_pattern"]
    assert report["verification_status"] == "unverified"
