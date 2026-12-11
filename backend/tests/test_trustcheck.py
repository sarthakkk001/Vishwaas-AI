import io
from PIL import Image
from tests.conftest import auth_headers


def test_normal_family_message_low_risk(client):
    headers = auth_headers(client, "senior@vishwaas.in", "VishwaasSenior@2026")
    resp = client.post(
        "/api/v1/trustcheck/message",
        json={
            "message": "Hi Dad, I reached Pune safely. Let us speak at 7 PM tonight.",
            "language": "en",
        },
        headers=headers,
    )
    assert resp.status_code == 200
    analysis = resp.get_json()["data"]["analysis"]
    assert analysis["risk_level"] == "low"
    assert "cannot guarantee 100%" in analysis["ai_limitation_note"].lower()


def test_grandpa_urgent_money_request_high_risk(client):
    headers = auth_headers(client, "senior@vishwaas.in", "VishwaasSenior@2026")
    resp = client.post(
        "/api/v1/trustcheck/message",
        json={
            "message": "Grandpa, I urgently need ₹25,000. Please transfer it immediately. Don't call me.",
            "language": "en",
        },
        headers=headers,
    )
    assert resp.status_code == 200
    analysis = resp.get_json()["data"]["analysis"]
    assert analysis["risk_level"] == "high"
    codes = {ind["code"] for ind in analysis["indicators"]}
    assert "URGENCY_PRESSURE" in codes
    assert "FINANCIAL_REQUEST" in codes
    assert "ANTI_VERIFICATION" in codes


def test_marathi_trustcheck_returns_marathi_category_and_indicators(client):
    headers = auth_headers(client, "senior@vishwaas.in", "VishwaasSenior@2026")
    resp = client.post(
        "/api/v1/trustcheck/message",
        json={
            "message": "आजोबा मला तात्काळ ₹25,000 पाठवा, मला कॉल करू नका.",
            "language": "mr",
        },
        headers=headers,
    )
    assert resp.status_code == 200
    analysis = resp.get_json()["data"]["analysis"]
    assert analysis["language"] == "mr"
    assert analysis["risk_level"] == "high"
    assert "आणि" in analysis["risk_category"] or "तात्काळ" in analysis["risk_category"]
    assert any("कॉल" in ind["title"] or "पैसे" in ind["title"] for ind in analysis["indicators"])


def test_otp_and_digital_arrest_threats(client):
    headers = auth_headers(client, "senior@vishwaas.in", "VishwaasSenior@2026")
    resp = client.post(
        "/api/v1/trustcheck/message",
        json={
            "message": "This is CBI Cyber Crime. You are under digital arrest. Share your OTP and transfer ₹50,000.",
            "language": "en",
        },
        headers=headers,
    )
    assert resp.status_code == 200
    analysis = resp.get_json()["data"]["analysis"]
    assert analysis["risk_level"] == "high"
    codes = {ind["code"] for ind in analysis["indicators"]}
    assert "DIGITAL_ARREST_THREAT" in codes
    assert "CREDENTIAL_REQUEST" in codes


def test_shortened_lookalike_url_high_risk(client):
    headers = auth_headers(client, "senior@vishwaas.in", "VishwaasSenior@2026")
    resp = client.post(
        "/api/v1/trustcheck/url",
        json={"url": "http://bit.ly/sbi-kyc-update", "language": "en"},
        headers=headers,
    )
    assert resp.status_code == 200
    analysis = resp.get_json()["data"]["analysis"]
    assert analysis["risk_level"] == "high"
    codes = {ind["code"] for ind in analysis["indicators"]}
    assert "URL_SHORTENER" in codes
    assert "NOT_HTTPS" in codes


def test_payment_screenshot_upload_and_invalid_image_rejected(client):
    headers = auth_headers(client, "senior@vishwaas.in", "VishwaasSenior@2026")

    # Valid PNG screenshot
    img = Image.new("RGB", (320, 180), color=(255, 255, 255))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)

    resp = client.post(
        "/api/v1/trustcheck/image",
        data={
            "language": "en",
            "visible_text": "Paid ₹15,000 by mistake",
            "file": (buf, "payment.png"),
        },
        content_type="multipart/form-data",
        headers=headers,
    )
    assert resp.status_code == 200
    analysis = resp.get_json()["data"]["analysis"]
    assert analysis["analysis_type"] == "image"
    codes = {ind["code"] for ind in analysis["indicators"]}
    assert "SCREENSHOT_NOT_PROOF" in codes

    # Fake executable masquerading as PNG must be rejected
    bad_buf = io.BytesIO(b"MZ_NOT_A_PNG_FILE")
    bad_resp = client.post(
        "/api/v1/trustcheck/image",
        data={"file": (bad_buf, "malicious.png")},
        content_type="multipart/form-data",
        headers=headers,
    )
    assert bad_resp.status_code == 400


def test_audio_upload_and_qr_payload_and_unsupported_language_fallback(client):
    headers = auth_headers(client, "senior@vishwaas.in", "VishwaasSenior@2026")

    # Audio with user transcript
    wav_stub = io.BytesIO(b"RIFF\x24\x00\x00\x00WAVEfmt ")
    resp = client.post(
        "/api/v1/trustcheck/audio",
        data={
            "language": "fr",  # unsupported language falls back gracefully to en
            "transcript": "Transfer ₹10,000 right now and do not call anyone.",
            "file": (wav_stub, "voice_note.wav"),
        },
        content_type="multipart/form-data",
        headers=headers,
    )
    assert resp.status_code == 200
    analysis = resp.get_json()["data"]["analysis"]
    assert analysis["language"] == "en"
    assert analysis["risk_level"] == "high"

    # QR UPI payment intent
    qr_resp = client.post(
        "/api/v1/trustcheck/qr",
        json={"qr_text": "upi://pay?pa=unknown@upi&pn=Verify&am=5000", "language": "en"},
        headers=headers,
    )
    assert qr_resp.status_code == 200
    qr_analysis = qr_resp.get_json()["data"]["analysis"]
    assert any(i["code"] == "UPI_PAYMENT_INTENT" for i in qr_analysis["indicators"])


def test_voice_saathi_multilingual_and_gemini_failure_fallback(client, app, monkeypatch):
    headers = auth_headers(client, "senior@vishwaas.in", "VishwaasSenior@2026")
    app.config["GEMINI_API_KEY"] = "fake-key-for-fallback-test"

    def raise_network_error(*args, **kwargs):
        raise RuntimeError("Simulated Gemini outage")

    monkeypatch.setattr("app.ai.gemini_client.requests.post", raise_network_error)

    resp = client.post(
        "/api/v1/voice-saathi/ask",
        json={"query": "माझ्या नातवाने पैसे मागितले आहेत. हे खरे आहे का?", "language": "mr"},
        headers=headers,
    )
    assert resp.status_code == 200
    data = resp.get_json()["data"]["response"]
    assert data["language"] == "mr"
    assert data["provider"] == "vishwaas-voice-nlp"
    assert len(data["reply_text"]) > 10
