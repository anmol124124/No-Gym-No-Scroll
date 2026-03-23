from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime, date


class ChallengeCreate(BaseModel):
    duration_days: Literal[30, 60] = Field(..., description="Challenge duration: 30 or 60 days")


class ChallengeResponse(BaseModel):
    id: str
    user_id: str
    duration_days: int
    start_date: str   # YYYY-MM-DD
    end_date: str     # YYYY-MM-DD
    current_day: int
    completed_days: int
    status: Literal["active", "completed", "failed"]
    created_at: datetime
    updated_at: datetime
