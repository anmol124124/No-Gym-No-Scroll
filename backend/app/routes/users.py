from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime, timezone
from app.models.user import OnboardingData, WeightUpdate, FCMTokenUpdate, UserResponse
from app.dependencies import get_current_user
from app.database import get_db

router = APIRouter(prefix="/users", tags=["users"])


def calculate_bmi(weight_kg: float, height_cm: float) -> float:
    height_m = height_cm / 100
    return round(weight_kg / (height_m ** 2), 1)


def assign_goal(bmi: float) -> str:
    if bmi < 18.5:
        return "gain_weight"
    elif bmi < 25.0:
        return "maintain"
    else:
        return "lose_weight"


@router.get("/me")
async def get_profile(current_user=Depends(get_current_user), db=Depends(get_db)):
    from app.services.streak_service import get_or_create_streak
    user_id = current_user["id"]
    streak = await get_or_create_streak(db, user_id)

    return {
        "id": user_id,
        "name": current_user["name"],
        "email": current_user["email"],
        "height_cm": current_user.get("height_cm"),
        "weight_kg": current_user.get("weight_kg"),
        "bmi": current_user.get("bmi"),
        "goal": current_user.get("goal"),
        "gym_time": current_user.get("gym_time"),
        "timezone": current_user.get("timezone", "UTC"),
        "gender": current_user.get("gender", "male"),
        "onboarded": current_user.get("onboarded", False),
        "created_at": current_user["created_at"],
        "streak": {
            "current": streak.get("current_streak", 0),
            "longest": streak.get("longest_streak", 0),
            "total": streak.get("total_checkins", 0),
            "last_checkin": streak.get("last_checkin_date"),
        },
    }


@router.post("/onboarding")
async def complete_onboarding(
    data: OnboardingData,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    user_id = current_user["id"]
    bmi = calculate_bmi(data.weight_kg, data.height_cm)
    goal = assign_goal(bmi)

    await db.users.update_one(
        {"_id": current_user["_id"]},
        {
            "$set": {
                "height_cm": data.height_cm,
                "weight_kg": data.weight_kg,
                "bmi": bmi,
                "goal": goal,
                "gym_time": data.gym_time,
                "timezone": data.timezone,
                "onboarded": True,
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )

    # Log initial weight
    await db.weight_history.insert_one(
        {
            "user_id": user_id,
            "weight_kg": data.weight_kg,
            "recorded_at": datetime.now(timezone.utc),
        }
    )

    return {
        "message": "Onboarding complete",
        "bmi": bmi,
        "goal": goal,
        "goal_label": {
            "gain_weight": "Gain Weight",
            "lose_weight": "Lose Weight",
            "maintain": "Maintain Weight",
        }[goal],
    }


@router.put("/weight")
async def update_weight(
    data: WeightUpdate,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    user_id = current_user["id"]
    height_cm = current_user.get("height_cm")
    if not height_cm:
        raise HTTPException(status_code=400, detail="Complete onboarding first")

    bmi = calculate_bmi(data.weight_kg, height_cm)
    goal = assign_goal(bmi)

    await db.users.update_one(
        {"_id": current_user["_id"]},
        {
            "$set": {
                "weight_kg": data.weight_kg,
                "bmi": bmi,
                "goal": goal,
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )

    await db.weight_history.insert_one(
        {
            "user_id": user_id,
            "weight_kg": data.weight_kg,
            "bmi": bmi,
            "recorded_at": datetime.now(timezone.utc),
        }
    )

    return {"message": "Weight updated", "bmi": bmi, "goal": goal}


@router.get("/weight-history")
async def get_weight_history(current_user=Depends(get_current_user), db=Depends(get_db)):
    user_id = current_user["id"]
    cursor = db.weight_history.find(
        {"user_id": user_id}, sort=[("recorded_at", -1)], limit=20
    )
    history = []
    async for doc in cursor:
        history.append(
            {
                "weight_kg": doc["weight_kg"],
                "bmi": doc.get("bmi"),
                "recorded_at": doc["recorded_at"].isoformat(),
            }
        )
    return {"history": list(reversed(history))}


@router.put("/fcm-token")
async def update_fcm_token(
    data: FCMTokenUpdate,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"fcm_token": data.fcm_token, "updated_at": datetime.now(timezone.utc)}},
    )
    return {"message": "FCM token updated"}
