from app.ai.gemini_client import generate_voice_saathi_reply, is_gemini_configured
from app.ai.nlp_engine import analyze_text_indicators
from app.ai.risk_engine import assess_risk


VOICE_RESPONSES = {
    "CREDENTIAL_REQUEST": {
        "en": "Please pause right away. No real bank, government office, or courier service ever asks for your OTP, PIN, or password. Hang up calmly and do not share any code.",
        "hi": "कृपया तुरंत रुकें। कोई भी असली बैंक, सरकारी विभाग या कूरियर कभी आपका ओटीपी, पिन या पासवर्ड नहीं मांगता। फोन काट दें और कोई कोड न बताएं।",
        "mr": "कृपया ताबडतोब थांबा. कोणतीही खरी बँक, सरकारी कार्यालय किंवा कुरियर कधीही तुमचा ओटीपी, पिन किंवा पासवर्ड मागत नाही. फोन ठेवा आणि कोणताही कोड सांगू नका.",
    },
    "DIGITAL_ARREST_THREAT": {
        "en": "Do not worry or panic. Under Indian law, there is no such thing as a 'Digital Arrest' over WhatsApp or video calls. Police never ask you to transfer money to prove innocence. Disconnect the call and talk to your family.",
        "hi": "बिल्कुल घबराएं नहीं। भारतीय कानून में व्हाट्सएप या वीडियो कॉल पर 'डिजिटल अरेस्ट' जैसा कुछ नहीं होता। पुलिस कभी निर्दोष साबित करने के लिए पैसे नहीं मांगती। कॉल काटें और परिवार से बात करें।",
        "mr": "अजिबात घाबरू नका. भारतीय कायद्यात व्हॉट्सअॅप किंवा व्हिडिओ कॉलवर 'डिजिटल अरेस्ट' असा प्रकार नाही. पोलीस कधीही पैसे पाठवायला सांगत नाहीत. कॉल बंद करा आणि कुटुंबाशी बोला.",
    },
    "FAMILY_IMPERSONATION": {
        "en": "When someone asks for urgent money claiming to be a grandchild or relative—especially if they tell you not to call—please pause. Call your relative on their previously saved phone number, or verify with another family member first.",
        "hi": "यदि कोई आपका नाती, पोता या रिश्तेदार बनकर तुरंत पैसे मांगे और कॉल न करने को कहे, तो रुकें। पहले से सेव नंबर पर कॉल करें या परिवार के किसी अन्य सदस्य से पुष्टि करें।",
        "mr": "जर कोणी नातू किंवा नातेवाईक असल्याचे सांगून तात्काळ पैसे मागितले आणि कॉल करू नका म्हणत असेल, तर थांबा. आधी सेव्ह केलेल्या नंबरवर कॉल करा किंवा इतर कुटुंबीयांशी खात्री करा.",
    },
    "GENERAL_SAFE": {
        "en": "Thank you for checking safely before acting. Pause, never share OTPs or PINs, and always verify unexpected requests using a saved phone number or with your Family Trust Circle.",
        "hi": "कार्रवाई करने से पहले सुरक्षित जांच करने के लिए धन्यवाद। रुकें, कभी ओटीपी या पिन न बताएं और अनजान अनुरोध की पुष्टि सेव किए नंबर या परिवार से करें।",
        "mr": "कृती करण्यापूर्वी सुरक्षित तपासणी केल्याबद्दल धन्यवाद. थांबा, कधीही ओटीपी किंवा पिन शेअर करू नका आणि आधी सेव्ह केलेल्या नंबरवरून किंवा कुटुंबाशी खात्री करा.",
    },
}


def ask_voice_saathi(query_text: str, language: str = "en") -> dict:
    """Process a senior citizen's spoken or typed question in en/hi/mr safely."""
    lang = language if language in ("en", "hi", "mr") else "en"
    nlp_res = analyze_text_indicators(query_text, lang)
    indicators = nlp_res["indicators"]
    codes = {i["code"] for i in indicators}

    risk_bundle = assess_risk(
        analysis_type="voice",
        content_summary=query_text,
        indicators=indicators,
        rule_score=nlp_res["rule_score"],
        ml_signal=nlp_res["ml_signal"],
        language=lang,
        use_gemini=False,
    )

    # Select tailored calm response
    if "DIGITAL_ARREST_THREAT" in codes:
        reply_text = VOICE_RESPONSES["DIGITAL_ARREST_THREAT"][lang]
    elif "CREDENTIAL_REQUEST" in codes:
        reply_text = VOICE_RESPONSES["CREDENTIAL_REQUEST"][lang]
    elif "FAMILY_IMPERSONATION" in codes or ("FINANCIAL_REQUEST" in codes and "ANTI_VERIFICATION" in codes):
        reply_text = VOICE_RESPONSES["FAMILY_IMPERSONATION"][lang]
    elif indicators:
        reply_text = risk_bundle["simple_explanation"]
    else:
        reply_text = VOICE_RESPONSES["GENERAL_SAFE"][lang]

    safety_steps = risk_bundle["recommended_actions"]
    provider = "vishwaas-voice-nlp"

    if is_gemini_configured():
        gemini_reply = generate_voice_saathi_reply(
            user_query=query_text,
            language=lang,
            detected_indicators=indicators,
            baseline_risk_level=risk_bundle["risk_level"],
        )
        if gemini_reply:
            reply_text = gemini_reply["reply_text"]
            if gemini_reply.get("safety_steps"):
                safety_steps = [str(s) for s in gemini_reply["safety_steps"][:5]]
            provider = "gemini+vishwaas-voice"

    return {
        "language": lang,
        "reply_text": reply_text,
        "risk_level": risk_bundle["risk_level"],
        "risk_category": risk_bundle["risk_category"],
        "detected_indicators": indicators,
        "safety_steps": safety_steps,
        "suggest_family_verification": risk_bundle["risk_level"] in ("medium", "high"),
        "suggest_trustcheck": True,
        "provider": provider,
        "ai_limitation_note": risk_bundle["ai_limitation_note"],
    }
