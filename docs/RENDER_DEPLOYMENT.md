# Render Deployment Guide (Free Tier + Reusing Existing Render PostgreSQL)

Vishwaas AI deploys 100% on **Render** (`Flask Web Service` + `React Static Site` + `PostgreSQL`), with no Vercel dependency.

Since Render's Free plan allows **one** PostgreSQL instance per workspace—and you may already be using that single PostgreSQL instance for other projects—follow the **Manual Free-Tier Deployment** steps below instead of creating a duplicate database via Blueprint.

---

## Step 1: Create a New Database Inside Your Existing Free Render PostgreSQL Instance

One Render PostgreSQL server can hold multiple isolated databases for free:

1. In Render Dashboard, open your **existing PostgreSQL** service.
2. Copy its **External Database URL** (and also note its **Internal Database URL**).
3. Connect to your existing PostgreSQL server using **pgAdmin** (or `psql` in terminal) and run:
   ```sql
   CREATE DATABASE vishwaas_ai;
   ```
4. Take your Render PostgreSQL **Internal Database URL** (if your new backend will be in the **same Render region**, e.g. Oregon/Singapore) or **External Database URL**, and replace only the database name at the end after `/` with `vishwaas_ai`:
   ```text
   postgresql://<user>:<password>@<render-postgres-host>:5432/vishwaas_ai
   ```
   *(If you use an External URL with `?sslmode=require`, `backend/app/config.py` automatically strips `sslmode` and configures TLS for `pg8000`.)*

---

## Step 2: Deploy Flask Backend (Free Web Service)

1. In Render Dashboard, click **New + -> Web Service**.
2. Connect GitHub repo **`sarthakkk001/Vishwaas-AI`**.
3. Configure:
   - **Name:** `vishwaas-ai-backend`
   - **Region:** **Same region** as your existing PostgreSQL service
   - **Branch:** `main`
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3` (`.python-version` pins `3.12.8`)
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn run:app --bind 0.0.0.0:$PORT --workers 2 --threads 4 --timeout 90`
   - **Instance Type:** **Free**
4. Under **Environment Variables**, add:
   - `FLASK_ENV` = `production`
   - `AUTO_SEED_DATA` = `true`
   - `DATABASE_URL` = *(your URL ending in `/vishwaas_ai` from Step 1)*
   - `SECRET_KEY` = *(click Generate)*
   - `JWT_SECRET_KEY` = *(click Generate)*
   - `FRONTEND_URL` = `http://localhost:5173` *(we will update this right after Step 3)*
   - `GEMINI_API_KEY` = *(optional — leave blank to use built-in NLP/ML engine)*
5. Click **Deploy Web Service**.
6. Once live, open `https://<your-backend>.onrender.com/api/v1/health` -> verify `"database": "connected"`.

---

## Step 3: Deploy React Frontend (Free Static Site)

1. In Render Dashboard, click **New + -> Static Site**.
2. Connect GitHub repo **`sarthakkk001/Vishwaas-AI`**.
3. Configure:
   - **Name:** `vishwaas-ai-frontend`
   - **Branch:** `main`
   - **Root Directory:** `.` *(leave blank / repo root)*
   - **Build Command:** `cd frontend && npm install && npm run build`
   - **Publish Directory:** `frontend/dist`
4. Add **Environment Variable**:
   - `VITE_API_BASE_URL` = `https://<your-backend>.onrender.com` *(no trailing slash)*
5. Click **Create Static Site**.
6. Inside your Static Site -> **Redirects/Rewrites**, add SPA routing rule (also included in `frontend/public/_redirects`):
   - **Source:** `/*`
   - **Destination:** `/index.html`
   - **Action:** `Rewrite`

---

## Step 4: Connect CORS Between Frontend & Backend

1. Copy your deployed frontend URL (e.g., `https://vishwaas-ai-frontend.onrender.com`).
2. Go to **vishwaas-ai-backend -> Environment** and update:
   - `FRONTEND_URL` = `https://vishwaas-ai-frontend.onrender.com`
3. Render automatically redeploys the backend with the updated CORS origin.

---

## Post-Deploy Verification Checklist

- Open `https://<your-backend>.onrender.com/api/v1/health` -> confirm `"database": "connected"`.
- Open `https://<your-frontend>.onrender.com` -> verify it loads straight into the Senior Command Hub without login.
- Refresh nested routes (`/emergency`, `/academy`, `/trustcheck`, `/voice-saathi`) -> confirm SPA rewrite works with no 404.
- Run a TrustCheck message check and refresh the page -> confirm PostgreSQL persistence works.
