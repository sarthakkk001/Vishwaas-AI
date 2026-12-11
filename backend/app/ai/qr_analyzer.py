from urllib.parse import parse_qs, urlparse
from PIL import Image
import io
from app.ai.url_analyzer import analyze_url
from app.ai.nlp_engine import analyze_text_indicators

try:
    import cv2
    import numpy as np
    _CV2_AVAILABLE = True
except ImportError:
    cv2 = None
    np = None
    _CV2_AVAILABLE = False


QR_TEXT = {
    "UPI_PAYMENT_INTENT": {
        "en": ("QR Code Triggers a UPI Payment", "Scanning a QR code sends money OUT of your account. You never scan a QR code to receive money."),
        "hi": ("क्यूआर कोड यूपीआई भुगतान शुरू करता है", "क्यूआर कोड स्कैन करने से आपके खाते से पैसे कटते हैं। पैसे पाने के लिए कभी क्यूआर स्कैन न करें।"),
        "mr": ("क्यूआर कोड यूपीआय पेमेंट सुरू करतो", "क्यूआर कोड स्कॅन केल्याने तुमच्या खात्यातून पैसे जातात. पैसे मिळवण्यासाठी कधीही क्यूआर स्कॅन करू नका."),
    },
    "QR_PRESET_AMOUNT": {
        "en": ("QR Code Includes a Pre-Filled Amount", "The QR code already sets a payment amount. Check the payee name and amount carefully before paying."),
        "hi": ("क्यूआर कोड में पहले से राशि भरी हुई है", "इस क्यूआर कोड में भुगतान राशि पहले से तय है। भुगतान से पहले नाम और राशि जांचें।"),
        "mr": ("क्यूआर कोडमध्ये रक्कम आधीच भरलेली आहे", "या क्यूआर कोडमध्ये ठराविक रक्कम सेट आहे. पैसे देण्यापूर्वी नाव व रक्कम तपासा."),
    },
    "QR_UNDECODABLE": {
        "en": ("QR Code Could Not Be Read Clearly", "No readable QR code was detected in this image. Please upload a clearer, well-lit image."),
        "hi": ("क्यूआर कोड स्पष्ट रूप से पढ़ा नहीं जा सका", "इस छवि में कोई स्पष्ट क्यूआर कोड नहीं मिला। कृपया साफ फोटो अपलोड करें।"),
        "mr": ("क्यूआर कोड स्पष्टपणे वाचता आला नाही", "या प्रतिमेत स्पष्ट क्यूआर कोड आढळला नाही. कृपया स्पष्ट फोटो अपलोड करा."),
    },
}


def decode_qr_from_bytes(image_bytes: bytes) -> tuple[str | None, str]:
    """Decode a QR code using OpenCV QRCodeDetector without external network calls."""
    if not _CV2_AVAILABLE:
        return None, "opencv_unavailable"

    try:
        pil_img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        np_arr = np.array(pil_img)
        bgr = cv2.cvtColor(np_arr, cv2.COLOR_RGB2BGR)
        detector = cv2.QRCodeDetector()
        decoded_text, points, _ = detector.detectAndDecode(bgr)
        if decoded_text:
            return decoded_text.strip(), "decoded"

        # Retry with grayscale + threshold preprocessing
        gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
        decoded_text, _, _ = detector.detectAndDecode(gray)
        if decoded_text:
            return decoded_text.strip(), "decoded"

        return None, "no_qr_found"
    except Exception:
        return None, "decode_error"


def analyze_qr_image(image_bytes: bytes, language: str = "en", manual_qr_payload: str = "") -> dict:
    """Decode QR image (or inspect provided QR payload) and evaluate payment/URL risks."""
    lang = language if language in ("en", "hi", "mr") else "en"
    decoded, status = decode_qr_from_bytes(image_bytes) if image_bytes else (None, "no_image")
    payload = decoded or (manual_qr_payload or "").strip()

    if not payload:
        title, expl = QR_TEXT["QR_UNDECODABLE"][lang]
        return {
            "decoded": False,
            "decode_status": status,
            "payload": "",
            "payload_type": "unknown",
            "extracted": {},
            "indicators": [
                {
                    "code": "QR_UNDECODABLE",
                    "title": title,
                    "severity": "medium",
                    "explanation": expl,
                    "evidence_excerpt": status,
                }
            ],
            "rule_score": 20,
        }

    indicators = []
    score = 0
    extracted = {"raw_payload": payload[:300]}

    lower = payload.lower()
    if lower.startswith("upi://"):
        parsed = urlparse(payload)
        qs = parse_qs(parsed.query)
        pa = (qs.get("pa") or [""])[0]
        pn = (qs.get("pn") or [""])[0]
        am = (qs.get("am") or [""])[0]
        tn = (qs.get("tn") or [""])[0]
        extracted.update({"upi_id": pa, "payee_name": pn, "amount": am, "note": tn})

        title, expl = QR_TEXT["UPI_PAYMENT_INTENT"][lang]
        indicators.append(
            {
                "code": "UPI_PAYMENT_INTENT",
                "title": title,
                "severity": "medium",
                "explanation": expl,
                "evidence_excerpt": f"upi://pay -> {pa or 'unknown payee'}",
            }
        )
        score += 22

        if am:
            t2, e2 = QR_TEXT["QR_PRESET_AMOUNT"][lang]
            indicators.append(
                {
                    "code": "QR_PRESET_AMOUNT",
                    "title": t2,
                    "severity": "medium",
                    "explanation": e2,
                    "evidence_excerpt": f"₹{am}",
                }
            )
            score += 18

        if tn:
            nlp_res = analyze_text_indicators(tn, lang)
            indicators.extend(nlp_res["indicators"])
            score += nlp_res["rule_score"]

        payload_type = "upi_payment"
    elif lower.startswith(("http://", "https://", "www.")):
        url_res = analyze_url(payload, lang)
        extracted.update(
            {
                "normalized_url": url_res["normalized_url"],
                "host": url_res["host"],
                "is_https": url_res["is_https"],
            }
        )
        indicators.extend(url_res["indicators"])
        score += url_res["rule_score"]
        payload_type = "url"
    else:
        nlp_res = analyze_text_indicators(payload, lang)
        indicators.extend(nlp_res["indicators"])
        score += nlp_res["rule_score"]
        payload_type = "text"

    return {
        "decoded": bool(decoded),
        "decode_status": "decoded" if decoded else "manual_payload",
        "payload": payload,
        "payload_type": payload_type,
        "extracted": extracted,
        "indicators": indicators,
        "rule_score": min(100, score),
    }
