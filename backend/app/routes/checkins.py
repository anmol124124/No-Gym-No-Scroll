from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from datetime import datetime, timezone, date
from typing import Optional
from bson import ObjectId
import base64
import anthropic
from app.dependencies import get_current_user
from app.database import get_db
from app.services.streak_service import update_streak_after_checkin, get_or_create_streak
from app.services.image_service import upload_checkin_image
from app.services.notification_service import send_push_notification
from app.config import settings

router = APIRouter(prefix="/checkins", tags=["checkins"])

MAX_IMAGE_SIZE = 10 * 1024 * 1024  # 10 MB
REST_DAY_LIMIT_PER_WEEK = 2


def _week_key(d: date) -> str:
    iso_year, iso_week, _ = d.isocalendar()
    return f"{iso_year}-W{iso_week:02d}"


async def _freeze_info(db, user_id: str) -> dict:
    streak = await db.streaks.find_one({"user_id": user_id}) or {}
    total = streak.get("total_checkins", 0)
    earned = total // 10
    used = streak.get("freezes_used", 0)
    return {
        "available": max(0, earned - used),
        "earned": earned,
        "last_applied": streak.get("last_freeze_applied"),
    }


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_checkin(
    image: UploadFile = File(..., description="Live photo from camera"),
    latitude: float = Form(...),
    longitude: float = Form(...),
    accuracy: Optional[float] = Form(None),
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    user_id = current_user["id"]
    today = date.today()
    today_str = today.isoformat()

    existing = await db.checkins.find_one({"user_id": user_id, "date": today_str})
    if existing:
        raise HTTPException(status_code=400, detail="Already checked in today")

    if image.content_type not in ("image/jpeg", "image/png", "image/webp"):
        raise HTTPException(status_code=400, detail="Only JPEG, PNG, or WebP images allowed")

    image_bytes = await image.read()
    if len(image_bytes) > MAX_IMAGE_SIZE:
        raise HTTPException(status_code=400, detail="Image too large (max 10MB)")

    try:
        upload_result = await upload_checkin_image(image_bytes, user_id, today_str)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image upload failed: {str(e)}")

    now = datetime.now(timezone.utc)
    checkin_doc = {
        "user_id": user_id,
        "date": today_str,
        "image_url": upload_result["image_url"],
        "thumbnail_url": upload_result.get("thumbnail_url", ""),
        "location": {
            "latitude": latitude,
            "longitude": longitude,
            "accuracy": accuracy,
        },
        "created_at": now,
    }
    result = await db.checkins.insert_one(checkin_doc)

    streak = await update_streak_after_checkin(db, user_id, today)

    active_challenge = await db.challenges.find_one({"user_id": user_id, "status": "active"})
    if active_challenge:
        completed_days = active_challenge.get("completed_days", 0) + 1
        duration = active_challenge["duration_days"]
        new_status = "completed" if completed_days >= duration else "active"
        await db.challenges.update_one(
            {"_id": active_challenge["_id"]},
            {
                "$set": {
                    "completed_days": completed_days,
                    "status": new_status,
                    "updated_at": now,
                }
            },
        )

        fcm_token = current_user.get("fcm_token")
        if fcm_token and completed_days in (7, 14, 21, 30, 60):
            send_push_notification(
                fcm_token=fcm_token,
                title="Milestone reached!",
                body=f"You've completed {completed_days} days! Keep crushing it!",
                data={"type": "milestone", "days": str(completed_days)},
            )

    return {
        "id": str(result.inserted_id),
        "date": today_str,
        "image_url": upload_result["image_url"],
        "thumbnail_url": upload_result.get("thumbnail_url", ""),
        "location": {"latitude": latitude, "longitude": longitude},
        "streak": {
            "current": streak.get("current_streak", 0),
            "longest": streak.get("longest_streak", 0),
            "total": streak.get("total_checkins", 0),
        },
        "message": f"Day {streak.get('current_streak', 1)} checked in! Keep it up!",
    }


@router.get("/today")
async def get_today_checkin(current_user=Depends(get_current_user), db=Depends(get_db)):
    user_id = current_user["id"]
    today = date.today()
    today_str = today.isoformat()
    week = _week_key(today)

    checkin = await db.checkins.find_one({"user_id": user_id, "date": today_str})
    rest_day_doc = await db.rest_days.find_one({"user_id": user_id, "date": today_str})
    rest_days_this_week = await db.rest_days.count_documents({"user_id": user_id, "week": week})
    freeze = await _freeze_info(db, user_id)

    response = {
        "checked_in": bool(checkin),
        "date": today_str,
        "rest_day": bool(rest_day_doc),
        "rest_days_this_week": rest_days_this_week,
        "rest_day_limit": REST_DAY_LIMIT_PER_WEEK,
        "freeze": freeze,
    }

    if checkin:
        response.update({
            "image_url": checkin["image_url"],
            "thumbnail_url": checkin.get("thumbnail_url", ""),
            "created_at": checkin["created_at"].isoformat(),
        })

    return response


@router.post("/rest-day", status_code=201)
async def mark_rest_day(current_user=Depends(get_current_user), db=Depends(get_db)):
    user_id = current_user["id"]
    today = date.today()
    today_str = today.isoformat()
    week = _week_key(today)

    # Can't mark rest day if already checked in
    existing_checkin = await db.checkins.find_one({"user_id": user_id, "date": today_str})
    if existing_checkin:
        raise HTTPException(status_code=400, detail="Already checked in today — no rest day needed!")

    # Already marked today
    existing_rest = await db.rest_days.find_one({"user_id": user_id, "date": today_str})
    if existing_rest:
        raise HTTPException(status_code=400, detail="Rest day already marked for today")

    # Weekly limit
    week_count = await db.rest_days.count_documents({"user_id": user_id, "week": week})
    if week_count >= REST_DAY_LIMIT_PER_WEEK:
        raise HTTPException(
            status_code=400,
            detail=f"You've already used {REST_DAY_LIMIT_PER_WEEK} rest days this week",
        )

    await db.rest_days.insert_one({
        "user_id": user_id,
        "date": today_str,
        "week": week,
        "created_at": datetime.now(timezone.utc),
    })

    return {
        "message": "Rest day marked — enjoy your recovery!",
        "date": today_str,
        "rest_days_this_week": week_count + 1,
        "rest_day_limit": REST_DAY_LIMIT_PER_WEEK,
    }


@router.get("/history")
async def get_checkin_history(
    limit: int = 30,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    user_id = current_user["id"]
    cursor = db.checkins.find(
        {"user_id": user_id},
        sort=[("date", -1)],
        limit=limit,
    )
    checkins = []
    async for doc in cursor:
        checkins.append(
            {
                "id": str(doc["_id"]),
                "date": doc["date"],
                "image_url": doc["image_url"],
                "thumbnail_url": doc.get("thumbnail_url", ""),
                "location": doc.get("location", {}),
                "created_at": doc["created_at"].isoformat(),
            }
        )
    return {"checkins": checkins, "total": len(checkins)}


@router.post("/verify-photo")
async def verify_gym_photo(
    image: UploadFile = File(...),
    current_user=Depends(get_current_user),
):
    if not settings.ANTHROPIC_API_KEY:
        return {"is_gym": True, "reason": "Verification skipped (no API key)"}

    contents = await image.read()
    if len(contents) > MAX_IMAGE_SIZE:
        raise HTTPException(status_code=400, detail="Image too large")

    b64 = base64.standard_b64encode(contents).decode("utf-8")
    media_type = image.content_type or "image/jpeg"

    try:
        client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)
        msg = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=60,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image",
                            "source": {"type": "base64", "media_type": media_type, "data": b64},
                        },
                        {
                            "type": "text",
                            "text": (
                                "Look very carefully at this image. "
                                "Reply YES only if you can clearly see actual physical gym equipment in the photo — "
                                "such as dumbbells, barbells, weight plates, cable machines, squat racks, "
                                "leg press machines, benches, treadmills, or ellipticals. "
                                "Reply NO if the photo shows a phone, person without equipment, "
                                "home, street, food, selfie, or anything that is NOT a gym with visible equipment. "
                                "Be strict. If gym equipment is not clearly visible, reply NO. "
                                "Reply with exactly one word: YES or NO."
                            ),
                        },
                    ],
                }
            ],
        )
        answer = msg.content[0].text.strip().upper()
        is_gym = answer.startswith("YES")
        print(f"[GYM VERIFY] Claude answered: '{answer}' → is_gym={is_gym}")
        return {"is_gym": is_gym, "reason": answer}
    except Exception as e:
        print(f"[GYM VERIFY] ERROR — failing open: {str(e)}")
        return {"is_gym": True, "reason": f"Verification error: {str(e)}"}
