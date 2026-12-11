import io
import os
import re
import shutil
import subprocess
import tempfile
from flask import current_app
from PIL import Image
from app.ai.nlp_engine import analyze_text_indicators

_PYTESSERACT_IMPORTED = True


SCREENSHOT_WARNINGS = {
    "SCREENSHOT_NOT_PROOF": {
        "en": (
            "A Screenshot Is Never Proof of Payment",
            "Payment screenshots can be edited easily. Always open your own official bank or UPI app to verify if money actually arrived.",
        ),
        "hi": (
            "स्क्रीनशॉट कभी भी भुगतान का पक्का सबूत नहीं होता",
            "पेमेंट स्क्रीनशॉट आसानी से बदले जा सकते हैं। पैसा आया है या नहीं, यह हमेशा अपने आधिकारिक बैंक या यूपीआई ऐप में जांचें।",
        ),
        "mr": (
            "स्क्रीनशॉट हा कधीही पेमेंटचा पुरावा नसतो",
            "पेमेंटचे स्क्रीनशॉट सहज बदलता येतात. पैसे खरंच आले का हे नेहमी स्वतःच्या अधिकृत बँक किंवा यूपीआय अ‍ॅपमध्ये तपासा.",
        ),
    },
    "MISSING_TXN_FIELDS": {
        "en": (
            "Missing or Unclear Transaction Reference Details",
            "Key details such as a 12-digit UTR/reference number, exact amount, or date were not clearly visible.",
        ),
        "hi": (
            "लेनदेन विवरण अधूरा या अस्पष्ट है",
            "12 अंकों का यूटीआर/रेफरेंस नंबर, सटीक राशि या तारीख स्पष्ट रूप से नहीं दिखी।",
        ),
        "mr": (
            "व्यवहार तपशील अपूर्ण किंवा अस्पष्ट आहे",
            "12 अंकी यूटीआर/रेफरन्स क्रमांक, रक्कम किंवा तारीख स्पष्ट दिसत नाही.",
        ),
    },
    "OCR_UNAVAILABLE": {
        "en": (
            "Automatic Text Reading Unavailable on Server",
            "Tesseract OCR is not installed in this server environment. You can paste visible text from the screenshot for full verification, and always check your official bank app.",
        ),
        "hi": (
            "सर्वर पर स्वचालित टेक्स्ट रीडिंग उपलब्ध नहीं है",
            "इस सर्वर पर Tesseract OCR उपलब्ध नहीं है। आप स्क्रीनशॉट में दिखने वाला टेक्स्ट लिखकर जांच सकते हैं और हमेशा अपना बैंक ऐप देखें।",
        ),
        "mr": (
            "सर्व्हरवर स्वयंचलित मजकूर वाचन उपलब्ध नाही",
            "या सर्व्हरवर Tesseract OCR स्थापित नाही. तुम्ही स्क्रीनशॉटमधील मजकूर लिहून तपासू शकता आणि नेहमी तुमचे बँक अ‍ॅप तपासा.",
        ),
    },
}


def _resolve_tesseract_binary() -> str | None:
    configured = current_app.config.get("TESSERACT_CMD") if current_app else ""
    if configured and os.path.exists(configured):
        return configured
    found = shutil.which("tesseract")
    if found:
        return found
    for candidate in (
        r"C:\Program Files\Tesseract-OCR\tesseract.exe",
        r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
    ):
        if os.path.exists(candidate):
            return candidate
    return None


def _parse_payment_fields(text: str) -> dict:
    amount_match = re.search(r"(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)", text, flags=re.IGNORECASE)
    utr_match = re.search(
        r"(?:utr|ref(?:erence)?(?:\s*(?:no|id|#))?|txn(?:\s*id)?|transaction\s*id)\s*[:#-]?\s*([A-Z0-9]{8,24})",
        text,
        flags=re.IGNORECASE,
    )
    fallback_12_digit = re.search(r"\b(\d{12})\b", text)
    date_match = re.search(
        r"\b(\d{1,2}[-/\s](?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|\d{1,2})[-/\s]\d{2,4}(?:\s*,?\s*\d{1,2}:\d{2}(?:\s*[AP]M)?)?)\b",
        text,
        flags=re.IGNORECASE,
    )
    status_match = re.search(
        r"\b(paid|success|successful|completed|credited|pending|failed|processing)\b",
        text,
        flags=re.IGNORECASE,
    )
    upi_matches = re.findall(r"\b[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}\b", text)

    return {
        "amount": amount_match.group(1) if amount_match else None,
        "transaction_reference": (utr_match.group(1) if utr_match else (fallback_12_digit.group(1) if fallback_12_digit else None)),
        "date_time": date_match.group(1) if date_match else None,
        "displayed_status": status_match.group(1).title() if status_match else None,
        "upi_handles": list(dict.fromkeys(upi_matches))[:3],
    }


def analyze_payment_screenshot(
    image_bytes: bytes,
    language: str = "en",
    supplemental_text: str = "",
) -> dict:
    """Extract visible text from a payment screenshot via OCR and inspect payment consistency."""
    lang = language if language in ("en", "hi", "mr") else "en"
    tesseract_bin = _resolve_tesseract_binary() if _PYTESSERACT_IMPORTED else None

    ocr_text = ""
    ocr_status = "unavailable"
    image_dimensions = None

    try:
        pil_img = Image.open(io.BytesIO(image_bytes))
        image_dimensions = f"{pil_img.width}x{pil_img.height}"
        if tesseract_bin:
            gray = pil_img.convert("L")
            with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
                tmp_path = tmp.name
                gray.save(tmp_path, format="PNG")
            try:
                proc = subprocess.run(
                    [tesseract_bin, tmp_path, "stdout"],
                    capture_output=True,
                    text=True,
                    timeout=15,
                    check=False,
                )
                if proc.returncode == 0:
                    ocr_text = (proc.stdout or "").strip()
                    ocr_status = "completed" if ocr_text else "no_text_detected"
                else:
                    ocr_status = "ocr_error"
            finally:
                if os.path.exists(tmp_path):
                    os.remove(tmp_path)
    except Exception:
        ocr_status = "image_read_error"

    combined_text = "\n".join(part for part in [ocr_text, (supplemental_text or "").strip()] if part).strip()

    indicators = []
    score = 20  # Screenshots always require independent bank-app verification

    t0, e0 = SCREENSHOT_WARNINGS["SCREENSHOT_NOT_PROOF"][lang]
    indicators.append(
        {
            "code": "SCREENSHOT_NOT_PROOF",
            "title": t0,
            "severity": "medium",
            "explanation": e0,
            "evidence_excerpt": "Screenshot inspection",
        }
    )

    if ocr_status == "unavailable" and not supplemental_text.strip():
        t_ocr, e_ocr = SCREENSHOT_WARNINGS["OCR_UNAVAILABLE"][lang]
        indicators.append(
            {
                "code": "OCR_UNAVAILABLE",
                "title": t_ocr,
                "severity": "low",
                "explanation": e_ocr,
                "evidence_excerpt": "Tesseract OCR not installed",
            }
        )

    extracted_fields = _parse_payment_fields(combined_text) if combined_text else {
        "amount": None,
        "transaction_reference": None,
        "date_time": None,
        "displayed_status": None,
        "upi_handles": [],
    }

    if combined_text:
        missing = [
            name
            for name, val in (
                ("Amount", extracted_fields["amount"]),
                ("Transaction Reference / UTR", extracted_fields["transaction_reference"]),
                ("Date / Time", extracted_fields["date_time"]),
            )
            if not val
        ]
        if missing:
            t_miss, e_miss = SCREENSHOT_WARNINGS["MISSING_TXN_FIELDS"][lang]
            indicators.append(
                {
                    "code": "MISSING_TXN_FIELDS",
                    "title": t_miss,
                    "severity": "high" if len(missing) >= 2 else "medium",
                    "explanation": f"{e_miss} Missing: {', '.join(missing)}.",
                    "evidence_excerpt": ", ".join(missing),
                }
            )
            score += 22 if len(missing) >= 2 else 12

        nlp_res = analyze_text_indicators(combined_text, lang)
        indicators.extend(nlp_res["indicators"])
        score += nlp_res["rule_score"]

    return {
        "ocr_status": ocr_status,
        "ocr_available": bool(tesseract_bin and _PYTESSERACT_IMPORTED),
        "image_dimensions": image_dimensions,
        "extracted_text": combined_text[:1500],
        "extracted_fields": extracted_fields,
        "indicators": indicators,
        "rule_score": min(100, score),
    }
