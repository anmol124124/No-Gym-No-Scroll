# GymStreak — Gym Consistency Tracker PWA

A full-stack Progressive Web App to help users maintain gym consistency through daily photo check-ins, streaks, and challenges.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + TailwindCSS (PWA) |
| Backend | Python FastAPI |
| Database | MongoDB (Motor async driver) |
| Push Notifications | Firebase Cloud Messaging |
| Image Storage | Cloudinary |
| Auth | JWT (access + refresh tokens) |
| Containerization | Docker + Docker Compose |

---

## Features

- **JWT Auth** — Signup/login with auto token refresh
- **BMI-based goal assignment** — Underweight/Normal/Overweight → auto goal
- **Daily check-in** — Live camera only (no gallery), GPS location capture
- **Streak system** — Auto-increment on consecutive days, reset on miss
- **Challenge system** — 30-day or 60-day challenges with progress tracking
- **Push notifications** — Daily gym reminders via Firebase (scheduled per user's gym_time)
- **Weight tracking** — Weekly weigh-in with BMI recalculation + progress chart
- **Offline support** — Service worker caching via Workbox
- **Installable PWA** — Full manifest + service worker

---

## Quick Start (Docker Compose)

### 1. Clone and configure

```bash
cd gym-streak

# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your Cloudinary and Firebase credentials

# Frontend
cp frontend/.env.example frontend/.env
# Edit frontend/.env with your Firebase web config
```

### 2. Add Firebase credentials

- Download your Firebase Admin SDK service account JSON from Firebase Console
- Place it at: `backend/firebase-credentials.json`

### 3. Run everything

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

## Local Development

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env

uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with VITE_API_URL and Firebase config

npm run dev
```

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `MONGODB_URL` | MongoDB connection string |
| `DB_NAME` | Database name (default: `gymstreak`) |
| `SECRET_KEY` | JWT signing key (change in production!) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `FIREBASE_CREDENTIALS_PATH` | Path to Firebase service account JSON |
| `FRONTEND_URL` | Frontend origin for CORS |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API URL |
| `VITE_FIREBASE_API_KEY` | Firebase web API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Firebase app ID |
| `VITE_FIREBASE_VAPID_KEY` | Firebase VAPID key (for push) |

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/signup` | Create account |
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/refresh` | Refresh JWT tokens |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/users/me` | Get profile + streak |
| POST | `/api/v1/users/onboarding` | Complete onboarding (height/weight/time) |
| PUT | `/api/v1/users/weight` | Update weight |
| GET | `/api/v1/users/weight-history` | Weight history |
| PUT | `/api/v1/users/fcm-token` | Register push token |

### Check-ins
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/checkins/` | Create check-in (multipart: image + location) |
| GET | `/api/v1/checkins/today` | Today's check-in status |
| GET | `/api/v1/checkins/history` | Check-in history |

### Challenges
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/challenges/` | Start 30 or 60 day challenge |
| GET | `/api/v1/challenges/active` | Active challenge status |
| GET | `/api/v1/challenges/history` | All challenges |
| DELETE | `/api/v1/challenges/active` | Abandon challenge |

---

## MongoDB Collections

```
gymstreak/
├── users          — profile, BMI, goal, gym_time, fcm_token
├── checkins       — date, image_url, location, user_id
├── streaks        — current_streak, longest_streak, last_checkin_date
├── challenges     — duration, start/end date, completed_days, status
└── weight_history — weight_kg, bmi, recorded_at
```

---

## Firebase Setup

1. Create a Firebase project at console.firebase.google.com
2. Enable **Cloud Messaging**
3. Add a **Web App** → copy the config to `frontend/.env`
4. Generate a **VAPID key** (Project Settings → Cloud Messaging → Web Push certificates)
5. Generate a **Service Account** key → download JSON → place at `backend/firebase-credentials.json`

---

## Cloudinary Setup

1. Create a free account at cloudinary.com
2. Copy Cloud Name, API Key, API Secret to `backend/.env`
3. Check-in photos are stored under `gymstreak/checkins/{user_id}/{date}`

---

## Production Notes

- Set a strong `SECRET_KEY` in backend `.env`
- Use HTTPS — required for PWA install + camera + geolocation
- Configure MongoDB with authentication for production
- The scheduler runs in-process; for high scale, move to Celery + Redis
- Push notifications require the `firebase-messaging-sw.js` to be served from the root
