from fastapi import APIRouter, Depends, HTTPException
from app.dependencies import get_current_user
from app.database import get_db
from app.services.notification_service import send_push_notification
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/notifications", tags=["notifications"])


class TestNotificationRequest(BaseModel):
    title: Optional[str] = "Test from GymStreak"
    body: Optional[str] = "Push notifications are working!"


@router.post("/test")
async def send_test_notification(
    data: TestNotificationRequest,
    current_user=Depends(get_current_user),
):
    fcm_token = current_user.get("fcm_token")
    if not fcm_token:
        raise HTTPException(status_code=400, detail="No FCM token registered. Enable notifications first.")
    success = send_push_notification(
        fcm_token=fcm_token,
        title=data.title,
        body=data.body,
        data={"type": "test"},
    )
    if not success:
        raise HTTPException(status_code=500, detail="Failed to send notification")
    return {"message": "Test notification sent"}


@router.post("/trigger-reminders")
async def trigger_reminders(
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    """Manual trigger for daily reminders (for testing or cron job endpoint)."""
    from app.services.notification_service import send_daily_reminders
    sent = await send_daily_reminders(db)
    return {"message": f"Sent {sent} reminder(s)"}
