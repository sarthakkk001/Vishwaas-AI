# Vishwaas AI — REST API Reference (`/api/v1`)

All protected endpoints require header: `Authorization: Bearer <jwt_token>`.

## Health
- `GET /api/v1/health` — Returns service and PostgreSQL connectivity status.

## Authentication & Users
- `POST /api/v1/auth/register` — Register a `senior` or `family` user.
- `POST /api/v1/auth/login` — Sign in and obtain JWT token + user preferences.
- `GET /api/v1/users/me` — Fetch authenticated profile and accessibility preferences.
- `PUT /api/v1/users/me` — Update profile details (`full_name`, `phone`, `city`, `onboarding_completed`).
- `PUT /api/v1/users/preferences` — Persist `language`, `font_scale`, `high_contrast`, `reduced_motion`, `family_share_consent`, `available_for_verification`.
- `GET /api/v1/users/activity` — Fetch personal activity timeline.

## TrustCheck Centre
- `POST /api/v1/trustcheck/message` — Analyze suspicious text message (`{ message, language }`).
- `POST /api/v1/trustcheck/url` — Safely inspect a website link (`{ url, language }`).
- `POST /api/v1/trustcheck/qr` — Multipart image (`file`) or `qr_text` QR code verification.
- `POST /api/v1/trustcheck/image` — Multipart PNG/JPG/JPEG payment screenshot OCR inspection.
- `POST /api/v1/trustcheck/audio` — Multipart voluntary audio recording (`file`) + optional `transcript`.
- `GET /api/v1/trustcheck/history` — List user's saved analyses.
- `GET /api/v1/trustcheck/history/<id>` — Retrieve detailed analysis with indicators.

## Voice Saathi
- `POST /api/v1/voice-saathi/ask` — Submit spoken/typed query (`{ query, language }`) in `en`, `hi`, or `mr`.

## Family Trust Circle
- `GET /api/v1/family/contacts` — List active trusted contacts.
- `PATCH /api/v1/family/contacts/<id>/consent` — Toggle consent-based summary sharing.
- `DELETE /api/v1/family/contacts/<id>` — Remove trusted contact.
- `GET /api/v1/family/invitations` — List sent/received invitations.
- `POST /api/v1/family/invitations` — Invite a family member by email.
- `POST /api/v1/family/invitations/<id>/respond` — Accept or decline an invitation.
- `POST /api/v1/family/verification-requests` — Send consented verification request to a trusted contact.
- `GET /api/v1/family/verification-requests` — List verification requests.
- `POST /api/v1/family/verification-requests/<id>/respond` — Caregiver response (`confirmed_independently`, `cannot_confirm`, `call_me_directly`).

## Digital Safety Academy & Community
- `GET /api/v1/lessons` — List published safety lessons with user completion status.
- `GET /api/v1/lessons/<slug>` — Fetch localized lesson details and quiz questions.
- `POST /api/v1/quizzes/attempts` — Submit quiz answers and store graded attempt.
- `GET /api/v1/quizzes/attempts/<id>` — Fetch quiz attempt review.
- `GET /api/v1/community/reports` — List anonymized scam warnings (`unverified`, `reviewed`, `confirmed`).
- `POST /api/v1/community/reports` — Submit scam pattern (automatically masks phone/email/UPI/account digits).
- `GET /api/v1/community/trends` — Aggregated category/status trends.

## Notifications & Admin (Admin Role Required)
- `GET /api/v1/notifications`, `POST /api/v1/notifications/<id>/read`, `POST /api/v1/notifications/read-all`
- `GET /api/v1/admin/analytics`, `GET /api/v1/admin/users`, `PATCH /api/v1/admin/users/<id>`
- `GET /api/v1/admin/reports`, `PATCH /api/v1/admin/reports/<id>`
- `GET /api/v1/admin/lessons`, `POST /api/v1/admin/lessons`, `PATCH /api/v1/admin/lessons/<id>`
