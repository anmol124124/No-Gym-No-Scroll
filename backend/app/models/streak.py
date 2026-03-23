from pydantic import BaseModel
from typing import Optional
from datetime import datetime, date


class StreakResponse(BaseModel):
    id: str
    user_id: str
    current_streak: int = 0
    longest_streak: int = 0
    last_checkin_date: Optional[str] = None  # YYYY-MM-DD
    total_checkins: int = 0
    updated_at: datetime
