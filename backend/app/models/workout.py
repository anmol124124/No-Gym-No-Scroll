from pydantic import BaseModel
from typing import List, Optional


class SetLog(BaseModel):
    set_no: int
    weight_kg: Optional[float] = None   # None for bodyweight exercises
    reps: Optional[int] = None
    completed: bool = True


class ExerciseLog(BaseModel):
    exercise_id: str
    exercise_name: str
    sets: List[SetLog]


class WorkoutLogCreate(BaseModel):
    plan_id: str
    plan_name: str
    day_id: str
    day_name: str
    exercises: List[ExerciseLog]
    duration_minutes: Optional[int] = None
