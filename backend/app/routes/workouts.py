from fastapi import APIRouter, Depends
from datetime import datetime, timezone
from app.models.workout import WorkoutLogCreate
from app.dependencies import get_current_user
from app.database import get_db

router = APIRouter(prefix="/workouts", tags=["workouts"])


@router.post("/", status_code=201)
async def log_workout(
    data: WorkoutLogCreate,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    user_id = current_user["id"]
    now = datetime.now(timezone.utc)

    doc = {
        "user_id": user_id,
        "plan_id": data.plan_id,
        "plan_name": data.plan_name,
        "day_id": data.day_id,
        "day_name": data.day_name,
        "exercises": [
            {
                "exercise_id": ex.exercise_id,
                "exercise_name": ex.exercise_name,
                "sets": [
                    {
                        "set_no": s.set_no,
                        "weight_kg": s.weight_kg,
                        "reps": s.reps,
                        "completed": s.completed,
                    }
                    for s in ex.sets
                ],
            }
            for ex in data.exercises
        ],
        "duration_minutes": data.duration_minutes,
        "logged_at": now,
    }

    result = await db.workout_logs.insert_one(doc)
    return {"id": str(result.inserted_id), "message": "Workout logged"}


@router.get("/last/{plan_id}/{day_id}")
async def get_last_session(
    plan_id: str,
    day_id: str,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    """Return the most recent log for this plan+day combo."""
    user_id = current_user["id"]
    doc = await db.workout_logs.find_one(
        {"user_id": user_id, "plan_id": plan_id, "day_id": day_id},
        sort=[("logged_at", -1)],
    )
    if not doc:
        return {"found": False, "exercises": []}

    return {
        "found": True,
        "logged_at": doc["logged_at"].isoformat(),
        "duration_minutes": doc.get("duration_minutes"),
        "exercises": doc["exercises"],
    }


@router.get("/history")
async def get_workout_history(
    limit: int = 20,
    current_user=Depends(get_current_user),
    db=Depends(get_db),
):
    user_id = current_user["id"]
    cursor = db.workout_logs.find(
        {"user_id": user_id},
        sort=[("logged_at", -1)],
        limit=limit,
    )
    history = []
    async for doc in cursor:
        total_sets = sum(len(ex["sets"]) for ex in doc["exercises"])
        history.append({
            "id": str(doc["_id"]),
            "plan_name": doc["plan_name"],
            "day_name": doc["day_name"],
            "exercises_count": len(doc["exercises"]),
            "total_sets": total_sets,
            "duration_minutes": doc.get("duration_minutes"),
            "logged_at": doc["logged_at"].isoformat(),
        })
    return {"history": history}
