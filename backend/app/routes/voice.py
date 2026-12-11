from flask import Blueprint, g, request
from app.ai import ask_voice_saathi
from app.extensions import get_db
from app.security import rate_limit, require_auth, sanitize_text
from app.services.activity_service import record_activity
from app.utils.responses import error_response, success_response
from app.utils.validators import normalize_language

voice_bp = Blueprint("voice", __name__, url_prefix="/api/v1/voice-saathi")


@voice_bp.post("/ask")
@require_auth()
@rate_limit(limit=40, window_seconds=60, key_prefix="voice_ask")
def ask_saathi():
    payload = request.get_json(silent=True) or {}
    query = sanitize_text(payload.get("query"), max_length=1500)
    language = normalize_language(
        payload.get("language") or (g.current_user.preferences.language if g.current_user.preferences else "en")
    )

    if len(query) < 2:
        return error_response("Please speak or type your safety question.", 400)

    result = ask_voice_saathi(query, language=language)
    db = get_db()
    record_activity(
        db,
        g.current_user.id,
        "voice_saathi",
        f"Asked Voice Saathi ({language.upper()})",
        details=query[:140],
    )
    db.commit()

    return success_response({"response": result}, message="Voice Saathi response ready.")
