import os
import json
from typing import Optional
import firebase_admin
from firebase_admin import credentials, messaging
from app.config import settings

_firebase_initialized = False


def init_firebase():
    global _firebase_initialized
    if _firebase_initialized:
        return
    creds_path = settings.FIREBASE_CREDENTIALS_PATH
    if not os.path.exists(creds_path):
        print(f"Firebase credentials not found at {creds_path}. Push notifications disabled.")
        return
    try:
        cred = credentials.Certificate(creds_path)
        firebase_admin.initialize_app(cred)
        _firebase_initialized = True
        print("Firebase initialized successfully.")
    except Exception as e:
        print(f"Firebase init error: {e}")


def send_push_notification(fcm_token: str, title: str, body: str, data: Optional[dict] = None) -> bool:
    if not _firebase_initialized:
        print(f"[Mock FCM] To: {fcm_token[:20]}... | {title}: {body}")
        return True

    try:
        message = messaging.Message(
            notification=messaging.Notification(title=title, body=body),
            data=data or {},
            token=fcm_token,
            webpush=messaging.WebpushConfig(
                notification=messaging.WebpushNotification(
                    title=title,
                    body=body,
                    icon="/icons/icon-192x192.png",
                    badge="/icons/badge-72x72.png",
                ),
                fcm_options=messaging.WebpushFCMOptions(link="/"),
            ),
        )
        messaging.send(message)
        return True
    except Exception as e:
        print(f"FCM send error: {e}")
        return False


async def send_daily_reminders(db):
    """Send gym reminders to users whose gym_time matches current UTC hour:minute."""
    from datetime import datetime, timezone
    now = datetime.now(timezone.utc)
    current_time = now.strftime("%H:%M")

    cursor = db.users.find(
        {"gym_time": current_time, "fcm_token": {"$exists": True, "$ne": None}, "onboarded": True}
    )

    sent = 0
    async for user in cursor:
        fcm_token = user.get("fcm_token")
        name = user.get("name", "Champ")
        streak_doc = await db.streaks.find_one({"user_id": str(user["_id"])})
        streak = streak_doc.get("current_streak", 0) if streak_doc else 0

        if streak > 0:
            body = f"Day {streak + 1} of your streak! Keep it going. Stay consistent!"
        else:
            body = "It's gym time. Stay consistent!"

        send_push_notification(
            fcm_token=fcm_token,
            title="Time to hit the gym!",
            body=body,
            data={"type": "gym_reminder", "streak": str(streak)},
        )
        sent += 1

    return sent
