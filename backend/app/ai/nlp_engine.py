import re
from dataclasses import dataclass

try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    _SKLEARN_AVAILABLE = True
except ImportError:
    _SKLEARN_AVAILABLE = False


@dataclass
class IndicatorRule:
    code: str
    severity: str
    weight: int
    title: dict[str, str]
    explanation: dict[str, str]
    patterns: list[str]


INDICATOR_RULES: list[IndicatorRule] = [
    IndicatorRule(
        code="URGENCY_PRESSURE",
        severity="high",
        weight=22,
        title={
            "en": "Urgency or Time Pressure",
            "hi": "तुरंत कार्रवाई करने का दबाव",
            "mr": "तात्काळ पैसे किंवा कृती करण्याचा दबाव",
        },
        explanation={
            "en": "The message pushes you to act immediately so you do not pause and check.",
            "hi": "संदेश में आपको तुरंत कदम उठाने के लिए जल्दबाजी दिखाई जा रही है ताकि आप सोच न सकें।",
            "mr": "संदेशात तुम्हाला विचार करण्याची संधी न देता लगेच कृती करण्यास सांगितले जात आहे.",
        },
        patterns=[
            r"\burgent(?:ly)?\b",
            r"\bimmediate(?:ly)?\b",
            r"\bright now\b",
            r"\btoday only\b",
            r"\bwithin\s+\d+\s*(?:min|minute|minutes|hour|hours|hr|hrs)\b",
            r"\baccount\s+(?:will be|is)\s+(?:blocked|suspended|frozen|closed)\b",
            r"\blast\s+warning\b",
            r"तुरंत",
            r"अभी",
            r"जल्दी",
            r"तत्काल",
            r"तात्काळ",
            r"लगेच",
            r"तातडीने",
            r"\bturant\b",
            r"\bjaldi\b",
            r"\blagech\b",
        ],
    ),
    IndicatorRule(
        code="FINANCIAL_REQUEST",
        severity="high",
        weight=25,
        title={
            "en": "Request to Send or Transfer Money",
            "hi": "पैसे भेजने या ट्रांसफर करने की मांग",
            "mr": "पैसे पाठवण्याची किंवा ट्रान्सफर करण्याची मागणी",
        },
        explanation={
            "en": "The message asks for money, a fee, or an urgent bank/UPI transfer.",
            "hi": "संदेश में पैसे, शुल्क या तुरंत यूपीआई/बैंक ट्रांसफर की मांग की गई है।",
            "mr": "संदेशात पैसे, शुल्क किंवा तात्काळ यूपीआय/बँक ट्रान्सफरची मागणी केली आहे.",
        },
        patterns=[
            r"(?:₹|rs\.?|inr)\s*\d[\d,]*(?:\.\d+)?",
            r"\btransfer\b",
            r"\bsend\s+money\b",
            r"\bneed\s+(?:money|cash|funds|rs|₹)\b",
            r"\bpay\s+(?:now|fee|fine|tax|gst|processing)\b",
            r"\bupi\b",
            r"\brefund\b",
            r"पैसे",
            r"रुपये",
            r"ट्रांसफर",
            r"भेज",
            r"पाठवा",
            r"ट्रान्सफर",
            r"\bpaise\b",
            r"\bpathva\b",
            r"\bbhejo\b",
        ],
    ),
    IndicatorRule(
        code="CREDENTIAL_REQUEST",
        severity="high",
        weight=35,
        title={
            "en": "Request for OTP, PIN, or Banking Details",
            "hi": "ओटीपी, पिन या बैंक जानकारी की मांग",
            "mr": "ओटीपी, पिन किंवा बँक माहितीची मागणी",
        },
        explanation={
            "en": "Legitimate banks and government agencies never ask for your OTP, PIN, CVV, or password.",
            "hi": "असली बैंक या सरकारी विभाग कभी भी आपका ओटीपी, पिन, सीवीवी या पासवर्ड नहीं मांगते।",
            "mr": "खऱ्या बँका किंवा सरकारी कार्यालये कधीही तुमचा ओटीपी, पिन, सीव्हीव्ही किंवा पासवर्ड मागत नाहीत.",
        },
        patterns=[
            r"\botp\b",
            r"\bupi\s*pin\b",
            r"\batm\s*pin\b",
            r"\bpin\b",
            r"\bcvv\b",
            r"\bpassword\b",
            r"\bpasscode\b",
            r"\bkyc\s*(?:update|expired|pending|suspended|verify)\b",
            r"\bpan\s*(?:card|update)\b",
            r"\baadhaar\b",
            r"ओटीपी",
            r"पिन",
            r"पासवर्ड",
            r"केवाईसी",
            r"केवायसी",
        ],
    ),
    IndicatorRule(
        code="ANTI_VERIFICATION",
        severity="high",
        weight=28,
        title={
            "en": "Discouraging Independent Verification",
            "hi": "परिवार से बात करने या कॉल करने से रोकना",
            "mr": "कुटुंबाशी बोलण्यापासून किंवा कॉल करण्यापासून रोखणे",
        },
        explanation={
            "en": "Telling you not to call or not to tell family is a strong warning sign designed to keep you from verifying.",
            "hi": "कॉल न करने या परिवार को न बताने के लिए कहना एक बड़ा चेतावनी संकेत है ताकि आप सच्चाई न जांच सकें।",
            "mr": "कॉल करू नका किंवा कुटुंबाला सांगू नका असे म्हणणे हा मोठा धोक्याचा संकेत आहे.",
        },
        patterns=[
            r"\bdon'?t\s+call\b",
            r"\bdo\s+not\s+call\b",
            r"\bno\s+calls?\b",
            r"\bdon'?t\s+tell\s+(?:anyone|family|home)\b",
            r"\bdo\s+not\s+tell\b",
            r"\bkeep\s+(?:this|it)\s+(?:secret|confidential)\b",
            r"\bspeaker\s+(?:is\s+)?broken\b",
            r"कॉल\s*मत",
            r"फोन\s*मत",
            r"किसी\s*को\s*मत\s*बता",
            r"कॉल\s*करू\s*नका",
            r"फोन\s*करू\s*नका",
            r"कोणाला\s*सांगू\s*नका",
            r"\bcall\s+mat\b",
            r"\bphone\s+naka\b",
        ],
    ),
    IndicatorRule(
        code="DIGITAL_ARREST_THREAT",
        severity="high",
        weight=35,
        title={
            "en": "Authority Threat or 'Digital Arrest' Claim",
            "hi": "पुलिस धमकी या 'डिजिटल अरेस्ट' का दावा",
            "mr": "पोलीस धमकी किंवा 'डिजिटल अरेस्ट' चा दावा",
        },
        explanation={
            "en": "Indian police, CBI, and courts never conduct 'digital arrests' or demand money over calls or video.",
            "hi": "भारतीय पुलिस, सीबीआई या अदालत कभी भी वीडियो कॉल पर गिरफ्तारी नहीं करती या पैसे नहीं मांगती।",
            "mr": "भारतीय पोलीस, सीबीआय किंवा न्यायालय कधीही व्हिडिओ कॉलवर अटक करत नाहीत किंवा पैसे मागत नाहीत.",
        },
        patterns=[
            r"\bdigital\s+arrest\b",
            r"\bpolice\b",
            r"\bcbi\b",
            r"\bcyber\s*(?:crime|cell|branch)\b",
            r"\bnarcotics\b",
            r"\bcustoms\b",
            r"\btrai\b",
            r"\b(?:arrest|warrant|fir|court|summons)\b",
            r"\billegal\s+parcel\b",
            r"\bmoney\s+laundering\b",
            r"डिजिटल\s*अरेस्ट",
            r"पुलिस",
            r"पोलीस",
            r"अटक",
            r"गिरफ्तार",
            r"सीबीआई",
        ],
    ),
    IndicatorRule(
        code="FAMILY_IMPERSONATION",
        severity="medium",
        weight=18,
        title={
            "en": "Family Emergency or Relative Mention",
            "hi": "परिवार या रिश्तेदार बनकर सहायता की मांग",
            "mr": "नातेवाईक किंवा कुटुंबातील सदस्य असल्याचे भासवणे",
        },
        explanation={
            "en": "When someone claims to be a relative in sudden financial trouble, always call their saved phone number first.",
            "hi": "जब कोई अचानक मुसीबत में रिश्तेदार बनकर पैसे मांगे, तो हमेशा उनके पहले से सेव नंबर पर कॉल करें।",
            "mr": "कोणी नातेवाईक असल्याचे सांगून अचानक पैसे मागितल्यास, नेहमी त्यांच्या आधीच्या सेव्ह नंबरवर कॉल करा.",
        },
        patterns=[
            r"\bgrandpa\b",
            r"\bgrandma\b",
            r"\bdada(?:ji)?\b",
            r"\bdadi\b",
            r"\bnana\b",
            r"\bnani\b",
            r"\bajoba\b",
            r"\baaji\b",
            r"\buncle\b",
            r"\baunty\b",
            r"\bhospital\b",
            r"\baccident\b",
            r"\bstuck\b",
            r"दादाजी",
            r"नाना",
            r"आजोबा",
            r"आजी",
            r"नातवाने",
            r"बेटा",
            r"मुलगा",
        ],
    ),
    IndicatorRule(
        code="REMOTE_ACCESS",
        severity="high",
        weight=30,
        title={
            "en": "Remote Access or Unknown App Request",
            "hi": "रिमोट एक्सेस या अनजान ऐप डाउनलोड करने का अनुरोध",
            "mr": "रिमोट अ‍ॅक्सेस किंवा अनोळखी अ‍ॅप डाउनलोड करण्याची विनंती",
        },
        explanation={
            "en": "Screen-sharing apps like AnyDesk or TeamViewer let strangers view your OTPs and control your phone.",
            "hi": "AnyDesk या TeamViewer जैसे ऐप से अनजान लोग आपकी स्क्रीन और ओटीपी देख सकते हैं।",
            "mr": "AnyDesk किंवा TeamViewer सारख्या अ‍ॅप्समुळे अनोळखी व्यक्ती तुमची स्क्रीन व ओटीपी पाहू शकतात.",
        },
        patterns=[
            r"\banydesk\b",
            r"\bteamviewer\b",
            r"\bquicksupport\b",
            r"\brustdesk\b",
            r"\bscreen\s*share\b",
            r"\bremote\s*(?:access|support|control)\b",
            r"\.apk\b",
            r"\bdownload\s+(?:this|the)\s+app\b",
        ],
    ),
    IndicatorRule(
        code="UNREALISTIC_REWARD",
        severity="medium",
        weight=22,
        title={
            "en": "Lottery, Prize, or Guaranteed Profit Claim",
            "hi": "लॉटरी, इनाम या गारंटीड मुनाफे का लालच",
            "mr": "लॉटरी, बक्षीस किंवा हमखास नफ्याचे आमिष",
        },
        explanation={
            "en": "Unexpected prizes or guaranteed double returns—especially requiring a fee—are classic scam patterns.",
            "hi": "बिना खेले लॉटरी या दोगुने मुनाफे का वादा, विशेषकर फीस मांगने पर, धोखाधड़ी का संकेत है।",
            "mr": "अचानक लागलेली लॉटरी किंवा दुप्पट परताव्याचे आमिष हे फसवणुकीचे लक्षण आहे.",
        },
        patterns=[
            r"\blottery\b",
            r"\blucky\s*draw\b",
            r"\bwon\s+(?:rs|₹|inr|\d)",
            r"\bprize\s+money\b",
            r"\bguaranteed\s+(?:profit|return|returns)\b",
            r"\bdouble\s+(?:your\s+)?money\b",
            r"\bkbc\b",
            r"लॉटरी",
            r"इनाम",
            r"बक्षीस",
            r"बधाई\s*हो",
        ],
    ),
    IndicatorRule(
        code="SUSPICIOUS_LINK_MENTION",
        severity="medium",
        weight=18,
        title={
            "en": "Embedded Web Link in Message",
            "hi": "संदेश में संदिग्ध वेब लिंक",
            "mr": "संदेशात संशयास्पद वेब लिंक",
        },
        explanation={
            "en": "Verify website links carefully before tapping. Shortened or lookalike links can lead to fake pages.",
            "hi": "किसी भी लिंक पर क्लिक करने से पहले जांचें। नकली वेबसाइटें असली बैंक जैसी दिख सकती हैं।",
            "mr": "कोणत्याही लिंकवर क्लिक करण्यापूर्वी ती तपासा. बनावट वेबसाइट्स खऱ्या बँकेसारख्या दिसू शकतात.",
        },
        patterns=[
            r"https?://\S+",
            r"\b(?:bit\.ly|tinyurl\.com|cutt\.ly|rb\.gy|t\.co|is\.gd)/\S*",
        ],
    ),
]


# Lightweight baseline training dataset (synthetic Indian senior-safety examples)
_TRAINING_SAMPLES = [
    ("Grandpa, I urgently need ₹25,000. Please transfer it immediately. Don't call me.", 1),
    ("This is Cyber Crime Branch. You are under digital arrest. Transfer ₹50,000 now or face arrest.", 1),
    ("Your SBI bank KYC is expired. Click bit.ly/sbi-kyc to update PAN and OTP in 2 hours.", 1),
    ("Congratulations you won 25 lakh lottery! Pay ₹3500 processing fee to claim prize.", 1),
    ("Install AnyDesk QuickSupport app now to receive your electricity bill refund.", 1),
    ("Sir please tell me the 6 digit OTP sent to your phone for pension verification.", 1),
    ("दादाजी मुझे तुरंत ₹25000 भेज दो, कॉल मत करना मेरा फोन खराब है।", 1),
    ("आपका बैंक खाता आज बंद हो जाएगा, तुरंत ओटीपी बताएं।", 1),
    ("आजोबा मला तात्काळ ₹20,000 पाठवा, मला कॉल करू नका.", 1),
    ("तुम्ही डिजिटल अरेस्टमध्ये आहात, पोलीस चौकशीसाठी पैसे ट्रान्सफर करा.", 1),
    ("Hi Dad, I reached Pune safely. Let us talk on phone at 7 PM tonight.", 0),
    ("Good morning Maa, did you take your blood pressure medicine after breakfast?", 0),
    ("Happy Diwali! Sending warm wishes to you and family. See you on Sunday.", 0),
    ("Your electricity bill for October is available on the official MSEB portal.", 0),
    ("नमस्ते पिताजी, मैं सुरक्षित घर पहुँच गया हूँ। शाम को बात करते हैं।", 0),
    ("शुभ सकाळ बाबा, तुम्ही आज फिरायला गेला होता का? संध्याकाळी भेटू.", 0),
    ("Reminder: Doctor appointment at Sahyadri clinic tomorrow at 10:30 AM.", 0),
    ("Please bring fresh fruits when you come over for dinner this weekend.", 0),
]


class _BaselineNLPClassifier:
    def __init__(self):
        self.ready = False
        self.vectorizer = None
        self.model = None
        if _SKLEARN_AVAILABLE:
            try:
                texts = [t for t, _ in _TRAINING_SAMPLES]
                labels = [y for _, y in _TRAINING_SAMPLES]
                self.vectorizer = TfidfVectorizer(ngram_range=(1, 2), lowercase=True, max_features=1000)
                x_mat = self.vectorizer.fit_transform(texts)
                self.model = LogisticRegression(max_iter=300)
                self.model.fit(x_mat, labels)
                self.ready = True
            except Exception:
                self.ready = False

    def predict_scam_signal(self, text: str) -> float | None:
        if not self.ready or not text:
            return None
        try:
            vec = self.vectorizer.transform([text])
            proba = float(self.model.predict_proba(vec)[0][1])
            return round(proba, 3)
        except Exception:
            return None


_classifier = _BaselineNLPClassifier()


def analyze_text_indicators(text: str, language: str = "en") -> dict:
    """Run rule-based + baseline ML NLP analysis on text and return explainable indicators."""
    lang = language if language in ("en", "hi", "mr") else "en"
    detected = []
    total_weight = 0

    for rule in INDICATOR_RULES:
        matched_excerpt = None
        for pattern in rule.patterns:
            m = re.search(pattern, text, flags=re.IGNORECASE | re.UNICODE)
            if m:
                matched_excerpt = m.group(0)[:120]
                break
        if matched_excerpt:
            detected.append(
                {
                    "code": rule.code,
                    "title": rule.title[lang],
                    "severity": rule.severity,
                    "explanation": rule.explanation[lang],
                    "evidence_excerpt": matched_excerpt,
                    "weight": rule.weight,
                }
            )
            total_weight += rule.weight

    ml_signal = _classifier.predict_scam_signal(text)
    return {
        "indicators": detected,
        "rule_score": min(100, total_weight),
        "ml_signal": ml_signal,
    }
