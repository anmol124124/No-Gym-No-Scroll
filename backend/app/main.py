import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger

from app.config import settings
from app.database import connect_db, close_db, get_db
from app.routes import auth, users, checkins, challenges, notifications, workouts
from app.services.notification_service import init_firebase, send_daily_reminders
from app.services.streak_service import check_and_reset_broken_streaks

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "uploads")

scheduler = AsyncIOScheduler()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_db()
    init_firebase()

    db = get_db()

    # Schedule daily streak reset at midnight UTC
    scheduler.add_job(
        check_and_reset_broken_streaks,
        CronTrigger(hour=0, minute=1),
        args=[db],
        id="streak_reset",
        replace_existing=True,
    )

    # Schedule gym reminders every minute (checks user gym_time internally)
    scheduler.add_job(
        send_daily_reminders,
        CronTrigger(minute="*"),
        args=[db],
        id="gym_reminders",
        replace_existing=True,
    )

    scheduler.start()
    print("Scheduler started")

    yield

    # Shutdown
    scheduler.shutdown()
    await close_db()


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="GymStreak — Track your gym consistency",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve local uploads (used when Cloudinary is not configured)
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Mount routers
app.include_router(auth.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")
app.include_router(checkins.router, prefix="/api/v1")
app.include_router(challenges.router, prefix="/api/v1")
app.include_router(notifications.router, prefix="/api/v1")
app.include_router(workouts.router, prefix="/api/v1")


@app.get("/")
async def root():
    return {"message": f"{settings.APP_NAME} API is running", "version": "1.0.0"}


@app.get("/health")
async def health():
    return {"status": "ok", "app": settings.APP_NAME}
