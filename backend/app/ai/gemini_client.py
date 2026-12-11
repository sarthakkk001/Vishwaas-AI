import json
import base64
import requests
from flask import current_app


def _extract_json_block(raw_text: str) -> dict | None:
    if not raw_text:
        return None
    text = raw_text.strip()
    if text.startswith("```"):
        lines = text.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].startswith("```"):
            lines = lines[:-1]
        text = "\n".join(lines).strip()
    try:
        parsed = json.loads(text)
        return parsed if isinstance(parsed, dict) else None
    except json.JSONDecodeError:
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1 and end > start:
            try:
                parsed = json.loads(text[start : end + 1])
                return parsed if isinstance(parsed, dict) else None
            except json.JSONDecodeError:
                return None
        return None


def is_gemini_configured() -> bool:
    return bool(current_app.config.get("GEMINI_API_KEY"))


def generate_structured_explanation(
    *,
    analysis_type: str,
    content_summary: str,
    detected_indicators: list[dict],
    baseline_risk_level: str,
    language: str,
) -> dict | None:
    """Ask Gemini for a calm, senior-friendly multilingual explanation, returning None on fallback."""
    api_key = current_app.config.get("GEMINI_API_KEY")
    if not api_key:
        return None

    model = current_app.config.get("GEMINI_MODEL", "gemini-2.5-flash")
    lang_name = {"en": "English", "hi": "Hindi (Devanagari)", "mr": "Marathi (Devanagari)"}.get(
        language, "English"
    )

    prompt = (
        "You are Vishwaas AI, a calm, respectful digital safety assistant for senior citizens in India.\n"
        f"Respond strictly in {lang_name} using simple, non-technical everyday words.\n"
        "Never claim 100% certainty, never accuse an individual person of being a criminal, and never request OTPs, PINs, or money.\n"
        f"Analysis type: {analysis_type}\n"
        f"Rule-based indicator level: {baseline_risk_level}\n"
        f"Detected indicators: {json.dumps([i['title'] for i in detected_indicators], ensure_ascii=False)}\n"
        f"User input summary: {content_summary[:800]}\n\n"
        "Return ONLY valid JSON with keys:\n"
        '{\n'
        '  "headline": "short calm heading",\n'
        '  "simple_explanation": "2-3 short reassuring sentences explaining why to pause and verify",\n'
        '  "recommended_actions": ["step 1", "step 2", "step 3", "step 4"]\n'
        '}'
    )

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    try:
        resp = requests.post(
            url,
            json={
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"temperature": 0.2, "maxOutputTokens": 500},
            },
            timeout=10,
        )
        if resp.status_code != 200:
            return None
        data = resp.json()
        text = (
            data.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "")
        )
        parsed = _extract_json_block(text)
        if not parsed:
            return None
        if not isinstance(parsed.get("simple_explanation"), str) or not isinstance(
            parsed.get("recommended_actions"), list
        ):
            return None
        return parsed
    except Exception:
        return None


def generate_voice_saathi_reply(
    *,
    user_query: str,
    language: str,
    detected_indicators: list[dict],
    baseline_risk_level: str,
) -> dict | None:
    """Generate a senior-friendly Voice Saathi reply via Gemini if configured, else None."""
    api_key = current_app.config.get("GEMINI_API_KEY")
    if not api_key:
        return None

    model = current_app.config.get("GEMINI_MODEL", "gemini-2.5-flash")
    lang_name = {"en": "English", "hi": "Hindi (Devanagari)", "mr": "Marathi (Devanagari)"}.get(
        language, "English"
    )

    prompt = (
        "You are Voice Saathi inside Vishwaas AI, helping an Indian senior citizen stay safe online.\n"
        f"Reply strictly in {lang_name} using warm, calm, short sentences easy to read aloud.\n"
        "Strict rules: NEVER ask for OTPs, passwords, PINs, or money. NEVER impersonate police or banks. "
        "Encourage independent verification (calling saved numbers or checking with family).\n"
        f"Detected risk level: {baseline_risk_level}\n"
        f"Detected cues: {json.dumps([i['title'] for i in detected_indicators], ensure_ascii=False)}\n"
        f"Senior citizen's question: {user_query[:700]}\n\n"
        "Return ONLY valid JSON with keys:\n"
        '{\n'
        '  "reply_text": "calm spoken-friendly answer in 2-4 short sentences",\n'
        '  "safety_steps": ["action 1", "action 2", "action 3"]\n'
        '}'
    )

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    try:
        resp = requests.post(
            url,
            json={
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"temperature": 0.25, "maxOutputTokens": 450},
            },
            timeout=10,
        )
        if resp.status_code != 200:
            return None
        data = resp.json()
        text = (
            data.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "")
        )
        parsed = _extract_json_block(text)
        if not parsed or not isinstance(parsed.get("reply_text"), str):
            return None
        return parsed
    except Exception:
        return None


def transcribe_audio_with_gemini(audio_bytes: bytes, mime_type: str) -> str | None:
    """Optionally transcribe audio using Gemini multimodal API when GEMINI_API_KEY is set."""
    api_key = current_app.config.get("GEMINI_API_KEY")
    if not api_key or not audio_bytes:
        return None

    model = current_app.config.get("GEMINI_MODEL", "gemini-2.5-flash")
    b64_data = base64.b64encode(audio_bytes).decode("ascii")
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    try:
        resp = requests.post(
            url,
            json={
                "contents": [
                    {
                        "parts": [
                            {
                                "text": (
                                    "Transcribe the spoken words in this audio accurately in their original language "
                                    "(English, Hindi, or Marathi). Return only the transcript text without commentary."
                                )
                            },
                            {"inline_data": {"mime_type": mime_type, "data": b64_data}},
                        ]
                    }
                ],
                "generationConfig": {"temperature": 0.0, "maxOutputTokens": 600},
            },
            timeout=15,
        )
        if resp.status_code != 200:
            return None
        data = resp.json()
        text = (
            data.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "")
            .strip()
        )
        return text or None
    except Exception:
        return None
