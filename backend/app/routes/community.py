from flask import Blueprint, g, request
from sqlalchemy import desc, func, select
from app.extensions import get_db
from app.models.community import CommunityReport
from app.security import mask_sensitive_info, rate_limit, require_auth, sanitize_text
from app.services.activity_service import record_activity
from app.utils.responses import error_response, success_response

community_bp = Blueprint("community", __name__, url_prefix="/api/v1/community")


def serialize_report(r: CommunityReport) -> dict:
    return {
        "id": r.id,
        "category": r.category,
        "channel": r.channel,
        "region": r.region,
        "masked_pattern": r.masked_pattern,
        "warning_summary": r.warning_summary,
        "verification_status": r.verification_status,
        "source_label": r.source_label,
        "moderator_notes": r.moderator_notes,
        "created_at": r.created_at.isoformat() if r.created_at else None,
    }


@community_bp.get("/reports")
@require_auth()
def list_reports():
    db = get_db()
    status_filter = sanitize_text(request.args.get("status"), max_length=30).lower()
    category_filter = sanitize_text(request.args.get("category"), max_length=60)

    stmt = select(CommunityReport)
    if status_filter in ("unverified", "reviewed", "confirmed"):
        stmt = stmt.where(CommunityReport.verification_status == status_filter)
    if category_filter:
        stmt = stmt.where(CommunityReport.category == category_filter)
    stmt = stmt.order_by(desc(CommunityReport.created_at)).limit(50)

    rows = db.scalars(stmt).all()
    return success_response({"reports": [serialize_report(r) for r in rows]})


@community_bp.post("/reports")
@require_auth()
@rate_limit(limit=15, window_seconds=60, key_prefix="community_report")
def submit_report():
    payload = request.get_json(silent=True) or {}
    category = sanitize_text(payload.get("category"), max_length=60)
    channel = sanitize_text(payload.get("channel"), max_length=40) or "WhatsApp"
    region = sanitize_text(payload.get("region"), max_length=80) or "India"
    raw_pattern = sanitize_text(payload.get("pattern_description"), max_length=1500)
    warning_summary = sanitize_text(payload.get("warning_summary"), max_length=400)

    if not category:
        return error_response("Please select a scam category.", 400)
    if len(raw_pattern) < 10:
        return error_response("Please describe the suspicious pattern (at least 10 characters).", 400)

    # Automatically mask phone numbers, emails, UPI IDs, and long account/card digits
    masked_pattern = mask_sensitive_info(raw_pattern)
    summary_clean = mask_sensitive_info(warning_summary or raw_pattern[:160])

    db = get_db()
    report = CommunityReport(
        reporter_user_id=g.current_user.id,
        category=category,
        channel=channel,
        region=region,
        masked_pattern=masked_pattern,
        warning_summary=summary_clean,
        verification_status="unverified",
        source_label="Community Submission",
    )
    db.add(report)
    db.flush()

    record_activity(
        db,
        g.current_user.id,
        "community_report",
        f"Submitted anonymized scam pattern ({category})",
        reference_id=report.id,
    )
    db.commit()
    db.refresh(report)

    return success_response(
        {"report": serialize_report(report)},
        message="Thank you. Your anonymized warning has been submitted for community awareness.",
        status_code=201,
    )


@community_bp.get("/trends")
@require_auth()
def get_trends():
    db = get_db()
    category_rows = db.execute(
        select(CommunityReport.category, func.count(CommunityReport.id))
        .group_by(CommunityReport.category)
        .order_by(desc(func.count(CommunityReport.id)))
    ).all()
    status_rows = db.execute(
        select(CommunityReport.verification_status, func.count(CommunityReport.id))
        .group_by(CommunityReport.verification_status)
    ).all()

    return success_response(
        {
            "by_category": [{"category": c, "count": int(cnt)} for c, cnt in category_rows],
            "by_status": {s: int(cnt) for s, cnt in status_rows},
        }
    )
