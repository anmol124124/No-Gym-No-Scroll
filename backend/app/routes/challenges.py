from fastapi import APIRouter, Depends, HTTPException, status
from datetime import datetime, timezone, date, timedelta
from bson import ObjectId
from app.models.challenge import ChallengeCreate
from app.dependencies import get_current_user
from app.database import get_db

router = APIRouter(prefix="/challenges", tags=["challenges"])


@router.post("/", status_code=status.HTTP_201_CREATED)
async def start_challenge(
    data: ChallengeCreate,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    user_id = current_user["id"]

    # Check for active challenge
    active = await db.challenges.find_one({"user_id": user_id, "status": "active"})
    if active:
        raise HTTPException(
            status_code=400,
            detail="You already have an active challenge. Complete or abandon it first.",
        )

    today = date.today()
    end_date = today + timedelta(days=data.duration_days - 1)
    now = datetime.now(timezone.utc)

    doc = {
        "user_id": user_id,
        "duration_days": data.duration_days,
        "start_date": today.isoformat(),
        "end_date": end_date.isoformat(),
        "completed_days": 0,
        "status": "active",
        "created_at": now,
        "updated_at": now,
    }
    result = await db.challenges.insert_one(doc)
    return {
        "id": str(result.inserted_id),
        "duration_days": data.duration_days,
        "start_date": today.isoformat(),
        "end_date": end_date.isoformat(),
        "completed_days": 0,
        "current_day": 1,
        "status": "active",
        "message": f"{data.duration_days}-day challenge started! Let's go!",
    }


@router.get("/active")
async def get_active_challenge(current_user=Depends(get_current_user), db=Depends(get_db)):
    user_id = current_user["id"]
    challenge = await db.challenges.find_one({"user_id": user_id, "status": "active"})
    if not challenge:
        return {"active": False}

    today = date.today()
    start = date.fromisoformat(challenge["start_date"])
    current_day = min((today - start).days + 1, challenge["duration_days"])

    # Auto-fail if end_date passed and not completed
    end = date.fromisoformat(challenge["end_date"])
    if today > end and challenge["status"] == "active":
        await db.challenges.update_one(
            {"_id": challenge["_id"]},
            {"$set": {"status": "failed", "updated_at": datetime.now(timezone.utc)}},
        )
        return {"active": False, "last_failed": {"duration_days": challenge["duration_days"]}}

    return {
        "active": True,
        "id": str(challenge["_id"]),
        "duration_days": challenge["duration_days"],
        "start_date": challenge["start_date"],
        "end_date": challenge["end_date"],
        "completed_days": challenge["completed_days"],
        "current_day": current_day,
        "status": challenge["status"],
        "progress_pct": round((challenge["completed_days"] / challenge["duration_days"]) * 100),
    }


@router.get("/history")
async def get_challenge_history(current_user=Depends(get_current_user), db=Depends(get_db)):
    user_id = current_user["id"]
    cursor = db.challenges.find({"user_id": user_id}, sort=[("created_at", -1)], limit=10)
    challenges = []
    async for doc in cursor:
        today = date.today()
        start = date.fromisoformat(doc["start_date"])
        current_day = min((today - start).days + 1, doc["duration_days"])
        challenges.append(
            {
                "id": str(doc["_id"]),
                "duration_days": doc["duration_days"],
                "start_date": doc["start_date"],
                "end_date": doc["end_date"],
                "completed_days": doc["completed_days"],
                "current_day": current_day,
                "status": doc["status"],
            }
        )
    return {"challenges": challenges}


@router.delete("/active")
async def abandon_challenge(current_user=Depends(get_current_user), db=Depends(get_db)):
    user_id = current_user["id"]
    result = await db.challenges.update_one(
        {"user_id": user_id, "status": "active"},
        {"$set": {"status": "failed", "updated_at": datetime.now(timezone.utc)}},
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="No active challenge found")
    return {"message": "Challenge abandoned"}
