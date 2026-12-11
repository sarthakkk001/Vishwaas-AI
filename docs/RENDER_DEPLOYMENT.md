# Render Deployment Guide (Static Site + Flask Web Service + PostgreSQL)

Vishwaas AI deploys 100% on **Render** using `render.yaml` (no Vercel dependency).

## 1. Deploy via Render Blueprint

1. Push this repository to GitHub/GitLab.
2. In Render Dashboard, click **New + -> Blueprint** and select your repository.
3. Render reads `render.yaml` and provisions:
   - `vishwaas-ai-db` (Render PostgreSQL)
   - `vishwaas-ai-backend` (Python Web Service)
   - `vishwaas-ai-frontend` (Static Site with `/* -> /index.html` SPA rewrite)

## 2. Manual Environment Variables to Set After First Provision

In **vishwaas-ai-backend** Environment:
- `FRONTEND_URL`: set to your deployed frontend URL (e.g., `https://vishwaas-ai-frontend.onrender.com`)
- `GEMINI_API_KEY`: optional Gemini API key for enhanced multilingual explanations

In **vishwaas-ai-frontend** Environment:
- `VITE_API_BASE_URL`: set to your deployed backend URL (e.g., `https://vishwaas-ai-backend.onrender.com`)
- Trigger a manual redeploy of the frontend after setting `VITE_API_BASE_URL` so Vite embeds the backend URL into the static bundle.

## 3. Post-Deploy Verification Checklist

- Visit `https://<backend-url>/api/v1/health` -> verify `"database": "connected"`.
- Open `https://<frontend-url>` -> verify landing page loads.
- Refresh a nested route (e.g., `/trustcheck`) -> verify SPA rewrite returns `index.html`.
- Sign in with demo accounts and verify TrustCheck + Family verification persistence across page refresh.
