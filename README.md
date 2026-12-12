<div align="center">

# Vishwaas AI — *Pause. Verify. Trust Safely.*

**Your Personal Digital Safety Guardian for Senior Citizens & Families in India**

[![Stack](https://img.shields.io/badge/Frontend-React_%2B_Tailwind_CSS-13294B?style=for-the-badge&logo=react&logoColor=7DD3FC)](https://react.dev/)
[![Backend](https://img.shields.io/badge/Backend-Python_Flask-0369A1?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![Database](https://img.shields.io/badge/Database-PostgreSQL-0F766E?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Languages](https://img.shields.io/badge/Multilingual-EN_%7C_%E0%A4%B9%E0%A4%BF%E0%A4%82%E0%A4%A6%E0%A5%80_%7C_%E0%A4%AE%E0%A4%B0%E0%A4%BE%E0%A4%A0%E0%A5%80-D97706?style=for-the-badge)](#multilingual--senior-first-accessibility)
[![Deploy](https://img.shields.io/badge/Deploy-Render_Blueprint-13294B?style=for-the-badge&logo=render&logoColor=7DD3FC)](./render.yaml)

*Instead of only checking spam numbers, Vishwaas AI helps senior citizens pause and answer:*
> **"Should I trust this request, and how can I verify it safely?"**

</div>

---

## Visual Overview & System Architecture

```mermaid
flowchart LR
    subgraph Client["Senior-First React + Tailwind SPA"]
        UI["Overview Hub & Accessibility Bar<br/>(EN | हिंदी | मराठी, A/A+/A++, High Contrast)"]
        TC_UI["TrustCheck Centre<br/>(Message, URL, QR, Screenshot, Audio)"]
        VS_UI["Voice Saathi Studio<br/>(Web Speech STT + Chunked TTS)"]
        FC_UI["Family Trust Circle & Caregiver View"]
        AC_UI["12-Lesson Academy + 1930 Emergency"]
    end

    subgraph Security["Flask API Gateway (/api/v1)"]
        AUTH["JWT Auth & RBAC<br/>(Fixed Senior Session / Family / Admin)"]
        GUARD["Rate Limiter, Magic-Byte File Check,<br/>Input Sanitizer & PII Masking"]
    end

    subgraph AI["Modular TrustCheck & Voice AI Engine"]
        NLP["Multilingual NLP + TF-IDF Baseline<br/>(EN / HI / MR / Hinglish)"]
        URL["Safe URL Structure Inspector"]
        QR["OpenCV QR / UPI Intent Decoder"]
        OCR["Tesseract Screenshot OCR + Fallback"]
        AUD["Audio Transcript & Risk Analyzer"]
        GEM["Optional Gemini API Client<br/>(Structured JSON + Safe Fallback)"]
    end

    DB[("PostgreSQL (15 Normalized Tables)<br/>Users, Preferences, Analyses, Indicators,<br/>Family Circle, Lessons, Quizzes, Reports")]

    Client -->|HTTPS JSON / Multipart| Security
    Security --> AI
    AI --> DB
    Security --> DB
```

---

## Core Innovation Workflow (*Pause • Verify • Trust Safely*)

```mermaid
flowchart TD
    A["1. Suspicious Interaction Received<br/>(Message, Link, QR, Screenshot, or Call Audio)"] --> B["2. Input Validation & Privacy Shield<br/>(Magic-byte check, HTML strip, no OTP/PIN stored)"]
    B --> C["3. Multi-Modal AI Analysis<br/>(Urgency, Threats, Impersonation, Lookalike URLs, OCR)"]
    C --> D{"Risk Indicator Level"}
    D -->|Low| E["Low Risk Indicators<br/>Calm reminders + verify habits"]
    D -->|Medium| F["Needs Verification<br/>Highlight caution cues + saved-number check"]
    D -->|High| G["High Risk Indicators<br/>Clear 'Why are we concerned?' + safe steps"]
    E & F & G --> H["4. Voice Read-Aloud & Action<br/>Read Advice Aloud / Verify with Family / 1930 Emergency"]
```

---

## Family Trust Circle Verification Flow

Vishwaas AI supports **consent-based independent verification**—never secret monitoring of a senior citizen's account.

```mermaid
sequenceDiagram
    actor Senior as Senior Citizen
    participant App as Vishwaas AI (Flask + PostgreSQL)
    actor Family as Connected Trusted Contact

    Senior->>App: Analyzes urgent ₹25,000 request in TrustCheck
    App-->>Senior: Flags Urgency + Financial Request + "Don't call me" cue
    Senior->>App: Clicks "Verify with Family" (confirms sharing consent)
    App->>Family: Sends in-app notification & consented summary
    Note over Family: Family member calls relative directly<br/>on their known saved phone number
    Family->>App: Responds ("Cannot Confirm" / "Confirm Independently" / "Call Me")
    App-->>Senior: Delivers calm verification update & safe next steps
```

---

## Database Schema (15 Normalized PostgreSQL Tables)

```mermaid
erDiagram
    users ||--|| user_preferences : has
    users ||--o| admin_accounts : may_have
    users ||--o{ trustcheck_analyses : runs
    trustcheck_analyses ||--o{ analysis_indicators : explains
    trustcheck_analyses ||--o{ uploaded_files_metadata : records
    users ||--o{ family_invitations : sends
    users ||--o{ trusted_contacts : connects
    trusted_contacts ||--o{ verification_requests : receives
    safety_lessons ||--o{ quiz_questions : contains
    users ||--o{ quiz_attempts : submits
    users ||--o{ community_reports : contributes
    users ||--o{ notifications : receives
    users ||--o{ user_activity : logs
```

---

## Key Features & Modules

| Module | What It Does | Key Capabilities |
|---|---|---|
| **Home Command Hub** | Frictionless senior overview (`/`) | Live PostgreSQL safety summary, inline quick message/URL check, Voice Saathi launcher, Community Threat Radar, and 1930 SOS access |
| **TrustCheck Centre** | 5-mode verification (`/trustcheck`) | Analyzes **Messages**, **Website Links**, **QR Codes** (`upi://` & links), **Payment Screenshots** (OCR + *"Screenshot is not proof"* warning), and **Audio Recordings** |
| **Voice Saathi** | Voice-first AI studio (`/voice-saathi`) | Live interim microphone speech-to-text, sentence-chunked read-aloud (`en-IN`, `hi-IN`, `mr-IN`), `Slow`/`Normal`/`Fast` voice speed, and full text fallback |
| **Family Trust Circle** | Consent-based verification (`/family-circle`, `/family-dashboard`) | Invite trusted contacts, toggle summary-sharing consent, send verification requests, and receive independent confirmation |
| **Digital Safety Academy** | Interactive learning (`/academy`) | **12 trilingual lessons** (Digital Arrest, OTP/PIN, Fake KYC, Safe UPI/QR, Family Impersonation, Remote Apps, Investments, AI Voice Cloning, Pension/Aadhaar, Parcel/Customs, Electricity Scams, WhatsApp Hijack) with voice playback & graded quizzes |
| **Emergency & Recovery** | Calm crisis help (`/emergency`) | **1930** & `cybercrime.gov.in` links, Golden Hour timeline, **6 recovery playbooks**, **1930 Call-Prep Note helper**, searchable Indian Bank helplines, and evidence checklist |
| **Community Alerts** | Crowd-sourced warnings (`/community`) | Automatically masks phone numbers, emails, UPI IDs, and account digits (`mask_sensitive_info`), separating `Unverified`, `Reviewed`, and `Confirmed` advisories |
| **Admin Console** | Role-protected oversight (`/admin`) | Platform analytics, user activation controls, community report moderation, and lesson publishing |

---

## Multilingual & Senior-First Accessibility

- **100% Localized UI:** Instant switching across **English (`EN`)**, **Hindi (`हिंदी`)**, and **Marathi (`मराठी`)**—including navigation, TrustCheck indicators, Voice Saathi, 12 Academy lessons & quizzes, and Emergency playbooks.
- **Persistent Reading Comfort:** Text size cycler (`A` / `A+` / `A++`), **High-Contrast Mode**, **Reduce Animations**, **Voice Speed**, and **Auto-Read Results** are stored in PostgreSQL (`user_preferences`).
- **Frictionless Entry:** Opens directly into the Senior Command Hub via a fixed default session (`POST /api/v1/auth/session`) with zero login barrier, while keeping role-based authorization for Caregiver and Admin views.

---

## Project Structure

```text
vishwaas-ai/
├── backend/
│   ├── app/
│   │   ├── __init__.py          # Flask app factory, CORS, migrations, security headers
│   │   ├── config.py            # Environment config & PostgreSQL URL normalization
│   │   ├── extensions.py        # SQLAlchemy engine & scoped session
│   │   ├── models/              # 15 normalized PostgreSQL SQLAlchemy models
│   │   ├── ai/                  # NLP, ML baseline, Risk Engine, URL/QR/OCR/Audio/Voice Saathi, Gemini client
│   │   ├── routes/              # Versioned /api/v1 REST endpoints
│   │   ├── security/            # JWT auth, RBAC, rate limiter, PII masking, magic-byte file checks
│   │   ├── services/            # Activity logger & idempotent 12-lesson seed service
│   │   └── utils/               # Standardized JSON responses & validators
│   ├── migrations/              # 001_initial_schema.sql & migration runner
│   ├── tests/                   # 16 Pytest integration & fallback tests
│   ├── requirements.txt
│   ├── .env.example
│   └── run.py
├── frontend/
│   ├── public/                  # favicon.svg & _redirects (SPA fallback on Render)
│   ├── src/
│   │   ├── components/          # AppShell, AccessibilityToolbar, VoiceAssistant, RiskIndicator, etc.
│   │   ├── context/             # AuthContext, AccessibilityContext, ToastContext
│   │   ├── i18n/                # Complete EN / HI / MR translations
│   │   ├── pages/               # Complete routed pages
│   │   └── services/            # Axios API client & Web Speech STT/TTS engine
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── DEMO_GUIDE.md
│   └── RENDER_DEPLOYMENT.md
├── render.yaml                  # Render Static Site + Flask Web Service + PostgreSQL Blueprint
└── README.md
```

---

## Local Setup & Running

### 1. Database Setup (PostgreSQL)

Create a PostgreSQL database (for example, `vishwaasAI`):
```sql
CREATE DATABASE "vishwaasAI";
```

### 2. Backend Setup

```powershell
cd backend
copy .env.example .env
# Update DATABASE_URL in backend/.env with your PostgreSQL username & password
pip install -r requirements.txt
python run.py
```

On startup, Flask automatically runs [001_initial_schema.sql](backend/migrations/001_initial_schema.sql) and seeds the 12 multilingual lessons, quizzes, and sample community alerts (`AUTO_SEED_DATA=true`).

### 3. Frontend Setup

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

---

## Testing & Quality Verification

```powershell
# Backend integration & AI fallback test suite (16 tests)
cd backend
python -m pytest -v

# Frontend production bundle check
cd frontend
npm run build
```

---

## Render Deployment

Vishwaas AI deploys natively on **Render** using [render.yaml](render.yaml) (Static Site for React + Web Service for Flask/Gunicorn + Managed PostgreSQL). See [docs/RENDER_DEPLOYMENT.md](docs/RENDER_DEPLOYMENT.md) for step-by-step instructions and environment variables.

---

<div align="center">

**Vishwaas AI — Because protecting your trust is just as important as protecting your money.**

*Educational & verification companion only. Always contact your official bank and India's National Cyber Crime Helpline **1930** ([cybercrime.gov.in](https://cybercrime.gov.in/)) in case of fraud.*



</div>
