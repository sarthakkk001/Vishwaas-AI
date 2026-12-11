import io
from app.ai.gemini_client import is_gemini_configured, transcribe_audio_with_gemini
from app.ai.nlp_engine import analyze_text_indicators

try:
    import speech_recognition as sr
    _SR_AVAILABLE = True
except ImportError:
    _SR_AVAILABLE = False


AUDIO_WARNINGS = {
    "TRANSCRIPTION_UNAVAILABLE": {
        "en": (
            "Audio Speech Transcription Unavailable",
            "Automatic speech transcription is not available for this recording format right now. You can type or paste what was said to analyze the warning signs.",
        ),
        "hi": (
            "ऑडियो से टेक्स्ट बनाना अभी उपलब्ध नहीं है",
            "इस रिकॉर्डिंग के लिए स्वचालित ट्रांसक्रिप्शन उपलब्ध नहीं हो सका। आप सुनी गई बात नीचे लिखकर जांच सकते हैं।",
        ),
        "mr": (
            "ऑडिओचे मजकुरात रूपांतरण सध्या उपलब्ध नाही",
            "या रेकॉर्डिंगसाठी स्वयंचलित ट्रान्स्क्रिप्शन उपलब्ध झाले नाही. ऐकलेला संवाद खाली लिहून तुम्ही तपासू शकता.",
        ),
    },
    "EXPERIMENTAL_VOICE_NOTE": {
        "en": (
            "Voice Recordings Cannot Prove Identity Alone",
            "Even if a voice sounds familiar, AI voice cloning exists. Always call back on your saved contact number to confirm.",
        ),
        "hi": (
            "केवल आवाज़ पहचान की पक्की गारंटी नहीं है",
            "यदि आवाज़ परिचित लगे तब भी पहले से सेव नंबर पर वापस कॉल करके पुष्टि करना सबसे सुरक्षित है।",
        ),
        "mr": (
            "फक्त आवाजावरून ओळख निश्चित मानू नका",
            "आवाज ओळखीचा वाटला तरी नेहमी आधी सेव्ह केलेल्या नंबरवर परत कॉल करून खात्री करा.",
        ),
    },
}


def analyze_audio_recording(
    audio_bytes: bytes,
    mime_type: str,
    language: str = "en",
    user_transcript: str = "",
) -> dict:
    """Voluntarily transcribe user-uploaded audio (when engine is available) and analyze risk cues."""
    lang = language if language in ("en", "hi", "mr") else "en"
    transcript = (user_transcript or "").strip()
    transcription_source = "user_provided" if transcript else "unavailable"

    if not transcript and audio_bytes:
        # 1. Try Gemini multimodal transcription if configured
        if is_gemini_configured():
            gemini_transcript = transcribe_audio_with_gemini(audio_bytes, mime_type)
            if gemini_transcript:
                transcript = gemini_transcript
                transcription_source = "gemini_audio"

        # 2. Try local SpeechRecognition on WAV if available
        if not transcript and _SR_AVAILABLE and mime_type == "audio/wav":
            try:
                recognizer = sr.Recognizer()
                with sr.AudioFile(io.BytesIO(audio_bytes)) as source:
                    audio_data = recognizer.record(source)
                sr_lang = {"en": "en-IN", "hi": "hi-IN", "mr": "mr-IN"}.get(lang, "en-IN")
                transcript = recognizer.recognize_google(audio_data, language=sr_lang)
                transcription_source = "speech_recognition"
            except Exception:
                pass

    indicators = []
    score = 15  # Voluntary audio verification always notes voice-impersonation caution

    t_voice, e_voice = AUDIO_WARNINGS["EXPERIMENTAL_VOICE_NOTE"][lang]
    indicators.append(
        {
            "code": "EXPERIMENTAL_VOICE_NOTE",
            "title": t_voice,
            "severity": "low",
            "explanation": e_voice,
            "evidence_excerpt": "Voluntary audio check",
        }
    )

    if transcript:
        nlp_res = analyze_text_indicators(transcript, lang)
        indicators.extend(nlp_res["indicators"])
        score += nlp_res["rule_score"]
        ml_signal = nlp_res["ml_signal"]
    else:
        ml_signal = None
        t_unav, e_unav = AUDIO_WARNINGS["TRANSCRIPTION_UNAVAILABLE"][lang]
        indicators.append(
            {
                "code": "TRANSCRIPTION_UNAVAILABLE",
                "title": t_unav,
                "severity": "medium",
                "explanation": e_unav,
                "evidence_excerpt": mime_type,
            }
        )
        score += 10

    return {
        "transcript": transcript,
        "transcription_source": transcription_source,
        "experimental_deepfake_notice": (
            "Audio checks analyze spoken keywords and context. Vishwaas AI does not claim conclusive deepfake detection."
        ),
        "indicators": indicators,
        "rule_score": min(100, score),
        "ml_signal": ml_signal,
    }
