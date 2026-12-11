from flask import Blueprint, g
from sqlalchemy import desc, select
from app.extensions import get_db
from app.models.community import Notification
from app.security import require_auth
from app.utils.responses import error_response, success_response

notifications_bp = Blueprint("notifications", __name__, url_prefix="/api/v1/notifications")


@notifications_bp.get("")
@require_auth()
def list_notifications():
    db = get_db()
    rows = db.scalars(
        select(Notification)
        .where(Notification.user_id == g.current_user.id)
        .order_by(desc(Notification.created_at))
        .limit(30)
    ).all()
    unread = sum(1 for n in rows if not n.is_read)
    return success_response(
        {
            "unread_count": unread,
            "notifications": [
                {
                    "id": n.id,
                    "category": n.category,
                    "title": n.title,
                    "message": n.message,
                    "action_url": n.action_url,
                    "is_read": n.is_read,
                    "created_at": n.created_at.isoformat() if n.created_at else None,
                }
                for n in rows
            ],
        }
    )


@notifications_bp.post("/<notification_id>/read")
@require_auth()
def mark_read(notification_id: str):
    db = get_db()
    note = db.get(Notification, notification_id)
    if not note:
        return error_response("Notification not found.", 404)
    if note.user_id != g.current_user.id:
        return error_response("Not authorized.", 403)
    note.is_read = True
    db.commit()
    return success_response(message="Notification marked as read.")


@notifications_bp.post("/read-all")
@require_auth()
def mark_all_read():
    db = get_db()
    rows = db.scalars(
        select(Notification).where(
            Notification.user_id == g.current_user.id,
            Notification.is_read == False,  # noqa: E712
        )
    ).all()
    for n in rows:
        n.is_read = True
    db.commit()
    return success_response(message="All notifications marked as read.")
