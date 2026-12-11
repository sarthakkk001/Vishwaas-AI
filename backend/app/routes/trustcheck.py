import json
from datetime import datetime, timedelta, timezone
from flask import Blueprint, current_app, g, request
from sqlalchemy import desc, select
from app.ai import (
    analyze_audio_recording,
    analyze_payment_screenshot,
    analyze_qr_image,
    analyze_text_indicators,
    analyze_url,
    assess_risk,
)
from app.extensions import get_db
from app.models.analysis import AnalysisIndicator, TrustCheckAnalysis, UploadedFileMetadata
from app.security import rate_limit, require_auth, sanitize_text, validate_audio_upload, validate_image_upload
from app.services.activity_service import record_activity
from app.utils.responses import error_response, success_response
from app.utils.validators import normalize_language

trustcheck_bp = Blueprint("trustcheck", __name__, url_prefix="/api/v1/trustcheck")


def serialize_analysis(record: TrustCheckAnalysis) -> dict:
    return {
        "id": record.id,
        "analysis_type": record.analysis_type,
        "language": record.language,
        "input_preview": record.input_preview,
        "risk_level": record.risk_level,
        "risk_category": record.risk_category,
        "risk_score": record.risk_score,
        "headline": record.headline,
        "simple_explanation": record.simple_explanation,
        "recommended_actions": json.loads(record.recommended_actions_json or "[]"),
        "extracted_data": json.loads(record.extracted_data_json) if record.extracted_data_json else None,
        "ai_provider": record.ai_provider,
        "ai_limitation_note": record.ai_limitation_note,
        "created_at": record.created_at.isoformat() if record.created_at else None,
        "indicators": [
            {
                "id": ind.id,
                "code": ind.code,
                "title": ind.title,
                "severity": ind.severity,
                "explanation": ind.explanation,
                "evidence_excerpt": ind.evidence_excerpt,
            }
            for ind in record.indicators
        ],
    }


def _persist_analysis(
    *,
    db,
    user_id: str,
    analysis_type: str,
    language: str,
    input_preview: str,
    risk_result: dict,
    indicators: list[dict],
    extracted_data: dict | None = None,
    upload_meta: dict | None = None,
) -> TrustCheckAnalysis:
    record = TrustCheckAnalysis(
        user_id=user_id,
        analysis_type=analysis_type,
        language=language,
        input_preview=input_preview[:500],
        risk_level=risk_result["risk_level"],
        risk_category=risk_result["risk_category"],
        risk_score=risk_result["risk_score"],
        headline=risk_result["headline"][:200],
        simple_explanation=risk_result["simple_explanation"],
        recommended_actions_json=json.dumps(risk_result["recommended_actions"], ensure_ascii=False),
        extracted_data_json=json.dumps(extracted_data, ensure_ascii=False) if extracted_data is not None else None,
        ai_provider=risk_result["ai_provider"],
        ai_limitation_note=risk_result["ai_limitation_note"],
    )
    db.add(record)
    db.flush()

    for ind in indicators:
        db.add(
            AnalysisIndicator(
                analysis_id=record.id,
                code=ind["code"][:60],
                title=ind["title"][:150],
                severity=ind["severity"][:20],
                explanation=ind["explanation"],
                evidence_excerpt=(ind.get("evidence_excerpt") or "")[:255] or None,
            )
        )

    if upload_meta:
        retention_days = current_app.config.get("UPLOAD_METADATA_RETENTION_DAYS", 30)
        db.add(
            UploadedFileMetadata(
                user_id=user_id,
                analysis_id=record.id,
                file_kind=analysis_type,
                sanitized_filename=upload_meta["filename"],
                mime_type=upload_meta["mime_type"],
                size_bytes=upload_meta["size_bytes"],
                sha256_hash=upload_meta["sha256_hash"],
                retained_on_disk=False,
                expires_at=datetime.now(timezone.utc) + timedelta(days=retention_days),
            )
        )

    record_activity(
        db,
        user_id,
        "trustcheck",
        f"Checked {analysis_type}: {risk_result['risk_category']}",
        details=f"Risk level: {risk_result['risk_level']}",
        reference_id=record.id,
    )
    db.commit()
    db.refresh(record)
    return record


@trustcheck_bp.post("/message")
@require_auth()
@rate_limit(limit=40, window_seconds=60, key_prefix="tc_message")
def check_message():
    payload = request.get_json(silent=True) or {}
    message_text = sanitize_text(payload.get("message"), max_length=4000)
    language = normalize_language(payload.get("language") or (g.current_user.preferences.language if g.current_user.preferences else "en"))

    if len(message_text) < 3:
        return error_response("Please paste or type a message to analyze.", 400)

    nlp_res = analyze_text_indicators(message_text, language)
    risk_result = assess_risk(
        analysis_type="message",
        content_summary=message_text,
        indicators=nlp_res["indicators"],
        rule_score=nlp_res["rule_score"],
        ml_signal=nlp_res["ml_signal"],
        language=language,
    )

    db = get_db()
    record = _persist_analysis(
        db=db,
        user_id=g.current_user.id,
        analysis_type="message",
        language=language,
        input_preview=message_text[:280],
        risk_result=risk_result,
        indicators=nlp_res["indicators"],
        extracted_data={"ml_signal": nlp_res["ml_signal"], "character_count": len(message_text)},
    )
    return success_response({"analysis": serialize_analysis(record)}, message="Message analyzed.")


@trustcheck_bp.post("/url")
@require_auth()
@rate_limit(limit=40, window_seconds=60, key_prefix="tc_url")
def check_url():
    payload = request.get_json(silent=True) or {}
    raw_url = sanitize_text(payload.get("url"), max_length=1000)
    language = normalize_language(payload.get("language") or (g.current_user.preferences.language if g.current_user.preferences else "en"))

    if len(raw_url) < 4:
        return error_response("Please enter a website URL to verify.", 400)

    url_res = analyze_url(raw_url, language)
    risk_result = assess_risk(
        analysis_type="url",
        content_summary=f"URL host={url_res['host']} https={url_res['is_https']} shortener={url_res['is_shortener']}",
        indicators=url_res["indicators"],
        rule_score=url_res["rule_score"],
        language=language,
    )

    db = get_db()
    record = _persist_analysis(
        db=db,
        user_id=g.current_user.id,
        analysis_type="url",
        language=language,
        input_preview=url_res["normalized_url"][:280],
        risk_result=risk_result,
        indicators=url_res["indicators"],
        extracted_data={
            "host": url_res["host"],
            "scheme": url_res["scheme"],
            "is_https": url_res["is_https"],
            "is_shortener": url_res["is_shortener"],
            "safety_note": "Vishwaas AI inspected this web address without opening it in your browser.",
        },
    )
    return success_response({"analysis": serialize_analysis(record)}, message="URL analyzed.")


@trustcheck_bp.post("/qr")
@require_auth()
@rate_limit(limit=25, window_seconds=60, key_prefix="tc_qr")
def check_qr():
    language = normalize_language(
        request.form.get("language")
        or (request.get_json(silent=True) or {}).get("language")
        or (g.current_user.preferences.language if g.current_user.preferences else "en")
    )
    manual_payload = sanitize_text(
        request.form.get("qr_text") or (request.get_json(silent=True) or {}).get("qr_text"),
        max_length=1000,
    )

    upload_meta = None
    image_bytes = b""
    if "file" in request.files:
        validated, err = validate_image_upload(
            request.files["file"], max_bytes=current_app.config.get("MAX_IMAGE_SIZE", 5 * 1024 * 1024)
        )
        if err:
            return error_response(err, 400)
        image_bytes = validated["data"]
        upload_meta = validated
    elif not manual_payload:
        return error_response("Please upload a QR code image (PNG/JPG/JPEG) or enter the QR text.", 400)

    qr_res = analyze_qr_image(image_bytes, language=language, manual_qr_payload=manual_payload)
    risk_result = assess_risk(
        analysis_type="qr",
        content_summary=f"QR type={qr_res['payload_type']} payload={qr_res['payload'][:200]}",
        indicators=qr_res["indicators"],
        rule_score=qr_res["rule_score"],
        language=language,
    )

    preview = qr_res["payload"] or (upload_meta["filename"] if upload_meta else "QR code upload")
    db = get_db()
    record = _persist_analysis(
        db=db,
        user_id=g.current_user.id,
        analysis_type="qr",
        language=language,
        input_preview=preview[:280],
        risk_result=risk_result,
        indicators=qr_res["indicators"],
        extracted_data={
            "decoded": qr_res["decoded"],
            "decode_status": qr_res["decode_status"],
            "payload_type": qr_res["payload_type"],
            "extracted": qr_res["extracted"],
        },
        upload_meta=upload_meta,
    )
    return success_response({"analysis": serialize_analysis(record)}, message="QR code analyzed.")


@trustcheck_bp.post("/image")
@require_auth()
@rate_limit(limit=25, window_seconds=60, key_prefix="tc_image")
def check_payment_screenshot():
    language = normalize_language(
        request.form.get("language")
        or (g.current_user.preferences.language if g.current_user.preferences else "en")
    )
    supplemental_text = sanitize_text(request.form.get("visible_text"), max_length=2500)

    if "file" not in request.files:
        return error_response("Please upload a payment screenshot (PNG, JPG, or JPEG).", 400)

    validated, err = validate_image_upload(
        request.files["file"], max_bytes=current_app.config.get("MAX_IMAGE_SIZE", 5 * 1024 * 1024)
    )
    if err:
        return error_response(err, 400)

    ocr_res = analyze_payment_screenshot(
        validated["data"], language=language, supplemental_text=supplemental_text
    )
    risk_result = assess_risk(
        analysis_type="image",
        content_summary=ocr_res["extracted_text"] or validated["filename"],
        indicators=ocr_res["indicators"],
        rule_score=ocr_res["rule_score"],
        language=language,
    )

    db = get_db()
    record = _persist_analysis(
        db=db,
        user_id=g.current_user.id,
        analysis_type="image",
        language=language,
        input_preview=f"Screenshot: {validated['filename']}",
        risk_result=risk_result,
        indicators=ocr_res["indicators"],
        extracted_data={
            "ocr_status": ocr_res["ocr_status"],
            "ocr_available": ocr_res["ocr_available"],
            "image_dimensions": ocr_res["image_dimensions"],
            "extracted_fields": ocr_res["extracted_fields"],
            "extracted_text": ocr_res["extracted_text"],
            "verification_warning": "A screenshot is not proof of payment. Always check your official bank or UPI app.",
        },
        upload_meta=validated,
    )
    return success_response({"analysis": serialize_analysis(record)}, message="Payment screenshot inspected.")


@trustcheck_bp.post("/audio")
@require_auth()
@rate_limit(limit=20, window_seconds=60, key_prefix="tc_audio")
def check_audio():
    language = normalize_language(
        request.form.get("language")
        or (g.current_user.preferences.language if g.current_user.preferences else "en")
    )
    user_transcript = sanitize_text(request.form.get("transcript"), max_length=3000)

    if "file" not in request.files:
        return error_response("Please upload an audio recording (WAV, MP3, OGG, WEBM, or M4A).", 400)

    validated, err = validate_audio_upload(
        request.files["file"], max_bytes=current_app.config.get("MAX_AUDIO_SIZE", 10 * 1024 * 1024)
    )
    if err:
        return error_response(err, 400)

    audio_res = analyze_audio_recording(
        validated["data"],
        validated["mime_type"],
        language=language,
        user_transcript=user_transcript,
    )
    risk_result = assess_risk(
        analysis_type="audio",
        content_summary=audio_res["transcript"] or validated["filename"],
        indicators=audio_res["indicators"],
        rule_score=audio_res["rule_score"],
        ml_signal=audio_res["ml_signal"],
        language=language,
    )

    db = get_db()
    record = _persist_analysis(
        db=db,
        user_id=g.current_user.id,
        analysis_type="audio",
        language=language,
        input_preview=f"Audio: {validated['filename']}",
        risk_result=risk_result,
        indicators=audio_res["indicators"],
        extracted_data={
            "transcript": audio_res["transcript"],
            "transcription_source": audio_res["transcription_source"],
            "experimental_deepfake_notice": audio_res["experimental_deepfake_notice"],
        },
        upload_meta=validated,
    )
    return success_response({"analysis": serialize_analysis(record)}, message="Audio recording checked.")


@trustcheck_bp.get("/history")
@require_auth()
def list_history():
    db = get_db()
    limit = min(100, max(1, int(request.args.get("limit", 30))))
    analysis_type = sanitize_text(request.args.get("type"), max_length=30)

    stmt = select(TrustCheckAnalysis).where(TrustCheckAnalysis.user_id == g.current_user.id)
    if analysis_type:
        stmt = stmt.where(TrustCheckAnalysis.analysis_type == analysis_type)
    stmt = stmt.order_by(desc(TrustCheckAnalysis.created_at)).limit(limit)

    rows = db.scalars(stmt).all()
    return success_response({"analyses": [serialize_analysis(r) for r in rows]})


@trustcheck_bp.get("/history/<analysis_id>")
@require_auth()
def get_analysis_detail(analysis_id: str):
    db = get_db()
    record = db.get(TrustCheckAnalysis, analysis_id)
    if not record:
        return error_response("Analysis record not found.", 404, code="NOT_FOUND")
    if record.user_id != g.current_user.id and g.current_user.role != "admin":
        return error_response("You cannot view another user's analysis.", 403, code="FORBIDDEN")
    return success_response({"analysis": serialize_analysis(record)})
