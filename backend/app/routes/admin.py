from datetime import datetime, timezone
from flask import Blueprint, g, request
from sqlalchemy import desc, func, select
from app.extensions import get_db
from app.models.analysis import TrustCheckAnalysis
from app.models.community import CommunityReport, UserActivity
from app.models.family import VerificationRequest
from app.models.learning import QuizAttempt, SafetyLesson
from app.models.user import User
from app.routes.community import serialize_report
from app.security import require_auth, sanitize_text
from app.utils.responses import error_response, success_response

admin_bp = Blueprint("admin", __name__, url_prefix="/api/v1/admin")


@admin_bp.get("/analytics")
@require_auth(roles=["admin"])
def get_analytics():
    db = get_db()
    total_users = db.scalar(select(func.count(User.id))) or 0
    total_analyses = db.scalar(select(func.count(TrustCheckAnalysis.id))) or 0
    total_verifications = db.scalar(select(func.count(VerificationRequest.id))) or 0
    total_lessons = db.scalar(select(func.count(SafetyLesson.id))) or 0
    total_quiz_attempts = db.scalar(select(func.count(QuizAttempt.id))) or 0
    total_reports = db.scalar(select(func.count(CommunityReport.id))) or 0

    role_counts = db.execute(select(User.role, func.count(User.id)).group_by(User.role)).all()
    risk_counts = db.execute(
        select(TrustCheckAnalysis.risk_level, func.count(TrustCheckAnalysis.id)).group_by(
            TrustCheckAnalysis.risk_level
        )
    ).all()
    type_counts = db.execute(
        select(TrustCheckAnalysis.analysis_type, func.count(TrustCheckAnalysis.id)).group_by(
            TrustCheckAnalysis.analysis_type
        )
    ).all()
    recent_activity = db.scalars(
        select(UserActivity).order_by(desc(UserActivity.created_at)).limit(15)
    ).all()

    return success_response(
        {
            "summary": {
                "total_users": int(total_users),
                "total_analyses": int(total_analyses),
                "total_verifications": int(total_verifications),
                "total_lessons": int(total_lessons),
                "total_quiz_attempts": int(total_quiz_attempts),
                "total_reports": int(total_reports),
            },
            "users_by_role": {r: int(c) for r, c in role_counts},
            "analyses_by_risk": {r: int(c) for r, c in risk_counts},
            "analyses_by_type": {t: int(c) for t, c in type_counts},
            "recent_activity": [
                {
                    "id": a.id,
                    "activity_type": a.activity_type,
                    "title": a.title,
                    "created_at": a.created_at.isoformat() if a.created_at else None,
                }
                for a in recent_activity
            ],
        }
    )


@admin_bp.get("/users")
@require_auth(roles=["admin"])
def list_users():
    db = get_db()
    rows = db.scalars(select(User).order_by(desc(User.created_at)).limit(100)).all()
    return success_response(
        {
            "users": [
                {
                    "id": u.id,
                    "full_name": u.full_name,
                    "email": u.email,
                    "role": u.role,
                    "city": u.city,
                    "is_active": u.is_active,
                    "created_at": u.created_at.isoformat() if u.created_at else None,
                }
                for u in rows
            ]
        }
    )


@admin_bp.patch("/users/<user_id>")
@require_auth(roles=["admin"])
def update_user_status(user_id: str):
    payload = request.get_json(silent=True) or {}
    db = get_db()
    target = db.get(User, user_id)
    if not target:
        return error_response("User not found.", 404)
    if target.id == g.current_user.id and payload.get("is_active") is False:
        return error_response("You cannot deactivate your own admin account.", 400)

    if "is_active" in payload:
        target.is_active = bool(payload["is_active"])
    db.commit()
    return success_response(
        {"user": {"id": target.id, "is_active": target.is_active}},
        message="User updated.",
    )


@admin_bp.get("/reports")
@require_auth(roles=["admin"])
def list_all_reports():
    db = get_db()
    rows = db.scalars(select(CommunityReport).order_by(desc(CommunityReport.created_at)).limit(100)).all()
    return success_response({"reports": [serialize_report(r) for r in rows]})


@admin_bp.patch("/reports/<report_id>")
@require_auth(roles=["admin"])
def review_report(report_id: str):
    payload = request.get_json(silent=True) or {}
    status = sanitize_text(payload.get("verification_status"), max_length=30).lower()
    notes = sanitize_text(payload.get("moderator_notes"), max_length=1000)

    if status not in ("unverified", "reviewed", "confirmed"):
        return error_response("verification_status must be unverified, reviewed, or confirmed.", 400)

    db = get_db()
    report = db.get(CommunityReport, report_id)
    if not report:
        return error_response("Community report not found.", 404)

    report.verification_status = status
    if notes:
        report.moderator_notes = notes
    if status == "confirmed":
        report.source_label = "Confirmed Safety Advisory"
    elif status == "reviewed":
        report.source_label = "Reviewed by Vishwaas Team"
    report.reviewed_by = g.current_user.id
    report.reviewed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(report)

    return success_response({"report": serialize_report(report)}, message="Report status updated.")


@admin_bp.get("/lessons")
@require_auth(roles=["admin"])
def admin_list_lessons():
    db = get_db()
    rows = db.scalars(select(SafetyLesson).order_by(SafetyLesson.sort_order)).all()
    return success_response(
        {
            "lessons": [
                {
                    "id": ls.id,
                    "slug": ls.slug,
                    "category": ls.category,
                    "title_en": ls.title_en,
                    "summary_en": ls.summary_en,
                    "takeaway_en": ls.takeaway_en,
                    "is_published": ls.is_published,
                    "sort_order": ls.sort_order,
                }
                for ls in rows
            ]
        }
    )


@admin_bp.post("/lessons")
@require_auth(roles=["admin"])
def admin_create_lesson():
    payload = request.get_json(silent=True) or {}
    slug = sanitize_text(payload.get("slug"), max_length=100).lower().replace(" ", "-")
    category = sanitize_text(payload.get("category"), max_length=60)
    title_en = sanitize_text(payload.get("title_en"), max_length=200)
    summary_en = sanitize_text(payload.get("summary_en"), max_length=800)
    content_en = sanitize_text(payload.get("content_en"), max_length=4000)
    example_en = sanitize_text(payload.get("example_en"), max_length=1000)
    takeaway_en = sanitize_text(payload.get("takeaway_en"), max_length=300)

    if not slug or not title_en or not summary_en or not content_en:
        return error_response("slug, title_en, summary_en, and content_en are required.", 400)

    db = get_db()
    if db.scalar(select(SafetyLesson).where(SafetyLesson.slug == slug)):
        return error_response("A lesson with this slug already exists.", 409)

    lesson = SafetyLesson(
        slug=slug,
        category=category or "General Safety",
        title_en=title_en,
        title_hi=sanitize_text(payload.get("title_hi"), max_length=200) or title_en,
        title_mr=sanitize_text(payload.get("title_mr"), max_length=200) or title_en,
        summary_en=summary_en,
        summary_hi=sanitize_text(payload.get("summary_hi"), max_length=800) or summary_en,
        summary_mr=sanitize_text(payload.get("summary_mr"), max_length=800) or summary_en,
        content_en=content_en,
        content_hi=sanitize_text(payload.get("content_hi"), max_length=4000) or content_en,
        content_mr=sanitize_text(payload.get("content_mr"), max_length=4000) or content_en,
        example_en=example_en or summary_en,
        example_hi=sanitize_text(payload.get("example_hi"), max_length=1000) or example_en or summary_en,
        example_mr=sanitize_text(payload.get("example_mr"), max_length=1000) or example_en or summary_en,
        takeaway_en=takeaway_en or summary_en[:280],
        takeaway_hi=sanitize_text(payload.get("takeaway_hi"), max_length=300) or takeaway_en or summary_en[:280],
        takeaway_mr=sanitize_text(payload.get("takeaway_mr"), max_length=300) or takeaway_en or summary_en[:280],
        sort_order=int(payload.get("sort_order", 10)),
        is_published=bool(payload.get("is_published", True)),
    )
    db.add(lesson)
    db.commit()
    db.refresh(lesson)

    return success_response(
        {"lesson": {"id": lesson.id, "slug": lesson.slug, "title_en": lesson.title_en}},
        message="Safety lesson created.",
        status_code=201,
    )


@admin_bp.patch("/lessons/<lesson_id>")
@require_auth(roles=["admin"])
def admin_toggle_lesson(lesson_id: str):
    payload = request.get_json(silent=True) or {}
    db = get_db()
    lesson = db.get(SafetyLesson, lesson_id)
    if not lesson:
        return error_response("Lesson not found.", 404)
    if "is_published" in payload:
        lesson.is_published = bool(payload["is_published"])
    if "title_en" in payload:
        lesson.title_en = sanitize_text(payload["title_en"], max_length=200) or lesson.title_en
    db.commit()
    return success_response(
        {"lesson": {"id": lesson.id, "is_published": lesson.is_published, "title_en": lesson.title_en}},
        message="Lesson updated.",
    )
