from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Literal
from datetime import datetime


class UserSignup(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)
    gender: Literal["male", "female"] = "male"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class OnboardingData(BaseModel):
    height_cm: float = Field(..., gt=50, lt=300, description="Height in centimeters")
    weight_kg: float = Field(..., gt=20, lt=500, description="Weight in kilograms")
    gym_time: str = Field(..., pattern=r"^\d{2}:\d{2}$", description="Preferred gym time HH:MM")
    timezone: str = Field(default="UTC")


class WeightUpdate(BaseModel):
    weight_kg: float = Field(..., gt=20, lt=500)


class FCMTokenUpdate(BaseModel):
    fcm_token: str


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    height_cm: Optional[float] = None
    weight_kg: Optional[float] = None
    bmi: Optional[float] = None
    goal: Optional[Literal["gain_weight", "lose_weight", "maintain"]] = None
    gym_time: Optional[str] = None
    timezone: str = "UTC"
    onboarded: bool = False
    created_at: datetime
