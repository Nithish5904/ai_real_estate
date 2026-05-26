# 🏡 EstateIQ — AI-Powered Property Valuation Platform

A full-stack web application that predicts property prices in India using
machine learning. Modern, light, glass-and-gradient UI with **JWT
authentication**, **per-user prediction history**, and **market insights**.

> **Backend:** FastAPI · SQLAlchemy · SQLite · bcrypt · JWT · scikit-learn · Random Forest
> **Frontend:** React 18 · Vite · TailwindCSS · Recharts · Framer Motion · React Router
> **ML:** RandomForest pipeline (one-hot location + scaled numerics) → `models/model.pkl`
> **Champion:** R² 0.97 on a 5,000-row synthetic-but-realistic dataset

![python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square)
![fastapi](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square)
![react](https://img.shields.io/badge/Frontend-React%2018-61DAFB?style=flat-square)
![tailwind](https://img.shields.io/badge/UI-TailwindCSS-38BDF8?style=flat-square)
![sqlite](https://img.shields.io/badge/DB-SQLite-003B57?style=flat-square)
![docker](https://img.shields.io/badge/Deploy-Docker-2496ED?style=flat-square)

---

## ✨ Features

### Authentication
- **Signup / Login / Logout** with bcrypt-hashed passwords
- **JWT sessions** (HS256, 24-hour TTL by default)
- Token persisted in `localStorage`, validated via `/api/v1/auth/me` on every page load
- Protected routes (`/dashboard`, `/predict`, `/profile`)

### UI / UX
- **Modern light theme** with white surfaces, indigo→violet gradients
- Card-based layouts, smooth hover effects, rounded corners, soft shadows
- Smooth Framer Motion **page transitions** and **fade-up** animations
- **Fully responsive**: mobile drawer nav, fluid grids, stacked cards
- Loading shimmers, friendly error states, password-strength meter

### Machine learning
- Synthetic dataset of **5,000 listings** across 20 real Indian neighborhoods
- Random Forest pipeline: `OneHotEncoder(location)` + `StandardScaler(numerics)` + `RFRegressor(300)`
- Persisted to `models/model.pkl` plus `models/model_meta.json` (metrics + locations)
- Per-prediction confidence range derived from test-set RMSE

### Pages
| Route | Auth | Description |
|-------|------|-------------|
| `/`          | public  | Landing — hero, features, how-it-works, CTA |
| `/login`     | public  | Login form |
| `/signup`    | public  | Signup form with password strength meter |
| `/insights`  | public  | Market trends, by-location, by-BHK, "best to invest" |
| `/dashboard` | private | Welcome, KPIs, trend chart, recent predictions |
| `/predict`   | private | Form + animated result card (price, range, ₹/sqft) |
| `/profile`   | private | Account info + full prediction history |

### DevOps
- Per-service `Dockerfile` (Python 3.11-slim · Node 20-alpine + nginx)
- `docker-compose.yml` with healthcheck and dependency wiring
- nginx in the frontend image **reverse-proxies `/api` and `/health`** to the backend container
- **GitHub Actions CI**: backend tests, frontend build, Docker image builds

---

## 📁 Project structure

```
ai_real_estate/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI entry point
│   │   ├── core/
│   │   │   ├── config.py            # Pydantic settings (env-driven)
│   │   │   ├── database.py          # SQLAlchemy engine + session
│   │   │   ├── security.py          # bcrypt + JWT helpers
│   │   │   └── logging.py
│   │   ├── api/
│   │   │   ├── auth.py              # /signup, /login, /me
│   │   │   ├── predict.py           # /predict, /predict/locations, /history
│   │   │   ├── insights.py          # /summary, /by-location, /trend, ...
│   │   │   └── deps.py              # current_user dependency
│   │   ├── models/
│   │   │   ├── user.py              # SQLAlchemy User model
│   │   │   └── prediction.py        # SQLAlchemy Prediction model
│   │   ├── schemas/                 # Pydantic request/response models
│   │   └── ml/
│   │       ├── dataset.py           # Synthetic dataset generator
│   │       ├── train.py             # Trains and persists model.pkl
│   │       └── predictor.py         # Singleton prediction service
│   ├── tests/test_api.py            # 6 end-to-end pytest tests
│   ├── Dockerfile
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── main.jsx                 # Entry + AuthProvider + Router
│   │   ├── App.jsx                  # Routes (with ProtectedRoute)
│   │   ├── index.css                # Tailwind + light theme
│   │   ├── api/client.js            # Axios with bearer-token interceptor
│   │   ├── auth/AuthContext.jsx     # Login / signup / logout / bootstrap
│   │   ├── components/              # Navbar, Footer, ProtectedRoute, Loader, Logo
│   │   ├── pages/                   # Home, Login, Signup, Dashboard, Predict, Insights, Profile, NotFound
│   │   └── utils/format.js          # ₹ Lakh/Crore formatting
│   ├── public/favicon.svg
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── nginx.conf                   # SPA + /api proxy for the Docker image
│   ├── package.json
│   └── Dockerfile
├── models/                          # model.pkl + model_meta.json (committed)
├── data/                            # listings.csv + app.db (DB ignored by git)
├── .github/workflows/ci.yml
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 🪟 Run on Windows (step-by-step)

### Prerequisites

- **Python 3.11+** ([download](https://www.python.org/downloads/windows/))
  - During install, **check** "Add Python to PATH"
- **Node.js 20+** ([download](https://nodejs.org/en/download))
- **Git for Windows** (optional, for `git clone`)

> Use **PowerShell** (or **Windows Terminal**) for the commands below.

### 1) Clone the repository

```powershell
git clone https://github.com/Nithish5904/ai_real_estate.git
cd ai_real_estate
```

### 2) Backend — set up Python virtual environment

```powershell
# Create and activate a virtual environment
python -m venv .venv
.venv\Scripts\Activate.ps1

# If PowerShell blocks the activation script, run this once (per machine):
#   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned

# Install backend dependencies
pip install --upgrade pip
pip install -r backend\requirements.txt
```

### 3) Train the ML model (one-time)

This generates `data\listings.csv` and `models\model.pkl`:

```powershell
$env:PYTHONPATH = "backend"
python -m app.ml.train
```

You should see logs ending with `R2=0.97...  Saved model to ...\models\model.pkl`.

### 4) Start the backend

In the **same** terminal:

```powershell
# Optional: set a strong secret key
$env:APP_SECRET_KEY = "replace-this-with-a-random-64-char-string"

uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port 8000 --reload
```

The API now runs at **http://localhost:8000** — interactive docs at
**http://localhost:8000/api/docs**.

### 5) Start the frontend

Open a **second** PowerShell window (don't close the first one):

```powershell
cd ai_real_estate\frontend
npm install
npm run dev
```

The app opens at **http://localhost:5173**. The Vite dev server proxies `/api`
and `/health` to the backend automatically — nothing else to configure.

### 6) Use the app

1. Click **Get started** on the homepage.
2. Sign up with any email + a password (≥6 chars).
3. You'll land on **/dashboard**. Click **New Prediction**.
4. Choose a location, set area / BHK / bathrooms, click **Predict Price**.
5. Visit **/profile** to see your full prediction history.

### Stopping the app

- In each terminal, press <kbd>Ctrl</kbd>+<kbd>C</kbd>.
- To leave the virtual environment: `deactivate`.

---

## 🐧 Run on macOS / Linux

```bash
# Backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r backend/requirements.txt
PYTHONPATH=backend python -m app.ml.train
PYTHONPATH=backend uvicorn app.main:app --port 8000 --reload

# Frontend (new terminal)
cd frontend && npm install && npm run dev
```

---

## 🐳 Run with Docker

```bash
docker compose up --build
```

- Frontend: <http://localhost:5173>
- Backend:  <http://localhost:8000/api/docs>

The `models/` and `data/` folders are mounted into the backend container.
**Train first locally** (step 3 above), or call `POST /api/v1/auth/signup` and
then run `python -m app.ml.train` inside the container.

---

## 🛰️ API reference

Base URL: **`http://localhost:8000/api/v1`**

### Auth
| Method | Path                | Auth | Description                         |
|--------|---------------------|------|-------------------------------------|
| POST   | `/auth/signup`      | —    | Create account, returns JWT         |
| POST   | `/auth/login`       | —    | Log in, returns JWT                 |
| GET    | `/auth/me`          | ✅   | Current user                        |

### Predictions (require Bearer token)
| Method | Path                       | Description                          |
|--------|----------------------------|--------------------------------------|
| POST   | `/predict`                 | Predict price + persist to history   |
| GET    | `/predict/locations`       | List of supported locations          |
| GET    | `/predict/history?limit=`  | Current user's prediction history    |

### Insights (public)
| Method | Path                              | Description                         |
|--------|-----------------------------------|-------------------------------------|
| GET    | `/insights/summary`               | Top-level KPIs                      |
| GET    | `/insights/by-location?top_n=`    | Median price per location           |
| GET    | `/insights/by-bhk`                | Median price by bedroom count       |
| GET    | `/insights/trend?months=`         | 12-month price/sqft trend (synth.)  |
| GET    | `/insights/best-investments`      | Top "best to invest" suggestions    |

### Example: signup → predict

```bash
# 1. Signup
TOKEN=$(curl -s -X POST http://localhost:8000/api/v1/auth/signup \
  -H 'Content-Type: application/json' \
  -d '{"name":"Demo","email":"demo@example.com","password":"demo-pass-123"}' \
  | python -c "import sys,json;print(json.load(sys.stdin)['access_token'])")

# 2. Predict
curl -X POST http://localhost:8000/api/v1/predict \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"location":"Whitefield","area_sqft":1200,"bedrooms":3,"bathrooms":2}'
```

Response:

```json
{
  "predicted_price": 10130911.0,
  "price_low": 8843005.0,
  "price_high": 11418817.0,
  "price_per_sqft": 8442.43,
  "currency": "INR",
  "location": "Whitefield",
  "area_sqft": 1200.0,
  "bedrooms": 3,
  "bathrooms": 2
}
```

---

## ✅ Tests

```bash
PYTHONPATH=backend python -m pytest backend/tests -q
# 6 passed
```

The test suite covers:
- Health probe
- Signup → duplicate signup → login → wrong password → `/me`
- Predict (auth required, happy path, validation)
- Insights endpoints (summary, by-location, by-bhk, best-investments)

---

## ⚙️ Configuration

Backend reads environment variables prefixed with `APP_` (see `backend/.env.example`).

| Variable                          | Default                     | Description                                |
|-----------------------------------|-----------------------------|--------------------------------------------|
| `APP_SECRET_KEY`                  | dev-only fallback           | **Set this in production** (≥64 chars)    |
| `APP_ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` (24h)                | JWT TTL                                   |
| `APP_DEBUG`                       | `false`                     | Verbose logs                               |
| `APP_DB_URL`                      | `sqlite:///data/app.db`     | DB connection (Postgres URL works too)     |
| `APP_CORS_ORIGINS`                | dev hosts                   | JSON array of allowed origins              |

To switch to PostgreSQL:

```env
APP_DB_URL=postgresql+psycopg2://user:pass@localhost:5432/estateiq
```

(Then `pip install psycopg2-binary` in your environment.)

---

## 🎨 Design system

- **Brand palette:** indigo `#6366F1` → violet `#8B5CF6` → purple `#A855F7`
- **Surface:** `#FFFFFF` cards on `#FAFBFF` page background
- **Typography:** Inter (body) · Plus Jakarta Sans (display)
- **Shadows:** soft layered indigo-tinted shadows (`shadow-soft`, `shadow-card`, `shadow-glow`)
- **Radii:** 1rem cards, 0.75rem inputs, full-pill chips and counters

---

## 📄 License

This project is provided for educational and demonstration purposes.
Predictions are model-based estimates and should not be used as financial,
legal, or real-estate advice.
