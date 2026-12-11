import json
from flask import Blueprint, g, request
from sqlalchemy import desc, select
from app.extensions import get_db
from app.models.learning import QuizAttempt, QuizQuestion, SafetyLesson
from app.security import require_auth
from app.services.activity_service import record_activity
from app.utils.responses import error_response, success_response
from app.utils.validators import normalize_language

learning_bp = Blueprint("learning", __name__, url_prefix="/api/v1")


def _pick_lang(lesson: SafetyLesson, field: str, lang: str) -> str:
    return getattr(lesson, f"{field}_{lang}", None) or getattr(lesson, f"{field}_en")


def serialize_lesson(lesson: SafetyLesson, lang: str = "en", include_details: bool = False, passed_map: dict | None = None) -> dict:
    data = {
        "id": lesson.id,
        "slug": lesson.slug,
        "category": lesson.category,
        "title": _pick_lang(lesson, "title", lang),
        "summary": _pick_lang(lesson, "summary", lang),
        "illustration_key": lesson.illustration_key,
        "estimated_minutes": lesson.estimated_minutes,
        "sort_order": lesson.sort_order,
        "is_published": lesson.is_published,
        "question_count": len(lesson.questions),
        "completed": bool(passed_map.get(lesson.id)) if passed_map else False,
    }
    if include_details:
        data.update(
            {
                "content": _pick_lang(lesson, "content", lang),
                "example": _pick_lang(lesson, "example", lang),
                "takeaway": _pick_lang(lesson, "takeaway", lang),
                "questions": [
                    {
                        "id": q.id,
                        "question": getattr(q, f"question_{lang}", None) or q.question_en,
                        "options": json.loads(q.options_json).get(lang)
                        or json.loads(q.options_json).get("en", []),
                        "sort_order": q.sort_order,
                    }
                    for q in sorted(lesson.questions, key=lambda x: x.sort_order)
                ],
            }
        )
    return data


@learning_bp.get("/lessons")
@require_auth()
def list_lessons():
    lang = normalize_language(
        request.args.get("language") or (g.current_user.preferences.language if g.current_user.preferences else "en")
    )
    db = get_db()
    lessons = db.scalars(
        select(SafetyLesson)
        .where(SafetyLesson.is_published == True)  # noqa: E712
        .order_by(SafetyLesson.sort_order)
    ).all()

    attempts = db.scalars(
        select(QuizAttempt).where(QuizAttempt.user_id == g.current_user.id, QuizAttempt.passed == True)  # noqa: E712
    ).all()
    passed_map = {a.lesson_id: True for a in attempts}

    return success_response(
        {
            "lessons": [serialize_lesson(ls, lang=lang, passed_map=passed_map) for ls in lessons],
            "completed_count": len(passed_map),
            "total_count": len(lessons),
        }
    )


@learning_bp.get("/lessons/<slug>")
@require_auth()
def get_lesson_detail(slug: str):
    lang = normalize_language(
        request.args.get("language") or (g.current_user.preferences.language if g.current_user.preferences else "en")
    )
    db = get_db()
    lesson = db.scalar(select(SafetyLesson).where(SafetyLesson.slug == slug))
    if not lesson or (not lesson.is_published and g.current_user.role != "admin"):
        return error_response("Safety lesson not found.", 404)

    passed = db.scalar(
        select(QuizAttempt).where(
            QuizAttempt.user_id == g.current_user.id,
            QuizAttempt.lesson_id == lesson.id,
            QuizAttempt.passed == True,  # noqa: E712
        )
    )
    return success_response(
        {"lesson": serialize_lesson(lesson, lang=lang, include_details=True, passed_map={lesson.id: bool(passed)})}
    )


@learning_bp.post("/quizzes/attempts")
@require_auth()
def submit_quiz_attempt():
    payload = request.get_json(silent=True) or {}
    lesson_id = payload.get("lesson_id")
    answers = payload.get("answers") or {}
    lang = normalize_language(
        payload.get("language") or (g.current_user.preferences.language if g.current_user.preferences else "en")
    )

    if not lesson_id or not isinstance(answers, dict):
        return error_response("Please answer the quiz questions before submitting.", 400)

    db = get_db()
    lesson = db.get(SafetyLesson, lesson_id)
    if not lesson:
        return error_response("Lesson not found.", 404)

    questions = sorted(lesson.questions, key=lambda q: q.sort_order)
    if not questions:
        return error_response("No quiz questions found for this lesson.", 400)

    score = 0
    review = []
    for q in questions:
        chosen = answers.get(q.id)
        try:
            chosen_idx = int(chosen) if chosen is not None else -1
        except (ValueError, TypeError):
            chosen_idx = -1
        is_correct = chosen_idx == q.correct_index
        if is_correct:
            score += 1
        opts = json.loads(q.options_json).get(lang) or json.loads(q.options_json).get("en", [])
        review.append(
            {
                "question_id": q.id,
                "question": getattr(q, f"question_{lang}", None) or q.question_en,
                "options": opts,
                "chosen_index": chosen_idx,
                "correct_index": q.correct_index,
                "is_correct": is_correct,
                "explanation": getattr(q, f"explanation_{lang}", None) or q.explanation_en,
            }
        )

    total = len(questions)
    passed = score >= max(1, (total + 1) // 2)

    attempt = QuizAttempt(
        user_id=g.current_user.id,
        lesson_id=lesson.id,
        score=score,
        total_questions=total,
        passed=passed,
        answers_json=json.dumps(review, ensure_ascii=False),
    )
    db.add(attempt)
    db.flush()

    record_activity(
        db,
        g.current_user.id,
        "quiz",
        f"Completed quiz: {lesson.title_en} ({score}/{total})",
        reference_id=attempt.id,
    )
    db.commit()
    db.refresh(attempt)

    return success_response(
        {
            "attempt": {
                "id": attempt.id,
                "lesson_id": lesson.id,
                "lesson_slug": lesson.slug,
                "lesson_title": _pick_lang(lesson, "title", lang),
                "score": score,
                "total_questions": total,
                "passed": passed,
                "takeaway": _pick_lang(lesson, "takeaway", lang),
                "review": review,
                "created_at": attempt.created_at.isoformat() if attempt.created_at else None,
            }
        },
        message="Quiz graded.",
        status_code=201,
    )


@learning_bp.get("/quizzes/attempts/<attempt_id>")
@require_auth()
def get_quiz_attempt(attempt_id: str):
    lang = normalize_language(
        request.args.get("language") or (g.current_user.preferences.language if g.current_user.preferences else "en")
    )
    db = get_db()
    attempt = db.get(QuizAttempt, attempt_id)
    if not attempt:
        return error_response("Quiz attempt not found.", 404)
    if attempt.user_id != g.current_user.id and g.current_user.role != "admin":
        return error_response("Not authorized to view this quiz result.", 403)

    lesson = db.get(SafetyLesson, attempt.lesson_id)
    return success_response(
        {
            "attempt": {
                "id": attempt.id,
                "lesson_id": attempt.lesson_id,
                "lesson_slug": lesson.slug if lesson else "",
                "lesson_title": _pick_lang(lesson, "title", lang) if lesson else "Safety Lesson",
                "score": attempt.score,
                "total_questions": attempt.total_questions,
                "passed": attempt.passed,
                "takeaway": _pick_lang(lesson, "takeaway", lang) if lesson else "",
                "review": json.loads(attempt.answers_json or "[]"),
                "created_at": attempt.created_at.isoformat() if attempt.created_at else None,
            }
        }
    )
