import ipaddress
import re
from urllib.parse import urlparse

SHORTENER_DOMAINS = {
    "bit.ly",
    "tinyurl.com",
    "t.co",
    "cutt.ly",
    "rb.gy",
    "is.gd",
    "shorturl.at",
    "ow.ly",
    "goo.gl",
    "tiny.cc",
    "rebrand.ly",
}

SUSPICIOUS_TLDS = {".xyz", ".top", ".click", ".tk", ".ml", ".ga", ".cf", ".gq", ".buzz", ".work", ".loan"}

OFFICIAL_BRAND_DOMAINS = {
    "sbi": {"onlinesbi.sbi", "sbi.co.in", "bank.sbi"},
    "hdfc": {"hdfcbank.com"},
    "icici": {"icicibank.com"},
    "axis": {"axisbank.com"},
    "kotak": {"kotak.com"},
    "pnb": {"pnbindia.in"},
    "bob": {"bankofbaroda.in"},
    "rbi": {"rbi.org.in"},
    "uidai": {"uidai.gov.in"},
    "aadhaar": {"uidai.gov.in"},
    "npci": {"npci.org.in"},
    "upi": {"npci.org.in"},
    "indiapost": {"indiapost.gov.in"},
    "epfo": {"epfindia.gov.in"},
    "cybercrime": {"cybercrime.gov.in"},
    "incometax": {"incometax.gov.in"},
}

URL_INDICATOR_TEXT = {
    "INVALID_URL": {
        "en": ("Unusual or Incomplete Web Address", "This web address could not be parsed cleanly. Avoid opening broken or disguised links."),
        "hi": ("अजीब या अधूरा वेब पता", "यह वेब लिंक सही नहीं लग रहा है। ऐसे लिंक खोलने से बचें।"),
        "mr": ("अपूर्ण किंवा संशयास्पद वेब पत्ता", "ही वेब लिंक नीट तपासता आली नाही. अशी लिंक उघडू नका."),
    },
    "URL_SHORTENER": {
        "en": ("Shortened Link Hides Real Website", "Short links hide the true destination address so you cannot see where it actually leads."),
        "hi": ("शॉर्ट लिंक असली वेबसाइट छिपाता है", "छोटा किया गया लिंक असली वेबसाइट का पता छिपा देता है।"),
        "mr": ("शॉर्ट लिंक खरी वेबसाइट लपवते", "लहान केलेली लिंक खरी वेबसाइट कुठे नेते हे लपवते."),
    },
    "NOT_HTTPS": {
        "en": ("Not Using Secure HTTPS Encryption", "This website uses plain HTTP instead of secure HTTPS, meaning data is not encrypted."),
        "hi": ("सुरक्षित HTTPS कनेक्शन नहीं है", "यह वेबसाइट सुरक्षित HTTPS का उपयोग नहीं कर रही है।"),
        "mr": ("सुरक्षित HTTPS वापरलेले नाही", "ही वेबसाइट सुरक्षित HTTPS वापरत नाही."),
    },
    "IP_HOST": {
        "en": ("Uses Raw IP Number Instead of Domain Name", "Legitimate banks and government portals use official domain names, not raw IP numbers."),
        "hi": ("वेबसाइट नाम की जगह नंबर (IP) का उपयोग", "असली बैंक या सरकारी साइट नाम का उपयोग करती हैं, नंबरों का नहीं।"),
        "mr": ("डोमेन नावाऐवजी थेट IP क्रमांकाचा वापर", "खऱ्या बँका आणि सरकारी पोर्टल कधीही थेट IP क्रमांक वापरत नाहीत."),
    },
    "LOOKALIKE_BRAND": {
        "en": ("Possible Lookalike Bank or Government Domain", "The web address mentions a trusted bank or government name without matching its official domain."),
        "hi": ("नकली बैंक या सरकारी वेबसाइट जैसा नाम", "इस लिंक में किसी बैंक या सरकारी नाम का उपयोग है, लेकिन यह आधिकारिक वेबसाइट नहीं दिखती।"),
        "mr": ("बनावट बँक किंवा सरकारी वेबसाइटसारखे नाव", "या लिंकमध्ये बँक किंवा सरकारी नाव आहे, पण ती अधिकृत वेबसाइट दिसत नाही."),
    },
    "SUSPICIOUS_TLD": {
        "en": ("Uncommon or High-Risk Domain Ending", "This link ends with a domain extension often seen in temporary phishing websites."),
        "hi": ("संदिग्ध वेबसाइट एक्सटेंशन", "इस वेबसाइट का अंतिम हिस्सा अक्सर अस्थायी और फर्जी साइटों में देखा जाता है।"),
        "mr": ("संशयास्पद वेबसाइट शेवट", "या वेबसाइटचा शेवट तात्पुरत्या किंवा बनावट साइट्ससारखा आहे."),
    },
    "EXCESSIVE_SUBDOMAINS": {
        "en": ("Misleading Subdomains or Credential Trick", "Extra dots or '@' signs in a web address are often used to disguise the real website owner."),
        "hi": ("भ्रामक उप-डोमेन या '@' चिह्न", "लिंक में बहुत सारे डॉट या '@' चिह्न असली वेबसाइट को छिपाने के लिए उपयोग किए जाते हैं।"),
        "mr": ("फसवे सब-डोमेन किंवा '@' चिन्ह", "लिंकमधील जादा टिंब किंवा '@' चिन्ह खरी वेबसाइट लपवण्यासाठी वापरले जातात."),
    },
    "RISKY_QUERY_KEYWORDS": {
        "en": ("Link Mentions KYC, OTP, Refund, or APK", "The link path mentions sensitive actions like KYC, OTP, or app downloads."),
        "hi": ("लिंक में KYC, OTP या ऐप डाउनलोड का उल्लेख", "इस लिंक में केवाईसी, ओटीपी या ऐप डाउनलोड जैसे शब्द शामिल हैं।"),
        "mr": ("लिंकमध्ये KYC, OTP किंवा अ‍ॅप डाउनलोडचा उल्लेख", "या लिंकमध्ये केवायसी, ओटीपी किंवा अ‍ॅप डाउनलोड असे शब्द आहेत."),
    },
}


def _host_matches_official(host: str, official_domains: set[str]) -> bool:
    for dom in official_domains:
        if host == dom or host.endswith("." + dom):
            return True
    return False


def analyze_url(raw_url: str, language: str = "en") -> dict:
    """Safely inspect a URL's structure without opening it in any browser."""
    lang = language if language in ("en", "hi", "mr") else "en"
    candidate = (raw_url or "").strip()
    if candidate and not re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*://", candidate):
        candidate = "http://" + candidate

    parsed = urlparse(candidate)
    host = (parsed.hostname or "").lower()
    scheme = (parsed.scheme or "").lower()

    indicators = []
    score = 0

    def add_ind(code: str, severity: str, weight: int, excerpt: str):
        nonlocal score
        title, expl = URL_INDICATOR_TEXT[code][lang]
        indicators.append(
            {
                "code": code,
                "title": title,
                "severity": severity,
                "explanation": expl,
                "evidence_excerpt": excerpt[:120],
            }
        )
        score += weight

    if not host or "." not in host:
        add_ind("INVALID_URL", "medium", 25, raw_url[:100])
        return {
            "normalized_url": candidate,
            "host": host or "unknown",
            "scheme": scheme or "unknown",
            "is_https": False,
            "is_shortener": False,
            "indicators": indicators,
            "rule_score": min(100, score),
        }

    is_shortener = host in SHORTENER_DOMAINS or any(host.endswith("." + s) for s in SHORTENER_DOMAINS)
    if is_shortener:
        add_ind("URL_SHORTENER", "high", 28, host)

    is_https = scheme == "https"
    if not is_https:
        add_ind("NOT_HTTPS", "medium", 20, f"{scheme}://{host}")

    try:
        ipaddress.ip_address(host)
        add_ind("IP_HOST", "high", 35, host)
    except ValueError:
        pass

    for tld in SUSPICIOUS_TLDS:
        if host.endswith(tld):
            add_ind("SUSPICIOUS_TLD", "high", 26, host)
            break

    if "@" in parsed.netloc or host.count(".") >= 3 or host.startswith("xn--") or ".xn--" in host:
        add_ind("EXCESSIVE_SUBDOMAINS", "medium", 20, parsed.netloc)

    for brand, official_set in OFFICIAL_BRAND_DOMAINS.items():
        if brand in host and not _host_matches_official(host, official_set):
            add_ind("LOOKALIKE_BRAND", "high", 35, host)
            break

    full_path_query = f"{parsed.path}?{parsed.query}".lower()
    if any(kw in full_path_query for kw in ("kyc", "otp", "pin", "verify", "refund", ".apk", "anydesk")):
        add_ind("RISKY_QUERY_KEYWORDS", "medium", 22, full_path_query[:80])

    return {
        "normalized_url": candidate,
        "host": host,
        "scheme": scheme,
        "is_https": is_https,
        "is_shortener": is_shortener,
        "indicators": indicators,
        "rule_score": min(100, score),
    }
