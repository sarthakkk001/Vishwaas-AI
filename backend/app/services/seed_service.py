import json
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from app.models.community import CommunityReport, Notification
from app.models.family import TrustedContact
from app.models.learning import QuizQuestion, SafetyLesson
from app.models.user import AdminAccount, User, UserPreference
from app.security.auth import hash_password


LESSONS_DATA = [
    {
        "slug": "digital-arrest-scams",
        "category": "Digital Arrest",
        "illustration_key": "shield-alert",
        "estimated_minutes": 4,
        "sort_order": 1,
        "title_en": "Recognizing Digital Arrest Scams",
        "title_hi": "डिजिटल अरेस्ट धोखाधड़ी को पहचानना",
        "title_mr": "डिजिटल अरेस्ट फसवणूक ओळखणे",
        "summary_en": "Indian police, CBI, or courts never arrest or interrogate citizens over WhatsApp or Skype video calls.",
        "summary_hi": "भारतीय पुलिस, सीबीआई या अदालत कभी भी व्हाट्सएप या वीडियो कॉल पर किसी को गिरफ्तार नहीं करती।",
        "summary_mr": "भारतीय पोलीस, सीबीआय किंवा न्यायालय कधीही व्हॉट्सअॅप किंवा व्हिडिओ कॉलवर कोणालाही अटक करत नाही.",
        "content_en": (
            "Scammers pretend to be police, customs, narcotics, or CBI officers. They claim your Aadhaar or parcel "
            "is linked to a crime and tell you that you are under 'digital arrest'. They ask you to stay on a video call, "
            "not tell your family, and transfer money to a 'safe verification account'.\n\n"
            "Real law enforcement NEVER conducts arrests over video calls and NEVER asks you to transfer money to prove innocence."
        ),
        "content_hi": (
            "ठग खुद को पुलिस, कस्टम या सीबीआई अधिकारी बताते हैं। वे दावा करते हैं कि आपका आधार या पार्सल किसी अपराध से जुड़ा है "
            "और आपको 'डिजिटल अरेस्ट' में रखा गया है। वे परिवार को न बताने और पैसे ट्रांसफर करने का दबाव डालते हैं।\n\n"
            "असली पुलिस कभी भी वीडियो कॉल पर गिरफ्तारी नहीं करती और न ही निर्दोष साबित करने के लिए पैसे मांगती है।"
        ),
        "content_mr": (
            "फसवणूक करणारे स्वतःला पोलीस, कस्टम किंवा सीबीआय अधिकारी असल्याचे सांगतात. तुमचा आधार किंवा पार्सल गुन्ह्याशी जोडलेले आहे "
            "आणि तुम्हाला 'डिजिटल अरेस्ट' केले आहे असे सांगून घाबरवतात. ते कुटुंबाला न सांगता पैसे पाठवायला सांगतात.\n\n"
            "खरे पोलीस कधीही व्हिडिओ कॉलवर अटक करत नाहीत आणि निर्दोष सिद्ध करण्यासाठी पैसे मागत नाहीत."
        ),
        "example_en": "\"This is Mumbai Cyber Crime Branch. Your Aadhaar is linked to illegal parcels. Stay on Skype camera and transfer ₹50,000 for RBI verification or face immediate arrest.\"",
        "example_hi": "\"यह मुंबई साइबर क्राइम ब्रांच है। आपके आधार से अवैध पार्सल मिला है। वीडियो कॉल पर रहें और सत्यापन के लिए ₹50,000 भेजें, वरना गिरफ्तारी होगी।\"",
        "example_mr": "\"मी मुंबई सायबर क्राइम शाखेतून बोलत आहे. तुमच्या आधारशी बेकायदेशीर पार्सल जोडले आहे. व्हिडिओ कॉलवर राहा आणि पडताळणीसाठी ₹50,000 पाठवा.\"",
        "takeaway_en": "There is NO such thing as a 'Digital Arrest' under Indian law. Hang up, talk to family, and call 1930.",
        "takeaway_hi": "भारतीय कानून में 'डिजिटल अरेस्ट' जैसी कोई चीज़ नहीं होती। फोन काटें, परिवार से बात करें और 1930 पर कॉल करें।",
        "takeaway_mr": "भारतीय कायद्यात 'डिजिटल अरेस्ट' असा कोणताही प्रकार नाही. फोन ठेवा, कुटुंबाशी बोला आणि 1930 वर संपर्क साधा.",
        "questions": [
            {
                "question_en": "A caller in police uniform on WhatsApp video says you are under 'Digital Arrest' and must transfer ₹25,000 for verification. What should you do?",
                "question_hi": "व्हाट्सएप वीडियो पर पुलिस की वर्दी में कोई कहता है कि आप 'डिजिटल अरेस्ट' में हैं और ₹25,000 भेजें। आपको क्या करना चाहिए?",
                "question_mr": "व्हॉट्सअॅप व्हिडिओवर पोलिसांच्या गणवेशातील व्यक्ती तुम्हाला 'डिजिटल अरेस्ट' केले आहे आणि ₹25,000 पाठवा असे सांगते. तुम्ही काय कराल?",
                "options": {
                    "en": [
                        "Transfer the money quickly to avoid trouble",
                        "Stay silent and do not tell family members",
                        "Disconnect the call, never send money, and speak with a trusted family member",
                    ],
                    "hi": [
                        "मुसीबत से बचने के लिए तुरंत पैसे भेज दें",
                        "चुप रहें और परिवार के किसी सदस्य को न बताएं",
                        "कॉल काट दें, पैसे न भेजें और परिवार के किसी विश्वसनीय सदस्य से बात करें",
                    ],
                    "mr": [
                        "त्रास टाळण्यासाठी लगेच पैसे पाठवा",
                        "शांत राहा आणि कुटुंबातील कोणालाही सांगू नका",
                        "कॉल बंद करा, पैसे पाठवू नका आणि कुटुंबातील विश्वासू व्यक्तीशी बोला",
                    ],
                },
                "correct_index": 2,
                "explanation_en": "Indian police never conduct arrests or demand money over video calls. Disconnecting and checking with family stops the scam.",
                "explanation_hi": "भारतीय पुलिस कभी भी वीडियो कॉल पर गिरफ्तारी नहीं करती या पैसे नहीं मांगती। कॉल काटकर परिवार से बात करें।",
                "explanation_mr": "भारतीय पोलीस कधीही व्हिडिओ कॉलवर अटक करत नाहीत किंवा पैसे मागत नाहीत. कॉल बंद करून कुटुंबाशी बोला.",
            },
            {
                "question_en": "Why do digital arrest scammers tell you NOT to call your family?",
                "question_hi": "डिजिटल अरेस्ट करने वाले ठग आपको परिवार से बात न करने के लिए क्यों कहते हैं?",
                "question_mr": "डिजिटल अरेस्ट करणारे फसवणूकदार तुम्हाला कुटुंबाशी बोलू नका असे का सांगतात?",
                "options": {
                    "en": [
                        "To isolate you so nobody calmly points out the scam",
                        "Because it is an official court privacy rule",
                        "To save your mobile battery",
                    ],
                    "hi": [
                        "ताकि आप अकेले डर जाएं और कोई आपको सच्चाई न बता सके",
                        "क्योंकि यह अदालत का सरकारी नियम है",
                        "आपके फोन की बैटरी बचाने के लिए",
                    ],
                    "mr": [
                        "तुम्हाला एकटे पाडून घाबरवण्यासाठी जेणेकरून कोणी फसवणूक ओळखू नये",
                        "कारण हा न्यायालयाचा अधिकृत नियम आहे",
                        "तुमच्या फोनची बॅटरी वाचवण्यासाठी",
                    ],
                },
                "correct_index": 0,
                "explanation_en": "Isolation and fear prevent you from verifying calmly with people you trust.",
                "explanation_hi": "अकेलेपन और डर से आप किसी से जांच नहीं कर पाते, यही ठग चाहते हैं।",
                "explanation_mr": "एकटेपणा आणि भीतीमुळे तुम्ही कोणाशीही खात्री करून घेऊ शकत नाही.",
            },
        ],
    },
    {
        "slug": "otp-pin-fraud",
        "category": "OTP & Credentials",
        "illustration_key": "key-round",
        "estimated_minutes": 3,
        "sort_order": 2,
        "title_en": "Understanding OTP & PIN Fraud",
        "title_hi": "ओटीपी (OTP) और पिन धोखाधड़ी को समझना",
        "title_mr": "ओटीपी (OTP) आणि पिन फसवणूक समजून घेणे",
        "summary_en": "Your OTP, ATM PIN, and UPI PIN are like the keys to your house locker. Never share them with anyone.",
        "summary_hi": "आपका ओटीपी, एटीएम पिन और यूपीआई पिन आपकी तिजोरी की चाबी हैं। इन्हें किसी से साझा न करें।",
        "summary_mr": "तुमचा ओटीपी, एटीएम पिन आणि यूपीआय पिन तुमच्या तिजोरीची चावी आहे. ते कोणाशीही शेअर करू नका.",
        "content_en": (
            "An OTP (One-Time Password) or UPI PIN is only meant for you to approve a payment or login. "
            "No bank employee, electricity board official, courier agent, or government officer will ever ask for your OTP or PIN.\n\n"
            "Even if someone claims they are sending you a refund or prize money, you NEVER need to enter your UPI PIN or share an OTP to receive money."
        ),
        "content_hi": (
            "ओटीपी या यूपीआई पिन केवल आपके द्वारा भुगतान या लॉगिन की अनुमति देने के लिए होता है। "
            "कोई भी बैंक कर्मचारी, बिजली विभाग या सरकारी अधिकारी कभी आपका ओटीपी या पिन नहीं मांगता।\n\n"
            "पैसे प्राप्त करने या रिफंड पाने के लिए कभी भी यूपीआई पिन डालने या ओटीपी बताने की ज़रूरत नहीं होती।"
        ),
        "content_mr": (
            "ओटीपी किंवा यूपीआय पिन फक्त तुम्ही पैसे पाठवण्यासाठी किंवा लॉगिन करण्यासाठी असतो. "
            "कोणताही बँक कर्मचारी, वीज मंडळ किंवा सरकारी अधिकारी कधीही तुमचा ओटीपी किंवा पिन मागत नाही.\n\n"
            "पैसे मिळवण्यासाठी किंवा रिफंडसाठी कधीही यूपीआय पिन टाकण्याची किंवा ओटीपी सांगण्याची गरज नसते."
        ),
        "example_en": "\"Sir, your pension KYC failed. Please read out the 6-digit OTP we just sent to keep your account active.\"",
        "example_hi": "\"सर, आपकी पेंशन केवाईसी रुक गई है। खाता चालू रखने के लिए अभी आया 6 अंकों का ओटीपी बताएं।\"",
        "example_mr": "\"सर, तुमची पेन्शन केवायसी थांबली आहे. खाते सुरू ठेवण्यासाठी आत्ता आलेला 6 अंकी ओटीपी सांगा.\"",
        "takeaway_en": "Your bank will NEVER ask you to share your OTP or PIN over a phone call, SMS, or WhatsApp.",
        "takeaway_hi": "आपका बैंक कभी भी फोन कॉल, एसएमएस या व्हाट्सएप पर आपका ओटीपी या पिन नहीं मांगेगा।",
        "takeaway_mr": "तुमची बँक कधीही फोन कॉल, एसएमएस किंवा व्हॉट्सअॅपवर तुमचा ओटीपी किंवा पिन मागणार नाही.",
        "questions": [
            {
                "question_en": "Do you ever need to enter your UPI PIN to RECEIVE money into your bank account?",
                "question_hi": "क्या अपने बैंक खाते में पैसे प्राप्त करने के लिए कभी यूपीआई पिन डालना पड़ता है?",
                "question_mr": "तुमच्या बँक खात्यात पैसे मिळवण्यासाठी कधी यूपीआय पिन टाकावा लागतो का?",
                "options": {
                    "en": [
                        "Yes, always",
                        "No, PIN is only required when sending money out",
                        "Only for amounts above ₹5,000",
                    ],
                    "hi": [
                        "हाँ, हमेशा",
                        "नहीं, पिन केवल पैसे भेजते समय ही डालना होता है",
                        "केवल ₹5,000 से अधिक राशि के लिए",
                    ],
                    "mr": [
                        "हो, नेहमी",
                        "नाही, पिन फक्त पैसे पाठवतानाच लागतो",
                        "फक्त ₹5,000 पेक्षा जास्त रकमेसाठी",
                    ],
                },
                "correct_index": 1,
                "explanation_en": "You only enter a UPI PIN to send money or check your balance—never to receive money.",
                "explanation_hi": "यूपीआई पिन केवल पैसे भेजने या बैलेंस देखने के लिए होता है, पैसे पाने के लिए नहीं।",
                "explanation_mr": "यूपीआय पिन फक्त पैसे पाठवण्यासाठी किंवा बॅलन्स तपासण्यासाठी असतो, पैसे मिळवण्यासाठी नाही.",
            }
        ],
    },
    {
        "slug": "fake-bank-kyc",
        "category": "Fake Bank Messages",
        "illustration_key": "landmark",
        "estimated_minutes": 3,
        "sort_order": 3,
        "title_en": "Identifying Fake Bank & KYC Messages",
        "title_hi": "नकली बैंक और केवाईसी संदेशों को पहचानना",
        "title_mr": "बनावट बँक आणि केवायसी संदेश ओळखणे",
        "summary_en": "Scammers send urgent SMS/WhatsApp threats that your account or SIM will be blocked today unless you click a link.",
        "summary_hi": "ठग नकली एसएमएस भेजते हैं कि अगर आपने तुरंत लिंक पर क्लिक नहीं किया तो आपका बैंक खाता आज बंद हो जाएगा।",
        "summary_mr": "फसवणूक करणारे बनावट संदेश पाठवून सांगतात की लिंकवर क्लिक न केल्यास तुमचे बँक खाते आजच बंद होईल.",
        "content_en": (
            "Fake bank messages often use fear and tight deadlines like 'Account blocked in 2 hours' or 'Update PAN KYC immediately'. "
            "They include personal mobile numbers or unofficial website links instead of official bank branches.\n\n"
            "Always visit your bank branch in person or call the official number printed on the back of your debit card or passbook."
        ),
        "content_hi": (
            "नकली बैंक संदेशों में '2 घंटे में खाता बंद हो जाएगा' या 'तुरंत पैन केवाईसी करें' जैसा डर दिखाया जाता है। "
            "इनमें निजी मोबाइल नंबर या अजीब वेबसाइट लिंक दिए जाते हैं।\n\n"
            "हमेशा अपनी बैंक शाखा में जाएं या पासबुक/डेबिट कार्ड के पीछे लिखे आधिकारिक नंबर पर ही कॉल करें।"
        ),
        "content_mr": (
            "बनावट बँक संदेशांमध्ये '2 तासांत खाते बंद होईल' अशी भीती घातली जाते. "
            "त्यामध्ये वैयक्तिक मोबाईल नंबर किंवा संशयास्पद वेब लिंक असतात.\n\n"
            "नेहमी स्वतः बँक शाखेत जा किंवा तुमच्या पासबुक/डेबिट कार्डच्या मागील अधिकृत क्रमांकावरच कॉल करा."
        ),
        "example_en": "\"Dear Customer, your SBI YONO account will be suspended tonight. Click http://sbi-kyc-update.xyz immediately.\"",
        "example_hi": "\"प्रिय ग्राहक, आपका बैंक खाता आज रात बंद हो जाएगा। तुरंत इस लिंक पर केवाईसी अपडेट करें।\"",
        "example_mr": "\"प्रिय ग्राहक, तुमचे बँक खाते आज रात्री बंद होईल. लगेच दिलेल्या लिंकवर केवायसी अपडेट करा.\"",
        "takeaway_en": "Never click KYC links in SMS or WhatsApp. Visit your bank branch or use your bank's official app directly.",
        "takeaway_hi": "एसएमएस या व्हाट्सएप में आए केवाईसी लिंक पर कभी क्लिक न करें। सीधे अपनी बैंक शाखा या आधिकारिक ऐप का उपयोग करें।",
        "takeaway_mr": "एसएमएस किंवा व्हॉट्सअॅपमधील केवायसी लिंकवर कधीही क्लिक करू नका. थेट बँक शाखेत जा किंवा अधिकृत अ‍ॅप वापरा.",
        "questions": [
            {
                "question_en": "You get an SMS saying your bank account will be blocked in 2 hours with a link to update PAN. What is safest?",
                "question_hi": "आपको एसएमएस मिलता है कि 2 घंटे में खाता बंद होगा और पैन अपडेट करने का लिंक है। सबसे सुरक्षित क्या है?",
                "question_mr": "तुम्हाला 2 तासांत खाते बंद होईल असा एसएमएस व पॅन अपडेटची लिंक येते. सर्वात सुरक्षित काय आहे?",
                "options": {
                    "en": [
                        "Click the link and fill in your debit card details",
                        "Ignore the link and call the official number printed on your passbook or visit the branch",
                        "Reply with your PAN number",
                    ],
                    "hi": [
                        "लिंक पर क्लिक करें और डेबिट कार्ड की जानकारी भरें",
                        "लिंक को अनदेखा करें और पासबुक पर लिखे नंबर पर कॉल करें या शाखा जाएं",
                        "अपना पैन नंबर रिप्लाई में भेज दें",
                    ],
                    "mr": [
                        "लिंकवर क्लिक करून डेबिट कार्ड माहिती भरा",
                        "लिंककडे दुर्लक्ष करा आणि पासबुकवरील अधिकृत क्रमांकावर कॉल करा किंवा शाखेत जा",
                        "तुमचा पॅन क्रमांक रिप्लायमध्ये पाठवा",
                    ],
                },
                "correct_index": 1,
                "explanation_en": "Banks never ask for sensitive card or PIN details via random links.",
                "explanation_hi": "बैंक कभी भी अनजान लिंक के ज़रिए कार्ड या पिन की जानकारी नहीं मांगते।",
                "explanation_mr": "बँका कधीही अनोळखी लिंकद्वारे कार्ड किंवा पिन माहिती मागत नाहीत.",
            }
        ],
    },
    {
        "slug": "safe-upi-qr",
        "category": "Safe UPI & QR",
        "illustration_key": "qr-code",
        "estimated_minutes": 3,
        "sort_order": 4,
        "title_en": "Safe UPI Transactions & QR Codes",
        "title_hi": "सुरक्षित यूपीआई (UPI) और क्यूआर कोड लेनदेन",
        "title_mr": "सुरक्षित यूपीआय (UPI) आणि क्यूआर कोड व्यवहार",
        "summary_en": "Scanning a QR code or accepting a collect request is for PAYING money, not receiving money. Always verify screenshots inside your bank app.",
        "summary_hi": "क्यूआर कोड स्कैन करना पैसे देने के लिए होता है, पैसे पाने के लिए नहीं। भुगतान की पुष्टि हमेशा अपने बैंक ऐप में करें।",
        "summary_mr": "क्यूआर कोड स्कॅन करणे पैसे देण्यासाठी असते, पैसे मिळवण्यासाठी नाही. पेमेंटची खात्री नेहमी तुमच्या बँक अ‍ॅपमध्ये करा.",
        "content_en": (
            "Scammers often send QR codes claiming you will receive a cashback, pension bonus, or payment for an item you are selling. "
            "Once you scan and enter your PIN, money is deducted from your account.\n\n"
            "Also remember: fake payment screenshots can be created in seconds. Always open your own bank or UPI app to verify whether money actually arrived."
        ),
        "content_hi": (
            "ठग कैशबैक या सामान खरीदने के नाम पर क्यूआर कोड भेजते हैं और कहते हैं कि स्कैन करने पर आपको पैसे मिलेंगे। "
            "स्कैन करके पिन डालते ही आपके खाते से पैसे कट जाते हैं।\n\n"
            "नकली पेमेंट स्क्रीनशॉट भी आसानी से बनाए जा सकते हैं। हमेशा अपने खुद के बैंक या यूपीआई ऐप में बैलेंस जांचें।"
        ),
        "content_mr": (
            "फसवणूक करणारे कॅशबॅक किंवा वस्तू खरेदीच्या नावाखाली क्यूआर कोड पाठवतात आणि स्कॅन केल्यावर पैसे मिळतील असे सांगतात. "
            "पिन टाकताच तुमच्या खात्यातून पैसे कापले जातात.\n\n"
            "बनावट पेमेंट स्क्रीनशॉट सहज तयार करता येतात. पैसे आले की नाही हे नेहमी स्वतःच्या बँक अ‍ॅपमध्ये तपासा."
        ),
        "example_en": "\"Uncle, I sent ₹15,000 by mistake. Here is a WhatsApp screenshot. Please send it back quickly.\"",
        "example_hi": "\"अंकल, मैंने गलती से ₹15,000 भेज दिए हैं। यह स्क्रीनशॉट देखें, कृपया तुरंत वापस भेज दें।\"",
        "example_mr": "\"काका, माझ्याकडून चुकून ₹15,000 आले आहेत. हा स्क्रीनशॉट पहा, कृपया लगेच परत पाठवा.\"",
        "takeaway_en": "A screenshot is NOT proof of payment. Check your official bank/UPI app history before trusting any payment.",
        "takeaway_hi": "पेमेंट का स्क्रीनशॉट सबूत नहीं है। किसी भी भुगतान पर भरोसा करने से पहले अपना आधिकारिक बैंक ऐप जांचें।",
        "takeaway_mr": "पेमेंटचा स्क्रीनशॉट हा पुरावा नाही. कोणत्याही व्यवहारावर विश्वास ठेवण्यापूर्वी तुमचे अधिकृत बँक अ‍ॅप तपासा.",
        "questions": [
            {
                "question_en": "Someone sends you a screenshot showing they transferred ₹10,000 to you by mistake and asks for an immediate refund. What should you check first?",
                "question_hi": "कोई आपको ₹10,000 भेजने का स्क्रीनशॉट दिखाकर तुरंत पैसे वापस मांगता है। पहले क्या जांचें?",
                "question_mr": "कोणीतरी ₹10,000 पाठवल्याचा स्क्रीनशॉट दाखवून लगेच पैसे परत मागते. आधी काय तपासाल?",
                "options": {
                    "en": [
                        "Send ₹10,000 right away based on the screenshot",
                        "Open your own official bank/UPI app and verify your actual balance and statement",
                        "Scan the QR code they send you",
                    ],
                    "hi": [
                        "स्क्रीनशॉट देखकर तुरंत ₹10,000 भेज दें",
                        "अपना आधिकारिक बैंक या यूपीआई ऐप खोलकर वास्तविक बैलेंस और स्टेटमेंट जांचें",
                        "उनके भेजे क्यूआर कोड को स्कैन करें",
                    ],
                    "mr": [
                        "स्क्रीनशॉट पाहून लगेच ₹10,000 परत पाठवा",
                        "स्वतःचे अधिकृत बँक किंवा यूपीआय अ‍ॅप उघडून प्रत्यक्ष बॅलन्स व स्टेटमेंट तपासा",
                        "त्यांनी पाठवलेला क्यूआर कोड स्कॅन करा",
                    ],
                },
                "correct_index": 1,
                "explanation_en": "Fake screenshots are common. Only your own official bank app confirms whether money was credited.",
                "explanation_hi": "नकली स्क्रीनशॉट आम हैं। केवल आपका अपना आधिकारिक बैंक ऐप ही असली लेनदेन की पुष्टि करता है।",
                "explanation_mr": "बनावट स्क्रीनशॉट तयार करणे सोपे आहे. फक्त तुमचे अधिकृत बँक अ‍ॅपच खरे व्यवहार दाखवते.",
            }
        ],
    },
    {
        "slug": "family-impersonation",
        "category": "Family Impersonation",
        "illustration_key": "users",
        "estimated_minutes": 3,
        "sort_order": 5,
        "title_en": "Recognizing Family Impersonation Scams",
        "title_hi": "परिवार के नाम पर होने वाले धोखे को पहचानना",
        "title_mr": "कुटुंबातील व्यक्तीच्या नावाखाली होणारी फसवणूक ओळखणे",
        "summary_en": "Scammers pose as grandchildren, children, or relatives in urgent trouble and tell you not to call them.",
        "summary_hi": "ठग पोते-पोती या रिश्तेदार बनकर मुसीबत का बहाना बनाते हैं और कहते हैं कि कॉल मत करना, तुरंत पैसे भेजो।",
        "summary_mr": "फसवणूक करणारे नातू, मुलगा किंवा नातेवाईक असल्याचे भासवतात आणि फोन न करता तात्काळ पैसे पाठवायला सांगतात.",
        "content_en": (
            "With AI voice tools and unknown phone numbers, fraudsters may pretend to be a loved one in an accident, hospital, "
            "or stuck without money. They create panic and say 'My phone speaker is broken, don't call—just transfer ₹25,000'.\n\n"
            "Always pause and call your relative on their previously saved number, or verify with another family member using Vishwaas AI's Family Trust Circle."
        ),
        "content_hi": (
            "अनजान नंबर या एआई आवाज़ का उपयोग करके ठग आपके प्रियजन के दुर्घटना या अस्पताल में होने का नाटक करते हैं। "
            "वे कहते हैं 'मेरा फोन खराब है, कॉल मत करो—बस तुरंत ₹25,000 भेज दो'।\n\n"
            "हमेशा रुकें और अपने रिश्तेदार के पहले से सेव नंबर पर कॉल करें या विश्वास एआई के फैमिली ट्रस्ट सर्कल से पुष्टि करें।"
        ),
        "content_mr": (
            "अनोळखी नंबर किंवा एआय आवाजाचा वापर करून ठग तुमच्या नातेवाईकाला अपघात झाल्याचे किंवा अडचणीत असल्याचे सांगतात. "
            "ते म्हणतात 'माझा फोन खराब आहे, कॉल करू नका—लगेच ₹25,000 पाठवा'.\n\n"
            "नेहमी थांबा, तुमच्या आधीच्या सेव्ह केलेल्या नंबरवर कॉल करा किंवा विश्वास एआयच्या फॅमिली ट्रस्ट सर्कलमधून खात्री करा."
        ),
        "example_en": "\"Grandpa, I urgently need ₹25,000. Please transfer it immediately. Don't call me.\"",
        "example_hi": "\"दादाजी, मुझे तुरंत ₹25,000 की ज़रूरत है। कृपया अभी ट्रांसफर कर दें। मुझे कॉल मत करना।\"",
        "example_mr": "\"आजोबा, मला तात्काळ ₹25,000 ची गरज आहे. कृपया लगेच पाठवा. मला कॉल करू नका.\"",
        "takeaway_en": "If someone claims to be family and tells you NOT to call, that is a major red flag. Always call the saved number or ask another relative.",
        "takeaway_hi": "अगर कोई परिवार का सदस्य बनकर कॉल करने से मना करे, तो यह बड़ा खतरा है। हमेशा सेव किए गए नंबर पर कॉल करें।",
        "takeaway_mr": "जर कोणी नातेवाईक असल्याचे सांगून कॉल करू नका म्हणत असेल, तर हा मोठा धोका आहे. नेहमी सेव्ह केलेल्या नंबरवर कॉल करा.",
        "questions": [
            {
                "question_en": "You receive a message from an unknown number: 'Grandpa, I urgently need ₹25,000. Don't call me.' What is the best first step?",
                "question_hi": "अनजान नंबर से संदेश आता है: 'दादाजी, मुझे तुरंत ₹25,000 चाहिए। कॉल मत करना।' पहला सही कदम क्या है?",
                "question_mr": "अनोळखी नंबरवरून संदेश येतो: 'आजोबा, मला लगेच ₹25,000 हवेत. कॉल करू नका.' पहिले योग्य पाऊल कोणते?",
                "options": {
                    "en": [
                        "Send half the money right away",
                        "Call your grandchild on their previously saved number and verify with another trusted family member",
                        "Reply asking for their bank details",
                    ],
                    "hi": [
                        "तुरंत आधे पैसे भेज दें",
                        "अपने पोते/पोती के पहले से सेव नंबर पर कॉल करें और परिवार के किसी अन्य सदस्य से पुष्टि करें",
                        "बैंक विवरण पूछकर रिप्लाई करें",
                    ],
                    "mr": [
                        "लगेच निम्मे पैसे पाठवा",
                        "तुमच्या नातवाच्या आधी सेव्ह केलेल्या नंबरवर कॉल करा आणि इतर कुटुंबीयांशी खात्री करा",
                        "बँक तपशील विचारून उत्तर द्या",
                    ],
                },
                "correct_index": 1,
                "explanation_en": "Calling the previously saved number and checking with another family member exposes impersonation immediately.",
                "explanation_hi": "पहले से सेव नंबर पर कॉल करने और परिवार से पूछने से नकली व्यक्ति की तुरंत पहचान हो जाती है।",
                "explanation_mr": "आधीच्या सेव्ह केलेल्या नंबरवर कॉल केल्यास आणि कुटुंबीयांशी बोलल्यास तोतयागिरी लगेच उघड होते.",
            }
        ],
    },
    {
        "slug": "suspicious-links",
        "category": "Suspicious Links",
        "illustration_key": "link-2",
        "estimated_minutes": 3,
        "sort_order": 6,
        "title_en": "Avoiding Suspicious Links & Remote Apps",
        "title_hi": "संदिग्ध लिंक और रिमोट-एक्सेस ऐप से बचाव",
        "title_mr": "संशयास्पद लिंक आणि रिमोट-अॅक्सेस अ‍ॅप्सपासून संरक्षण",
        "summary_en": "Shortened links and 'support' apps like AnyDesk or TeamViewer can hand over full control of your phone to strangers.",
        "summary_hi": "अनजान शॉर्ट लिंक या AnyDesk / TeamViewer जैसे ऐप इंस्टॉल करने से आपके फोन का पूरा नियंत्रण ठगों के पास जा सकता है।",
        "summary_mr": "अनोळखी लिंक किंवा AnyDesk / TeamViewer सारखी अ‍ॅप्स टाकल्यास तुमच्या फोनचा ताबा अनोळखी व्यक्तीकडे जाऊ शकतो.",
        "content_en": (
            "Lookalike websites mimic real banks or government sites (for example, using extra words or .xyz instead of .gov.in or .co.in). "
            "Shortened links like bit.ly hide the true destination.\n\n"
            "Also, NEVER install screen-sharing or remote-control apps (AnyDesk, TeamViewer, QuickSupport, RustDesk) or APK files sent on WhatsApp when a stranger asks you to."
        ),
        "content_hi": (
            "नकली वेबसाइटें असली बैंक या सरकारी साइट जैसी दिखती हैं (जैसे .gov.in की जगह .xyz)। शॉर्ट लिंक असली पता छिपाते हैं।\n\n"
            "किसी अनजान व्यक्ति के कहने पर कभी भी स्क्रीन-शेयरिंग ऐप (AnyDesk, TeamViewer, QuickSupport) या व्हाट्सएप पर भेजी गई APK फाइल इंस्टॉल न करें।"
        ),
        "content_mr": (
            "बनावट वेबसाइट्स खऱ्या बँक किंवा सरकारी साइटसारख्या दिसतात (उदा. .gov.in ऐवजी .xyz). शॉर्ट लिंक खरा पत्ता लपवतात.\n\n"
            "कोणाच्याही सांगण्यावरून स्क्रीन-शेअरिंग अ‍ॅप्स (AnyDesk, TeamViewer, QuickSupport) किंवा व्हॉट्सअॅपवरील APK फाइल कधीही इन्स्टॉल करू नका."
        ),
        "example_en": "\"Install QuickSupport APK from this link so our customer care executive can process your ₹4,999 electricity refund.\"",
        "example_hi": "\"बिजली बिल रिफंड पाने के लिए इस लिंक से QuickSupport ऐप डाउनलोड करें।\"",
        "example_mr": "\"वीज बिल रिफंड मिळवण्यासाठी या लिंकवरून QuickSupport अ‍ॅप डाउनलोड करा.\"",
        "takeaway_en": "Check every unknown link in Vishwaas TrustCheck first, and never install remote-access apps for strangers.",
        "takeaway_hi": "किसी भी अनजान लिंक को पहले विश्वास ट्रस्टचेक में जांचें और रिमोट-एक्सेस ऐप कभी इंस्टॉल न करें।",
        "takeaway_mr": "कोणतीही अनोळखी लिंक आधी विश्वास ट्रस्टचेकमध्ये तपासा आणि रिमोट अ‍ॅप्स कधीही इन्स्टॉल करू नका.",
        "questions": [
            {
                "question_en": "A customer care caller asks you to install a remote screen-sharing app so they can 'help' fix your bank refund. What should you do?",
                "question_hi": "कस्टमर केयर के नाम पर कोई आपसे रिमोट स्क्रीन-शेयरिंग ऐप इंस्टॉल करने को कहता है। आप क्या करेंगे?",
                "question_mr": "कस्टमर केअरच्या नावाखाली कोणी तुम्हाला स्क्रीन-शेअरिंग अ‍ॅप इन्स्टॉल करायला सांगते. तुम्ही काय कराल?",
                "options": {
                    "en": [
                        "Install it and read out the code shown on screen",
                        "Refuse immediately and hang up—legitimate banks never ask for remote phone access",
                        "Install it only for 5 minutes",
                    ],
                    "hi": [
                        "ऐप इंस्टॉल करके स्क्रीन का कोड बता दें",
                        "तुरंत मना करें और कॉल काट दें—असली बैंक कभी फोन का रिमोट एक्सेस नहीं मांगते",
                        "केवल 5 मिनट के लिए इंस्टॉल करें",
                    ],
                    "mr": [
                        "अ‍ॅप इन्स्टॉल करून स्क्रीनवरील कोड सांगा",
                        "लगेच नकार द्या आणि फोन ठेवा—खऱ्या बँका कधीही फोनचा रिमोट ताबा मागत नाहीत",
                        "फक्त 5 मिनिटांसाठी इन्स्टॉल करा",
                    ],
                },
                "correct_index": 1,
                "explanation_en": "Remote access apps let scammers see your screen, read OTPs, and operate your banking apps.",
                "explanation_hi": "रिमोट एक्सेस ऐप से ठग आपकी स्क्रीन और ओटीपी देख सकते हैं और आपका बैंक ऐप चला सकते हैं।",
                "explanation_mr": "रिमोट अ‍ॅक्सेस अ‍ॅपमुळे फसवणूकदार तुमची स्क्रीन, ओटीपी पाहू शकतात आणि बँक अ‍ॅप वापरू शकतात.",
            }
        ],
    },
    {
        "slug": "fake-investments",
        "category": "Investment & Lottery",
        "illustration_key": "trending-up",
        "estimated_minutes": 3,
        "sort_order": 7,
        "title_en": "Understanding Fake Investment & Lottery Schemes",
        "title_hi": "नकली निवेश और लॉटरी योजनाओं से बचाव",
        "title_mr": "बनावट गुंतवणूक आणि लॉटरी योजना ओळखणे",
        "summary_en": "Promises of 'guaranteed double returns' or winning a lottery you never entered are classic warning signs of fraud.",
        "summary_hi": "'पैसे दोगुने करने की गारंटी' या बिना खेले लॉटरी जीतने के संदेश हमेशा धोखाधड़ी के संकेत होते हैं।",
        "summary_mr": "'पैसे दुप्पट करण्याची हमी' किंवा न खेळलेल्या लॉटरीचे संदेश हे फसवणुकीचे स्पष्ट संकेत असतात.",
        "content_en": (
            "Fraudulent WhatsApp and Telegram groups invite senior citizens with screenshots of huge daily stock or crypto profits. "
            "At first they may show fake gains on a bogus app, then demand 'taxes' or 'registration fees' when you try to withdraw.\n\n"
            "Remember: no legitimate bank or SEBI-registered advisor guarantees risk-free double returns, and real lotteries never ask for a processing fee."
        ),
        "content_hi": (
            "नकली व्हाट्सएप या टेलीग्राम ग्रुप रोज़ भारी मुनाफे का लालच देते हैं। जब आप पैसे निकालने की कोशिश करते हैं, "
            "तो वे टैक्स या प्रोसेसिंग फीस मांगते हैं।\n\n"
            "याद रखें: कोई भी वैध बैंक या SEBI-पंजीकृत सलाहकार बिना जोखिम के दोगुने रिटर्न की गारंटी नहीं देता।"
        ),
        "content_mr": (
            "बनावट व्हॉट्सअॅप किंवा टेलिग्राम ग्रुप मोठ्या नफ्याचे आमिष दाखवतात. पैसे काढताना ते कर किंवा प्रोसेसिंग फी मागतात.\n\n"
            "लक्षात ठेवा: कोणतीही अधिकृत बँक किंवा SEBI-नोंदणीकृत सल्लागार जोखमीशिवाय दुप्पट परताव्याची हमी देत नाही."
        ),
        "example_en": "\"Congratulations! You won ₹25 Lakh in KBC Lucky Draw. Pay ₹4,500 GST fee first to claim your prize.\"",
        "example_hi": "\"बधाई हो! आपने ₹25 लाख की लॉटरी जीती है। इनाम पाने के लिए पहले ₹4,500 जीएसटी शुल्क जमा करें।\"",
        "example_mr": "\"अभिनंदन! तुम्ही ₹25 लाखांची लॉटरी जिंकली आहे. बक्षीस मिळवण्यासाठी आधी ₹4,500 शुल्क भरा.\"",
        "takeaway_en": "If an offer sounds too good to be true or asks for fees to claim a prize, pause and verify with family first.",
        "takeaway_hi": "अगर कोई ऑफर सच होने के लिए बहुत अच्छा लगे या इनाम के बदले पैसे मांगे, तो रुकें और परिवार से सलाह लें।",
        "takeaway_mr": "जर एखादी ऑफर अविश्वसनीय वाटली किंवा बक्षिसासाठी पैसे मागितले, तर थांबा आणि कुटुंबाशी सल्लामसलत करा.",
        "questions": [
            {
                "question_en": "A message says you won a ₹10 Lakh prize and must pay ₹2,500 processing fee first. What is this?",
                "question_hi": "एक संदेश कहता है कि आपने ₹10 लाख का इनाम जीता है और पहले ₹2,500 फीस देनी होगी। यह क्या है?",
                "question_mr": "तुम्ही ₹10 लाखांचे बक्षीस जिंकले आहे आणि आधी ₹2,500 फी भरावी लागेल असा संदेश येतो. हे काय आहे?",
                "options": {
                    "en": [
                        "A standard government tax rule",
                        "An advance-fee lottery scam—do not pay anything",
                        "A genuine bank reward",
                    ],
                    "hi": [
                        "एक सामान्य सरकारी कर नियम",
                        "यह एक लॉटरी धोखाधड़ी है—कोई पैसा न दें",
                        "एक असली बैंक इनाम",
                    ],
                    "mr": [
                        "एक सामान्य सरकारी कर नियम",
                        "ही लॉटरी फसवणूक आहे—कोणतेही पैसे देऊ नका",
                        "एक खरे बँक बक्षीस",
                    ],
                },
                "correct_index": 1,
                "explanation_en": "Real prizes never ask winners to pay upfront fees or GST before receiving funds.",
                "explanation_hi": "असली इनाम देने से पहले कभी भी विजेता से एडवांस फीस नहीं मांगी जाती।",
                "explanation_mr": "खरे बक्षीस देण्यापूर्वी कधीही विजेत्याकडून आगाऊ फी मागितली जात नाही.",
            }
        ],
    },
    {
        "slug": "ai-voice-cloning",
        "category": "Voice & Deepfake Safety",
        "illustration_key": "mic",
        "estimated_minutes": 4,
        "sort_order": 8,
        "title_en": "AI Voice Cloning & Deepfake Call Scams",
        "title_hi": "एआई वॉइस क्लोनिंग और नकली आवाज़ वाले कॉल",
        "title_mr": "एआय व्हॉइस क्लोनिंग आणि बनावट आवाजाचे कॉल",
        "summary_en": "Modern AI tools can imitate a loved one's voice from a short video clip. Always hang up and call back on your saved number.",
        "summary_hi": "आधुनिक एआई किसी छोटे वीडियो से आपके प्रियजन की आवाज़ की नकल कर सकता है। हमेशा कॉल काटकर सेव नंबर पर वापस कॉल करें।",
        "summary_mr": "आधुनिक एआय छोट्या व्हिडिओवरून तुमच्या नातेवाईकाच्या आवाजाची नक्कल करू शकते. नेहमी फोन ठेवून सेव्ह केलेल्या नंबरवर परत कॉल करा.",
        "content_en": (
            "Scammers can record a few seconds of someone's voice from social media reels and generate a panicked audio call "
            "sounding just like your son, daughter, or grandchild asking for urgent hospital or bail money.\n\n"
            "Agree on a simple family 'safe question' with your children, and ALWAYS disconnect and call back on the number saved in your phonebook."
        ),
        "content_hi": (
            "ठग सोशल मीडिया वीडियो से कुछ सेकंड की आवाज़ लेकर आपके बेटे, बेटी या पोते जैसी घबराई हुई आवाज़ बना सकते हैं "
            "और अस्पताल या ज़मानत के लिए तुरंत पैसे मांग सकते हैं।\n\n"
            "अपने परिवार के साथ एक सरल 'सुरक्षा प्रश्न' तय करें और हमेशा कॉल काटकर फोनबुक में सेव नंबर पर वापस कॉल करें।"
        ),
        "content_mr": (
            "फसवणूक करणारे सोशल मीडियावरील व्हिडिओतून काही सेकंदांचा आवाज घेऊन तुमच्या मुलासारखा किंवा नातवासारखा आवाज तयार करू शकतात "
            "आणि हॉस्पिटल किंवा तातडीच्या मदतीसाठी पैसे मागू शकतात.\n\n"
            "कुटुंबासोबत एक साधा 'सुरक्षा प्रश्न' ठरवून ठेवा आणि नेहमी फोन ठेवून तुमच्या फोनबुकमधील नंबरवर परत कॉल करा."
        ),
        "example_en": "\"Maa, I had a car crash near the highway—my voice sounds strange because I'm hurt. Please send ₹30,000 to this driver's UPI right now!\"",
        "example_hi": "\"माँ, हाईवे पर मेरा एक्सीडेंट हो गया है—चोट की वजह से आवाज़ बदली है। तुरंत इस ड्राइवर के यूपीआई पर ₹30,000 भेज दो!\"",
        "example_mr": "\"आई, हायवेवर माझा अपघात झाला आहे—लागल्यामुळे आवाज बदलला आहे. कृपया या ड्रायव्हरच्या यूपीआयवर लगेच ₹30,000 पाठव!\"",
        "takeaway_en": "Even if a caller's voice sounds familiar, pause, hang up, and call their previously saved contact number directly.",
        "takeaway_hi": "आवाज़ जानी-पहचानी लगे तब भी रुकें, कॉल काटें और पहले से सेव नंबर पर सीधे कॉल करके पुष्टि करें।",
        "takeaway_mr": "आवाज ओळखीचा वाटला तरी थांबा, कॉल बंद करा आणि आधी सेव्ह केलेल्या नंबरवर थेट कॉल करून खात्री करा.",
        "questions": [
            {
                "question_en": "A voice sounding like your child calls from an unknown number crying and asking for ₹30,000 immediately. What is the safest action?",
                "question_hi": "अनजान नंबर से आपके बच्चे जैसी आवाज़ में रोते हुए तुरंत ₹30,000 मांगे जाते हैं। सबसे सुरक्षित कदम क्या है?",
                "question_mr": "अनोळखी नंबरवरून तुमच्या मुलासारख्या आवाजात रडत तात्काळ ₹30,000 मागितले जातात. सर्वात सुरक्षित कृती कोणती?",
                "options": {
                    "en": [
                        "Send money right away before asking questions",
                        "Hang up and call your child back on their regular saved number",
                        "Share your debit card number over the call",
                    ],
                    "hi": [
                        "बिना पूछे तुरंत पैसे भेज दें",
                        "कॉल काटें और अपने बच्चे के पहले से सेव सामान्य नंबर पर कॉल करें",
                        "कॉल पर अपना डेबिट कार्ड नंबर बता दें",
                    ],
                    "mr": [
                        "काहीही न विचारता लगेच पैसे पाठवा",
                        "कॉल बंद करा आणि मुलाच्या नेहमीच्या सेव्ह केलेल्या नंबरवर परत कॉल करा",
                        "कॉलवर तुमचा डेबिट कार्ड नंबर सांगा",
                    ],
                },
                "correct_index": 1,
                "explanation_en": "Calling back on the saved contact number instantly exposes voice-cloning or unknown-number impersonation.",
                "explanation_hi": "पहले से सेव नंबर पर वापस कॉल करने से नकली आवाज़ की धोखाधड़ी तुरंत पकड़ी जाती है।",
                "explanation_mr": "आधी सेव्ह केलेल्या नंबरवर परत कॉल केल्यास बनावट आवाजाची फसवणूक लगेच उघड होते.",
            }
        ],
    },
    {
        "slug": "pension-aadhaar-scams",
        "category": "Pension & Aadhaar",
        "illustration_key": "file-badge",
        "estimated_minutes": 4,
        "sort_order": 9,
        "title_en": "Pension, EPFO & Aadhaar Update Scams",
        "title_hi": "पेंशन, पीएफ (EPFO) और आधार अपडेट धोखाधड़ी",
        "title_mr": "पेन्शन, पीएफ (EPFO) आणि आधार अपडेट फसवणूक",
        "summary_en": "Government pension and Aadhaar portals never ask you to pay a 'verification fee' or share OTPs on phone calls.",
        "summary_hi": "सरकारी पेंशन या आधार विभाग कभी भी फोन पर 'सत्यापन शुल्क' या ओटीपी नहीं मांगते।",
        "summary_mr": "सरकारी पेन्शन किंवा आधार विभाग कधीही फोनवर 'पडताळणी शुल्क' किंवा ओटीपी मागत नाहीत.",
        "content_en": (
            "Senior citizens frequently receive calls claiming their monthly pension, Jeevan Pramaan life certificate, "
            "or Aadhaar biometric status will stop unless they share an OTP or pay a small 'processing fee'.\n\n"
            "Official pension updates happen only through your bank branch, post office, or official .gov.in portals."
        ),
        "content_hi": (
            "वरिष्ठ नागरिकों को अक्सर फोन आते हैं कि जीवन प्रमाण पत्र या आधार बायोमेट्रिक के कारण पेंशन रुक जाएगी "
            "और तुरंत ओटीपी बताएं या शुल्क जमा करें।\n\n"
            "पेंशन से जुड़ा कोई भी काम केवल अपनी बैंक शाखा, डाकघर या आधिकारिक .gov.in पोर्टल से ही कराएं।"
        ),
        "content_mr": (
            "ज्येष्ठ नागरिकांना अनेकदा फोन येतो की जीवन प्रमाणपत्र किंवा आधार बायोमेट्रिकमुळे पेन्शन बंद होईल, "
            "त्यामुळे तात्काळ ओटीपी सांगा किंवा शुल्क भरा.\n\n"
            "पेन्शन किंवा आधार संबंधी कामे फक्त बँक शाखा, पोस्ट ऑफिस किंवा अधिकृत .gov.in वेबसाइटवरूनच करा."
        ),
        "example_en": "\"Sir, your pension PPO is blocked due to expired Aadhaar KYC. Tell me the OTP so I can reactivate your monthly pension.\"",
        "example_hi": "\"सर, आधार केवाईसी न होने से आपकी पेंशन रोक दी गई है। अभी आया ओटीपी बताएं ताकि पेंशन चालू हो सके।\"",
        "example_mr": "\"सर, आधार केवायसीमुळे तुमची पेन्शन थांबवली आहे. पेन्शन पुन्हा सुरू करण्यासाठी आत्ता आलेला ओटीपी सांगा.\"",
        "takeaway_en": "For pension or Aadhaar issues, visit your bank branch or official .gov.in portal—never share OTPs with callers.",
        "takeaway_hi": "पेंशन या आधार समस्या के लिए सीधे बैंक शाखा या .gov.in पोर्टल पर जाएं—कॉल करने वाले को ओटीपी कभी न दें।",
        "takeaway_mr": "पेन्शन किंवा आधारसाठी थेट बँक शाखेत जा किंवा .gov.in पोर्टल वापरा—कॉल करणाऱ्याला ओटीपी देऊ नका.",
        "questions": [
            {
                "question_en": "A caller claims to be from the Pension Office and asks for an OTP to submit your Life Certificate (Jeevan Pramaan). What should you do?",
                "question_hi": "कोई खुद को पेंशन कार्यालय से बताकर जीवन प्रमाण पत्र के लिए ओटीपी मांगता है। आपको क्या करना चाहिए?",
                "question_mr": "कोणी स्वतःला पेन्शन कार्यालयातून असल्याचे सांगून जीवन प्रमाणपत्रासाठी ओटीपी मागते. तुम्ही काय कराल?",
                "options": {
                    "en": [
                        "Share the OTP immediately so pension is not delayed",
                        "Refuse to share the OTP and check directly with your bank branch or official portal",
                        "Send ₹500 verification fee via UPI",
                    ],
                    "hi": [
                        "पेंशन न रुके इसलिए तुरंत ओटीपी बता दें",
                        "ओटीपी देने से मना करें और सीधे अपनी बैंक शाखा या आधिकारिक पोर्टल से जांचें",
                        "यूपीआई से ₹500 शुल्क भेज दें",
                    ],
                    "mr": [
                        "पेन्शन थांबू नये म्हणून लगेच ओटीपी सांगा",
                        "ओटीपी देण्यास नकार द्या आणि थेट बँक शाखेत किंवा अधिकृत पोर्टलवर तपासा",
                        "यूपीआयद्वारे ₹500 शुल्क पाठवा",
                    ],
                },
                "correct_index": 1,
                "explanation_en": "No pension officer or Aadhaar official ever needs your phone OTP over a call.",
                "explanation_hi": "कोई भी पेंशन या आधार अधिकारी फोन पर आपसे ओटीपी नहीं मांगता।",
                "explanation_mr": "कोणताही पेन्शन किंवा आधार अधिकारी फोनवर तुमचा ओटीपी मागत नाही.",
            }
        ],
    },
    {
        "slug": "fake-parcel-customs",
        "category": "Parcel & Customs",
        "illustration_key": "package",
        "estimated_minutes": 3,
        "sort_order": 10,
        "title_en": "Fake Courier, Parcel & Customs Scams",
        "title_hi": "नकली कूरियर, पार्सल और कस्टम धोखाधड़ी",
        "title_mr": "बनावट कुरियर, पार्सल आणि कस्टम फसवणूक",
        "summary_en": "Automated calls claiming an illegal parcel or stuck customs package in your name are a common gateway to extortion.",
        "summary_hi": "आपके नाम पर अवैध पार्सल या कस्टम में पैकेज फंसने की बात कहने वाले कॉल धोखाधड़ी की शुरुआत होते हैं।",
        "summary_mr": "तुमच्या नावाने बेकायदेशीर पार्सल किंवा कस्टममध्ये पॅकेज अडकल्याचे सांगणारे कॉल फसवणुकीचे जाळे असतात.",
        "content_en": (
            "Many scams start with an automated voice saying: 'Your FedEx/India Post parcel was seized by Customs. Press 1 to speak to an officer.' "
            "When you press 1, a scammer scares you with fake police charges or demands a small ₹49 customs fee via a phishing link.\n\n"
            "If you did not send a parcel, simply disconnect the call. Never press 1 or pay 'redelivery' fees on unknown links."
        ),
        "content_hi": (
            "कई धोखे इस रिकॉर्डेड कॉल से शुरू होते हैं: 'कस्टम ने आपका पार्सल ज़ब्त कर लिया है, अधिकारी से बात करने के लिए 1 दबाएं।' "
            "1 दबाने पर ठग झूठे केस का डर दिखाते हैं या लिंक भेजकर ₹49 शुल्क मांगते हैं।\n\n"
            "यदि आपने कोई पार्सल नहीं भेजा है तो तुरंत कॉल काट दें और किसी लिंक पर भुगतान न करें।"
        ),
        "content_mr": (
            "अनेक फसवणुकींची सुरुवात अशा रेकॉर्डेड कॉलने होते: 'तुमचे पार्सल कस्टमने पकडले आहे, बोलण्यासाठी 1 दाबा.' "
            "1 दाबताच ठग खोट्या केसची भीती घालतात किंवा लिंक पाठवून ₹49 शुल्क भरायला सांगतात.\n\n"
            "तुम्ही कोणतेही पार्सल पाठवले नसेल तर लगेच फोन ठेवा आणि अनोळखी लिंकवर पैसे भरू नका."
        ),
        "example_en": "\"India Post: Your package is held due to incomplete address. Update details and pay ₹25 within 12 hours at http://indiapost-track.top.\"",
        "example_hi": "\"इंडिया पोस्ट: अधूरे पते के कारण आपका पार्सल रुका है। 12 घंटे में लिंक खोलकर ₹25 शुल्क जमा करें।\"",
        "example_mr": "\"इंडिया पोस्ट: अपूर्ण पत्त्यामुळे तुमचे पार्सल थांबले आहे. 12 तासांत दिलेल्या लिंकवर ₹25 शुल्क भरा.\"",
        "takeaway_en": "Ignore unexpected parcel/customs calls and links. Real India Post tracking only uses indiapost.gov.in.",
        "takeaway_hi": "अनजान पार्सल या कस्टम कॉल व लिंक को अनदेखा करें। असली इंडिया पोस्ट साइट केवल indiapost.gov.in है।",
        "takeaway_mr": "अनोळखी पार्सल किंवा कस्टम कॉलकडे दुर्लक्ष करा. अधिकृत इंडिया पोस्ट साइट फक्त indiapost.gov.in आहे.",
        "questions": [
            {
                "question_en": "You get an SMS with a .top link saying your parcel is held unless you pay ₹25. What is true?",
                "question_hi": "आपको .top लिंक वाला एसएमएस मिलता है कि ₹25 न देने पर पार्सल वापस चला जाएगा। सच क्या है?",
                "question_mr": "तुम्हाला .top लिंक असलेला एसएमएस येतो की ₹25 न भरल्यास पार्सल रद्द होईल. सत्य काय आहे?",
                "options": {
                    "en": [
                        "It is a phishing trap designed to steal your card/UPI details",
                        "₹25 is small so it is completely safe to enter your card details",
                        "India Post uses .top domains for urgent deliveries",
                    ],
                    "hi": [
                        "यह आपके कार्ड या यूपीआई की जानकारी चुराने का जाल है",
                        "₹25 छोटी राशि है इसलिए कार्ड विवरण डालना सुरक्षित है",
                        "इंडिया पोस्ट .top डोमेन का उपयोग करता है",
                    ],
                    "mr": [
                        "ही तुमची कार्ड किंवा यूपीआय माहिती चोरण्याची फसवी युक्ती आहे",
                        "फक्त ₹25 आहेत म्हणून कार्ड तपशील भरणे सुरक्षित आहे",
                        "इंडिया पोस्ट .top डोमेन वापरते",
                    ],
                },
                "correct_index": 0,
                "explanation_en": "Even a ₹25 fake fee link captures your full card number, CVV, or UPI approval for larger theft.",
                "explanation_hi": "₹25 की छोटी फीस के बहाने नकली वेबसाइट आपका पूरा कार्ड नंबर और ओटीपी चुरा सकती है।",
                "explanation_mr": "₹25 च्या छोट्या शुल्काच्या नावाखाली बनावट साइट तुमचा संपूर्ण कार्ड तपशील चोरू शकते.",
            }
        ],
    },
    {
        "slug": "utility-bill-scams",
        "category": "Utility & Bill Fraud",
        "illustration_key": "zap",
        "estimated_minutes": 3,
        "sort_order": 11,
        "title_en": "Electricity & Gas Disconnection Scams",
        "title_hi": "बिजली और गैस कनेक्शन काटने की धमकी वाले धोखे",
        "title_mr": "वीज आणि गॅस कनेक्शन बंद करण्याच्या नावाखाली फसवणूक",
        "summary_en": "Scammers send panic SMS saying your electricity will be cut at 9:30 PM tonight and tell you to call a personal mobile number.",
        "summary_hi": "ठग डर फैलाने वाले एसएमएस भेजते हैं कि आज रात 9:30 बजे बिजली कट जाएगी और किसी निजी मोबाइल नंबर पर कॉल करने को कहते हैं।",
        "summary_mr": "फसवणूक करणारे आज रात्री 9:30 वाजता वीज कट होईल असा मेसेज पाठवून वैयक्तिक मोबाईल नंबरवर कॉल करायला सांगतात.",
        "content_en": (
            "A very common SMS sent to senior citizens reads: 'Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM "
            "because your previous month bill was not updated. Immediately contact our Electricity Officer at +91 98XXXXXX.'\n\n"
            "When you call, they ask you to install a remote-access app (AnyDesk/QuickSupport) or pay through a fake link. "
            "Always check your electricity bill status only on your official state electricity app or bill receipt."
        ),
        "content_hi": (
            "वरिष्ठ नागरिकों को अक्सर ऐसा एसएमएस आता है: 'पिछले महीने का बिल अपडेट न होने के कारण आज रात 9:30 बजे आपकी बिजली काट दी जाएगी। "
            "तुरंत इस मोबाइल नंबर पर अधिकारी से बात करें।'\n\n"
            "कॉल करने पर वे रिमोट ऐप (AnyDesk/QuickSupport) इंस्टॉल करने या नकली लिंक से भुगतान करने को कहते हैं। हमेशा अपने आधिकारिक बिजली बोर्ड ऐप पर बिल जांचें।"
        ),
        "content_mr": (
            "ज्येष्ठ नागरिकांना असा मेसेज पाठवला जातो: 'मागील महिन्याचे बिल अपडेट नसल्याने आज रात्री 9:30 वाजता तुमची वीज कट केली जाईल. "
            "तात्काळ या मोबाईल नंबरवर संपर्क साधा.'\n\n"
            "कॉल केल्यास ते रिमोट अ‍ॅप (AnyDesk/QuickSupport) टाकायला किंवा बनावट लिंकवर पैसे भरायला सांगतात. नेहमी अधिकृत वीज मंडळ अ‍ॅपवरच बिल तपासा."
        ),
        "example_en": "\"Your MSEDCL electricity supply will be disconnected tonight at 9:30 PM. Call our officer immediately on 9XXXXXXXXX.\"",
        "example_hi": "\"आज रात 9:30 बजे आपकी बिजली सप्लाई काट दी जाएगी। तुरंत हमारे अधिकारी को 9XXXXXXXXX पर कॉल करें।\"",
        "example_mr": "\"आज रात्री 9:30 वाजता तुमचा वीज पुरवठा खंडित केला जाईल. लगेच आमच्या अधिकाऱ्याशी 9XXXXXXXXX वर संपर्क साधा.\"",
        "takeaway_en": "Electricity boards never threaten instant 9:30 PM disconnection via a personal 10-digit mobile number.",
        "takeaway_hi": "बिजली विभाग कभी भी निजी 10-अंकीय मोबाइल नंबर पर कॉल करके रात 9:30 बजे कनेक्शन काटने की धमकी नहीं देता।",
        "takeaway_mr": "वीज मंडळ कधीही वैयक्तिक 10-अंकी मोबाईल नंबरवर कॉल करून रात्री वीज तोडण्याची धमकी देत नाही.",
        "questions": [
            {
                "question_en": "An SMS warns your electricity will be cut at 9:30 PM tonight and gives a 10-digit mobile number to call. What should you do?",
                "question_hi": "एसएमएस में चेतावनी है कि रात 9:30 बजे बिजली कट जाएगी और एक 10-अंकीय मोबाइल नंबर दिया है। क्या करना चाहिए?",
                "question_mr": "मेसेजमध्ये आज रात्री 9:30 वाजता वीज कट होईल असे सांगून 10-अंकी मोबाईल नंबर दिला आहे. तुम्ही काय कराल?",
                "options": {
                    "en": [
                        "Call the 10-digit mobile number immediately and follow their instructions",
                        "Do not call the unknown number; check your official electricity board app or paper bill instead",
                        "Download QuickSupport so they can update the bill",
                    ],
                    "hi": [
                        "तुरंत उस मोबाइल नंबर पर कॉल करें और उनकी बात मानें",
                        "अनजान नंबर पर कॉल न करें; अपने आधिकारिक बिजली बोर्ड ऐप या रसीद से जांचें",
                        "बिल अपडेट कराने के लिए QuickSupport ऐप डाउनलोड करें",
                    ],
                    "mr": [
                        "तात्काळ त्या मोबाईल नंबरवर कॉल करून त्यांच्या सूचनेनुसार करा",
                        "अनोळखी नंबरवर कॉल करू नका; अधिकृत वीज मंडळ अ‍ॅप किंवा पावती तपासा",
                        "बिल अपडेटसाठी QuickSupport अ‍ॅप डाउनलोड करा",
                    ],
                },
                "correct_index": 1,
                "explanation_en": "Checking your official electricity portal or latest bill receipt avoids panic traps and remote-access scams.",
                "explanation_hi": "आधिकारिक बिजली पोर्टल या बिल रसीद जांचने से आप घबराहट और रिमोट-एक्सेस धोखाधड़ी से बच जाते हैं।",
                "explanation_mr": "अधिकृत वीज पोर्टल किंवा पावती तपासल्यास तुम्ही घाईच्या व रिमोट-अ‍ॅक्सेस फसवणुकीपासून वाचता.",
            }
        ],
    },
    {
        "slug": "whatsapp-hijack-safety",
        "category": "Account Security",
        "illustration_key": "smartphone",
        "estimated_minutes": 4,
        "sort_order": 12,
        "title_en": "Protecting WhatsApp & Call-Forwarding Codes",
        "title_hi": "व्हाट्सएप अकाउंट और कॉल-फॉरवर्डिंग कोड से सुरक्षा",
        "title_mr": "व्हॉट्सअॅप खाते आणि कॉल-फॉरवर्डिंग कोडपासून संरक्षण",
        "summary_en": "Never share your 6-digit WhatsApp verification SMS code and never dial *401* or **21* codes sent by strangers.",
        "summary_hi": "कभी भी 6-अंकीय व्हाट्सएप सत्यापन कोड साझा न करें और न ही किसी अनजान के कहने पर *401* या **21* डायल करें।",
        "summary_mr": "कधीही 6-अंकी व्हॉट्सअॅप पडताळणी कोड शेअर करू नका आणि कोणाच्याही सांगण्यावरून *401* किंवा **21* डायल करू नका.",
        "content_en": (
            "If scammers hijack your WhatsApp account, they can message all your relatives asking for urgent money in your name. "
            "They steal it by asking for your 6-digit WhatsApp SMS code OR tricking you into dialing *401*<number> (which forwards your OTP calls to them!).\n\n"
            "Turn on Two-Step Verification inside WhatsApp -> Settings -> Account, and never dial unfamiliar * or # codes."
        ),
        "content_hi": (
            "अगर ठग आपका व्हाट्सएप हैक कर लें, तो वे आपके नाम से सभी रिश्तेदारों से पैसे मांग सकते हैं। "
            "वे आपका 6-अंकीय व्हाट्सएप कोड पूछते हैं या *401*<नंबर> डायल कराते हैं (जिससे आपके कॉल और ओटीपी उनके पास चले जाते हैं!)।\n\n"
            "व्हाट्सएप में Settings -> Account में जाकर Two-Step Verification चालू करें और अनजान * या # कोड कभी डायल न करें।"
        ),
        "content_mr": (
            "जर फसवणूक करणाऱ्यांनी तुमचे व्हॉट्सअॅप खाते ताब्यात घेतले, तर ते तुमच्या नावाने सर्व नातेवाईकांकडे पैसे मागू शकतात. "
            "ते तुमचा 6-अंकी व्हॉट्सअॅप कोड मागतात किंवा *401*<नंबर> डायल करायला लावतात (त्यामुळे तुमचे कॉल व ओटीपी त्यांच्याकडे जातात!).\n\n"
            "व्हॉट्सअॅपमधील Settings -> Account मध्ये Two-Step Verification सुरू करा आणि अनोळखी * किंवा # कोड कधीही डायल करू नका."
        ),
        "example_en": "\"Uncle, I sent my delivery OTP to your phone by mistake. Dial *401*98XXXXXXXX# or tell me the 6-digit WhatsApp SMS code.\"",
        "example_hi": "\"अंकल, गलती से मेरा डिलीवरी कोड आपके फोन पर चला गया। कृपया 6 अंकों का व्हाट्सएप कोड बता दें या *401* वाला नंबर डायल करें।\"",
        "example_mr": "\"काका, माझ्याकडून चुकून माझा कोड तुमच्या नंबरवर आला आहे. कृपया 6 अंकी व्हॉट्सअॅप कोड सांगा किंवा *401* डायल करा.\"",
        "takeaway_en": "Enable WhatsApp Two-Step Verification PIN and never share 6-digit SMS codes or dial *401* / **21* for anyone.",
        "takeaway_hi": "व्हाट्सएप Two-Step Verification पिन चालू रखें और कभी 6-अंकीय कोड न बताएं न ही *401* डायल करें।",
        "takeaway_mr": "व्हॉट्सअॅप Two-Step Verification पिन सुरू ठेवा आणि कधीही 6-अंकी कोड किंवा *401* डायल करू नका.",
        "questions": [
            {
                "question_en": "A delivery caller asks you to dial *401* followed by their mobile number on your phone keypad. What does that actually do?",
                "question_hi": "कोई डिलीवरी एजेंट आपसे अपने फोन पर *401* और उसका नंबर डायल करने को कहता है। इससे असल में क्या होता है?",
                "question_mr": "कोणी डिलिव्हरी एजंट तुम्हाला फोनवर *401* आणि त्यांचा नंबर डायल करायला सांगतो. यामुळे प्रत्यक्षात काय होते?",
                "options": {
                    "en": [
                        "It cancels your delivery cleanly",
                        "It activates call forwarding, sending your calls and voice OTPs to the stranger's phone",
                        "It checks your mobile recharge balance",
                    ],
                    "hi": [
                        "इससे डिलीवरी रद्द हो जाती है",
                        "इससे कॉल फॉरवर्डिंग चालू हो जाती है और आपके कॉल व वॉइस ओटीपी ठग के पास जाने लगते हैं",
                        "इससे मोबाइल बैलेंस की जांच होती है",
                    ],
                    "mr": [
                        "त्यामुळे डिलिव्हरी रद्द होते",
                        "त्यामुळे कॉल फॉरवर्डिंग सुरू होते आणि तुमचे कॉल व व्हॉइस ओटीपी अनोळखी व्यक्तीकडे जातात",
                        "त्यामुळे मोबाईल बॅलन्स तपासला जातो",
                    ],
                },
                "correct_index": 1,
                "explanation_en": "*401* and **21* are call-forwarding codes used by scammers to intercept verification calls.",
                "explanation_hi": "*401* और **21* कॉल-फॉरवर्डिंग कोड हैं जिनका उपयोग ठग सत्यापन कॉल चुराने के लिए करते हैं।",
                "explanation_mr": "*401* आणि **21* हे कॉल-फॉरवर्डिंग कोड असून ठग पडताळणी कॉल मिळवण्यासाठी ते वापरतात.",
            }
        ],
    },
]


SAMPLE_COMMUNITY_REPORTS = [
    {
        "category": "Digital Arrest",
        "channel": "WhatsApp Video Call",
        "region": "Maharashtra",
        "masked_pattern": "Caller posing as Mumbai Cyber Police claimed Aadhaar was linked to an illegal parcel and demanded ₹50,000 via UPI to [masked-upi-id] while forbidding calling family.",
        "warning_summary": "Fake law-enforcement video call threatening 'digital arrest' and isolation.",
        "verification_status": "confirmed",
        "source_label": "Public Cybercrime Advisory (1930 / I4C)",
        "moderator_notes": "Matches official Ministry of Home Affairs / I4C public advisory on digital arrest scams.",
    },
    {
        "category": "Family Impersonation",
        "channel": "WhatsApp Message",
        "region": "Karnataka",
        "masked_pattern": "Unknown number [masked-phone] messaged: 'Grandpa, I urgently need ₹25,000. Please transfer it immediately. Don't call me.'",
        "warning_summary": "Impersonator posing as grandchild with urgent money request and anti-verification warning.",
        "verification_status": "reviewed",
        "source_label": "Reviewed Pattern",
        "moderator_notes": "Confirmed common family impersonation template; verified by safety team.",
    },
    {
        "category": "Fake Bank KYC",
        "channel": "SMS",
        "region": "Delhi NCR",
        "masked_pattern": "SMS warning 'Your bank KYC expires in 2 hours, click bit.ly/kyc-verify-demo' asking for debit card PIN and OTP.",
        "warning_summary": "Urgent KYC suspension SMS with shortened phishing URL.",
        "verification_status": "confirmed",
        "source_label": "Official Banking Safety Notice",
        "moderator_notes": "Banks never request OTP, PIN, or KYC updates via shortened SMS links.",
    },
    {
        "category": "Payment Screenshot Scam",
        "channel": "Phone Call + WhatsApp",
        "region": "Gujarat",
        "masked_pattern": "Stranger sent an edited payment screenshot showing ₹12,000 transferred by mistake and pressured the recipient to send a refund immediately.",
        "warning_summary": "Edited payment screenshot used to trick recipient before checking real bank app.",
        "verification_status": "unverified",
        "source_label": "Community Submission",
        "moderator_notes": "Awaiting admin verification; matches known refund screenshot pattern.",
    },
]


def seed_initial_data(db):
    """Idempotently seed demo accounts, lessons, quizzes, and sample community reports."""
    # 1. Demo users
    senior = db.scalar(select(User).where(User.email == "senior@vishwaas.in"))
    if not senior:
        senior = User(
            full_name="Ramesh Kulkarni",
            email="senior@vishwaas.in",
            phone="+91-9800000001",
            password_hash=hash_password("VishwaasSenior@2026"),
            role="senior",
            age_group="65-74",
            city="Pune",
            onboarding_completed=False,
        )
        db.add(senior)
        db.flush()
        db.add(
            UserPreference(
                user_id=senior.id,
                language="en",
                font_scale="large",
                high_contrast=False,
                reduced_motion=False,
                family_share_consent=True,
            )
        )

    family = db.scalar(select(User).where(User.email == "family@vishwaas.in"))
    if not family:
        family = User(
            full_name="Ananya Kulkarni",
            email="family@vishwaas.in",
            phone="+91-9800000002",
            password_hash=hash_password("VishwaasFamily@2026"),
            role="family",
            age_group="30-45",
            city="Bengaluru",
            onboarding_completed=True,
        )
        db.add(family)
        db.flush()
        db.add(
            UserPreference(
                user_id=family.id,
                language="en",
                font_scale="normal",
                available_for_verification=True,
            )
        )

    admin = db.scalar(select(User).where(User.email == "admin@vishwaas.in"))
    if not admin:
        admin = User(
            full_name="Dr. Kavita Deshmukh",
            email="admin@vishwaas.in",
            phone="+91-9800000003",
            password_hash=hash_password("VishwaasAdmin@2026"),
            role="admin",
            age_group="40-55",
            city="Mumbai",
            onboarding_completed=True,
        )
        db.add(admin)
        db.flush()
        db.add(UserPreference(user_id=admin.id, language="en", font_scale="normal"))
        db.add(
            AdminAccount(
                user_id=admin.id,
                admin_level="super_admin",
                department="Trust, Safety & Senior Advocacy",
            )
        )

    db.flush()

    # 2. Trusted contact link between Ramesh and Ananya
    existing_tc = db.scalar(
        select(TrustedContact).where(
            TrustedContact.senior_user_id == senior.id,
            TrustedContact.family_user_id == family.id,
        )
    )
    if not existing_tc:
        db.add(
            TrustedContact(
                senior_user_id=senior.id,
                family_user_id=family.id,
                contact_name="Ananya Kulkarni",
                relationship_label="Daughter",
                status="active",
                consent_share_summary=True,
            )
        )
        db.add(
            Notification(
                user_id=senior.id,
                category="welcome",
                title="Welcome to Vishwaas AI",
                message="Your trusted family contact Ananya Kulkarni is connected and ready to help verify requests.",
                action_url="/family-circle",
            )
        )

    # 3. Safety lessons and quiz questions
    for lesson_item in LESSONS_DATA:
        existing_lesson = db.scalar(select(SafetyLesson).where(SafetyLesson.slug == lesson_item["slug"]))
        if not existing_lesson:
            try:
                with db.begin_nested():
                    lesson = SafetyLesson(
                        slug=lesson_item["slug"],
                        category=lesson_item["category"],
                        illustration_key=lesson_item["illustration_key"],
                        estimated_minutes=lesson_item["estimated_minutes"],
                        sort_order=lesson_item["sort_order"],
                        title_en=lesson_item["title_en"],
                        title_hi=lesson_item["title_hi"],
                        title_mr=lesson_item["title_mr"],
                        summary_en=lesson_item["summary_en"],
                        summary_hi=lesson_item["summary_hi"],
                        summary_mr=lesson_item["summary_mr"],
                        content_en=lesson_item["content_en"],
                        content_hi=lesson_item["content_hi"],
                        content_mr=lesson_item["content_mr"],
                        example_en=lesson_item["example_en"],
                        example_hi=lesson_item["example_hi"],
                        example_mr=lesson_item["example_mr"],
                        takeaway_en=lesson_item["takeaway_en"],
                        takeaway_hi=lesson_item["takeaway_hi"],
                        takeaway_mr=lesson_item["takeaway_mr"],
                        is_published=True,
                    )
                    db.add(lesson)
                    db.flush()
                    for idx, q in enumerate(lesson_item["questions"], start=1):
                        db.add(
                            QuizQuestion(
                                lesson_id=lesson.id,
                                question_en=q["question_en"],
                                question_hi=q["question_hi"],
                                question_mr=q["question_mr"],
                                options_json=json.dumps(q["options"], ensure_ascii=False),
                                correct_index=q["correct_index"],
                                explanation_en=q["explanation_en"],
                                explanation_hi=q["explanation_hi"],
                                explanation_mr=q["explanation_mr"],
                                sort_order=idx,
                            )
                        )
                    db.flush()
            except IntegrityError:
                pass

    # 4. Community reports
    existing_reports = db.scalar(select(CommunityReport.id))
    if not existing_reports:
        for report in SAMPLE_COMMUNITY_REPORTS:
            db.add(
                CommunityReport(
                    reporter_user_id=admin.id if report["verification_status"] == "confirmed" else senior.id,
                    category=report["category"],
                    channel=report["channel"],
                    region=report["region"],
                    masked_pattern=report["masked_pattern"],
                    warning_summary=report["warning_summary"],
                    verification_status=report["verification_status"],
                    source_label=report["source_label"],
                    moderator_notes=report["moderator_notes"],
                    reviewed_by=admin.id if report["verification_status"] != "unverified" else None,
                )
            )

    db.commit()
