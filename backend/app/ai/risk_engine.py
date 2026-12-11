from app.ai.gemini_client import generate_structured_explanation, is_gemini_configured

RISK_COPY = {
    "en": {
        "headline_high": "Potentially Suspicious Request — Pause & Verify",
        "headline_medium": "Needs Verification Before You Act",
        "headline_low": "Low Risk Indicators Detected",
        "explain_high": (
            "Several warning signs were found in this request, such as urgency, pressure to act without checking, "
            "or requests for money, sensitive codes, or remote access. Please pause before responding."
        ),
        "explain_medium": (
            "Some elements in this request warrant caution. Taking a moment to confirm through an official channel "
            "or with a trusted family member can protect you."
        ),
        "explain_low": (
            "No common scam patterns were strongly detected in this input. Still, always stay cautious if anyone "
            "unexpectedly asks for money, personal details, or urgent favours."
        ),
        "actions_high": [
            "Do not transfer money, scan QR codes, or pay any fee right now.",
            "Never share your OTP, UPI PIN, ATM PIN, or passwords with anyone.",
            "Call the person or organization using a previously saved or official number—not a number from this message.",
            "Use Family Trust Circle to ask a trusted relative to verify this request.",
            "If you feel threatened or have already shared details, call 1930 or visit cybercrime.gov.in.",
        ],
        "actions_medium": [
            "Pause and verify the request independently before taking action.",
            "Contact the sender using a phone number you already had saved earlier.",
            "Ask a trusted family member to review the details with you.",
        ],
        "actions_low": [
            "Even with low risk indicators, never share OTPs, PINs, or passwords.",
            "If money is involved, confirm directly by speaking with the person you trust.",
        ],
        "limitation": (
            "AI Safety Note: Vishwaas AI highlights common risk indicators and cannot guarantee 100% accuracy. "
            "A risk flag does not prove an individual is fraudulent—always verify independently."
        ),
    },
    "hi": {
        "headline_high": "संभावित रूप से संदिग्ध अनुरोध — रुकें और जांचें",
        "headline_medium": "कार्रवाई करने से पहले सत्यापन आवश्यक है",
        "headline_low": "कम जोखिम संकेत मिले हैं",
        "explain_high": (
            "इस संदेश में कई चेतावनी संकेत मिले हैं, जैसे जल्दबाजी का दबाव, पैसे या ओटीपी की मांग, या परिवार से जांच रोकने का प्रयास। "
            "कृपया कोई भी कदम उठाने से पहले रुकें।"
        ),
        "explain_medium": (
            "इस अनुरोध के कुछ हिस्से सावधानी की मांग करते हैं। आधिकारिक नंबर या परिवार के सदस्य से पुष्टि करना आपको सुरक्षित रखेगा।"
        ),
        "explain_low": (
            "इसमें सामान्य धोखाधड़ी के स्पष्ट संकेत नहीं मिले हैं। फिर भी यदि कोई अचानक पैसे या गोपनीय कोड मांगे तो हमेशा सतर्क रहें।"
        ),
        "actions_high": [
            "अभी कोई भी पैसा ट्रांसफर न करें और न ही कोई शुल्क दें।",
            "अपना ओटीपी, यूपीआई पिन, एटीएम पिन या पासवर्ड कभी साझा न करें।",
            "संदेश में दिए नंबर की बजाय पहले से सेव नंबर या आधिकारिक बैंक नंबर पर कॉल करें।",
            "परिवार के किसी विश्वसनीय सदस्य से पुष्टि करने के लिए फैमिली ट्रस्ट सर्कल का उपयोग करें।",
            "यदि किसी ने धमकी दी है या पैसे कट गए हैं, तो तुरंत 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें।",
        ],
        "actions_medium": [
            "कोई भी कदम उठाने से पहले रुकें और स्वतंत्र रूप से जांच करें।",
            "पहले से सेव फोन नंबर पर कॉल करके पुष्टि करें।",
            "परिवार के किसी विश्वसनीय सदस्य से सलाह लें।",
        ],
        "actions_low": [
            "कम जोखिम संकेतों के बाद भी कभी ओटीपी, पिन या पासवर्ड साझा न करें।",
            "पैसे से जुड़े किसी भी काम में हमेशा सीधे बात करके पुष्टि करें।",
        ],
        "limitation": (
            "एआई सुरक्षा सूचना: विश्वास एआई केवल सामान्य चेतावनी संकेतों की पहचान करता है और 100% सटीकता का दावा नहीं करता। "
            "कृपया हमेशा स्वतंत्र रूप से पुष्टि करें।"
        ),
    },
    "mr": {
        "headline_high": "संभाव्य संशयास्पद विनंती — थांबा आणि खात्री करा",
        "headline_medium": "कृती करण्यापूर्वी पडताळणी आवश्यक आहे",
        "headline_low": "कमी धोक्याचे संकेत आढळले",
        "explain_high": (
            "या विनंतीमध्ये घाईचा दबाव, पैशांची किंवा ओटीपीची मागणी, किंवा कुटुंबाशी खात्री करण्यापासून रोखणे असे अनेक धोक्याचे संकेत आढळले आहेत. "
            "कृपया कोणतेही पाऊल उचलण्यापूर्वी थांबा."
        ),
        "explain_medium": (
            "या विनंतीतील काही गोष्टींसाठी काळजी घेणे गरजेचे आहे. अधिकृत क्रमांकावर किंवा कुटुंबातील विश्वासू व्यक्तीशी बोलून खात्री करा."
        ),
        "explain_low": (
            "यामध्ये नेहमीच्या फसवणुकीचे स्पष्ट संकेत आढळले नाहीत. तरीही कोणी अचानक पैसे किंवा ओटीपी मागितल्यास नेहमी सावध राहा."
        ),
        "actions_high": [
            "आत्ता कोणतेही पैसे ट्रान्सफर करू नका किंवा क्यूआर कोड स्कॅन करू नका.",
            "तुमचा ओटीपी, यूपीआय पिन, एटीएम पिन किंवा पासवर्ड कधीही शेअर करू नका.",
            "संदेशात दिलेल्या नंबरऐवजी आधीपासून सेव्ह केलेल्या किंवा अधिकृत बँक नंबरवर कॉल करा.",
            "कुटुंबातील विश्वासू व्यक्तीकडून खात्री करण्यासाठी फॅमिली ट्रस्ट सर्कल वापरा.",
            "कोणी धमकी दिली असल्यास किंवा फसवणूक झाल्यास लगेच 1930 वर कॉल करा किंवा cybercrime.gov.in ला भेट द्या.",
        ],
        "actions_medium": [
            "कृती करण्यापूर्वी थांबा आणि स्वतंत्रपणे खात्री करा.",
            "आधी सेव्ह केलेल्या नंबरवर कॉल करून शहानिशा करा.",
            "कुटुंबातील विश्वासू सदस्याची मदत घ्या.",
        ],
        "actions_low": [
            "कमी धोका दिसला तरी कधीही ओटीपी, पिन किंवा पासवर्ड देऊ नका.",
            "पैशांचा व्यवहार असल्यास नेहमी प्रत्यक्ष बोलून खात्री करा.",
        ],
        "limitation": (
            "एआय सुरक्षा टीप: विश्वास एआय केवळ संभाव्य धोक्याचे संकेत दाखवते आणि 100% अचूकतेचा दावा करत नाही. "
            "कृपया नेहमी स्वतंत्रपणे खात्री करा."
        ),
    },
}


RISK_CATEGORIES = {
    "digital_arrest": {
        "en": "Digital Arrest / Authority Impersonation",
        "hi": "डिजिटल अरेस्ट / अधिकारी बनकर धमकी",
        "mr": "डिजिटल अरेस्ट / अधिकारी तोतयागिरी",
    },
    "credential_request": {
        "en": "OTP / Banking Credential Request",
        "hi": "ओटीपी / बैंक जानकारी की मांग",
        "mr": "ओटीपी / बँक माहितीची मागणी",
    },
    "family_impersonation": {
        "en": "Family Impersonation & Urgent Money Request",
        "hi": "परिवार बनकर तुरंत पैसों की मांग",
        "mr": "कुटुंबीय असल्याचे भासवून तात्काळ पैशांची मागणी",
    },
    "remote_access": {
        "en": "Remote Access App Risk",
        "hi": "रिमोट-एक्सेस ऐप का जोखिम",
        "mr": "रिमोट-अॅक्सेस अ‍ॅप धोका",
    },
    "unrealistic_reward": {
        "en": "Lottery / Guaranteed Return Claim",
        "hi": "लॉटरी / गारंटीड मुनाफे का दावा",
        "mr": "लॉटरी / हमखास परताव्याचा दावा",
    },
    "url": {
        "en": "Link & Domain Verification",
        "hi": "वेब लिंक और डोमेन जांच",
        "mr": "वेब लिंक आणि डोमेन तपासणी",
    },
    "qr": {
        "en": "QR Code / Payment Intent Check",
        "hi": "क्यूआर कोड / भुगतान जांच",
        "mr": "क्यूआर कोड / पेमेंट तपासणी",
    },
    "image": {
        "en": "Payment Screenshot Inspection",
        "hi": "पेमेंट स्क्रीनशॉट जांच",
        "mr": "पेमेंट स्क्रीनशॉट तपासणी",
    },
    "audio": {
        "en": "Audio Recording Safety Check",
        "hi": "ऑडियो रिकॉर्डिंग सुरक्षा जांच",
        "mr": "ऑडिओ रेकॉर्डिंग सुरक्षा तपासणी",
    },
    "financial": {
        "en": "Financial Request Check",
        "hi": "वित्तीय अनुरोध जांच",
        "mr": "आर्थिक विनंती तपासणी",
    },
    "general": {
        "en": "General Safety Check",
        "hi": "सामान्य सुरक्षा जांच",
        "mr": "सामान्य सुरक्षा तपासणी",
    },
}


def infer_risk_category(indicators: list[dict], analysis_type: str, language: str = "en") -> str:
    lang = language if language in ("en", "hi", "mr") else "en"
    codes = {i["code"] for i in indicators}
    if "DIGITAL_ARREST_THREAT" in codes:
        key = "digital_arrest"
    elif "CREDENTIAL_REQUEST" in codes:
        key = "credential_request"
    elif "FAMILY_IMPERSONATION" in codes and ("FINANCIAL_REQUEST" in codes or "ANTI_VERIFICATION" in codes):
        key = "family_impersonation"
    elif "REMOTE_ACCESS" in codes:
        key = "remote_access"
    elif "UNREALISTIC_REWARD" in codes:
        key = "unrealistic_reward"
    elif analysis_type == "url" or "SUSPICIOUS_URL_IN_TEXT" in codes:
        key = "url"
    elif analysis_type == "qr":
        key = "qr"
    elif analysis_type == "image":
        key = "image"
    elif analysis_type == "audio":
        key = "audio"
    elif "FINANCIAL_REQUEST" in codes:
        key = "financial"
    else:
        key = "general"
    return RISK_CATEGORIES[key][lang]


def assess_risk(
    *,
    analysis_type: str,
    content_summary: str,
    indicators: list[dict],
    rule_score: int,
    ml_signal: float | None = None,
    language: str = "en",
    use_gemini: bool = True,
) -> dict:
    """Combine rule indicators + optional ML signal + optional Gemini explanation cleanly."""
    lang = language if language in ("en", "hi", "mr") else "en"
    score = int(rule_score)

    if ml_signal is not None and ml_signal >= 0.72 and score > 0:
        score = min(100, score + 10)

    high_count = sum(1 for i in indicators if i.get("severity") == "high")
    if score >= 45 or high_count >= 2:
        risk_level = "high"
    elif score >= 18 or len(indicators) >= 1:
        risk_level = "medium"
    else:
        risk_level = "low"

    copy = RISK_COPY[lang]
    headline = copy[f"headline_{risk_level}"]
    simple_explanation = copy[f"explain_{risk_level}"]
    recommended_actions = list(copy[f"actions_{risk_level}"])
    provider = "vishwaas-rule-nlp"
    if ml_signal is not None:
        provider = "vishwaas-hybrid-ml-nlp"

    if use_gemini and is_gemini_configured():
        gemini_result = generate_structured_explanation(
            analysis_type=analysis_type,
            content_summary=content_summary,
            detected_indicators=indicators,
            baseline_risk_level=risk_level,
            language=lang,
        )
        if gemini_result:
            headline = gemini_result.get("headline") or headline
            simple_explanation = gemini_result["simple_explanation"]
            if gemini_result.get("recommended_actions"):
                recommended_actions = [str(a) for a in gemini_result["recommended_actions"][:6]]
            provider = "gemini+vishwaas-nlp"

    return {
        "risk_level": risk_level,
        "risk_category": infer_risk_category(indicators, analysis_type, lang),
        "risk_score": min(100, max(0, score)),
        "headline": headline,
        "simple_explanation": simple_explanation,
        "recommended_actions": recommended_actions,
        "ai_provider": provider,
        "ai_limitation_note": copy["limitation"],
    }
