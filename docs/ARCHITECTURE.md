# Vishwaas AI — System Architecture

## High-Level Architecture

```mermaid
flowchart LR
    User["Senior Citizen / Caregiver / Admin (React + Tailwind SPA)"] -->|HTTPS JSON / Multipart| API["Flask REST API (/api/v1)"]
    API --> Security["JWT Auth, RBAC, Rate Limiter, File & Input Validation"]
    API --> TrustCheck["TrustCheck AI Pipeline"]
    TrustCheck --> NLP["Multilingual Rule NLP + Scikit-learn Baseline"]
    TrustCheck --> URL["Safe URL Structure Inspector"]
    TrustCheck --> QR["OpenCV QR Decoder"]
    TrustCheck --> OCR["Pillow + Tesseract OCR"]
    TrustCheck --> Audio["SpeechRecognition / Transcript Analyzer"]
    TrustCheck --> Gemini["Optional Gemini REST Client (Structured JSON + Fallback)"]
    API --> DB[("PostgreSQL (15 Normalized Tables)")]
```

## AI Processing Pipeline

1. **Input Validation & Sanitization:** Strip HTML/script tags, validate URL schemes, enforce upload limits (5 MB images, 10 MB audio) and magic-byte file verification.
2. **Preprocessing:** Normalize text/URLs, grayscale/resize images for QR/OCR, preserve user-selected language (`en`, `hi`, `mr`).
3. **AI/ML Analysis:** Combine multilingual indicator rules (English, Hindi, Marathi, Hinglish) with Scikit-learn TF-IDF + LogisticRegression baseline and specialized analyzers (URL/QR/OCR/Audio).
4. **Risk Assessment:** Compute transparent indicator level (`low`, `medium`, `high`), never claiming 100% accuracy or accusing individuals.
5. **Explainable Output:** Generate calm, localized recommendations and optional Gemini natural-language summaries with full deterministic fallback.
