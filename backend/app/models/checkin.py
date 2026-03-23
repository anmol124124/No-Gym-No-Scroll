from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, date


class CheckinLocation(BaseModel):
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    accuracy: Optional[float] = None


class CheckinCreate(BaseModel):
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    accuracy: Optional[float] = None


class CheckinResponse(BaseModel):
    id: str
    user_id: str
    date: str  # YYYY-MM-DD
    image_url: str
    thumbnail_url: Optional[str] = None
    location: CheckinLocation
    created_at: datetime
    streak_count: int = 0
