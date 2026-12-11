from app.models.community import Notification, UserActivity


def record_activity(db, user_id: str, activity_type: str, title: str, details: str | None = None, reference_id: str | None = None):
    entry = UserActivity(
        user_id=user_id,
        activity_type=activity_type,
        title=title[:200],
        details=details,
        reference_id=reference_id,
    )
    db.add(entry)
    return entry


def create_notification(db, user_id: str, category: str, title: str, message: str, action_url: str | None = None):
    note = Notification(
        user_id=user_id,
        category=category,
        title=title[:160],
        message=message,
        action_url=action_url,
    )
    db.add(note)
    return note
