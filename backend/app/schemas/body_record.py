from pydantic import BaseModel
from typing import Optional
from datetime import date


class BodyRecordCreate(BaseModel):
    measurement_date: date
    weight: float
    body_fat_percentage: Optional[float] = None
    skeletal_muscle_mass: Optional[float] = None
    chest: Optional[float] = None
    waist: Optional[float] = None
    hip: Optional[float] = None
    arm_left: Optional[float] = None
    arm_right: Optional[float] = None
    thigh_left: Optional[float] = None
    thigh_right: Optional[float] = None
    front_photo_url: Optional[str] = None
    side_photo_url: Optional[str] = None
    back_photo_url: Optional[str] = None
    notes: Optional[str] = None


class BodyRecordResponse(BaseModel):
    id: str
    member_id: str
    measurement_date: date
    weight: float
    body_fat_percentage: Optional[float] = None
    skeletal_muscle_mass: Optional[float] = None
    chest: Optional[float] = None
    waist: Optional[float] = None
    hip: Optional[float] = None
    arm_left: Optional[float] = None
    arm_right: Optional[float] = None
    thigh_left: Optional[float] = None
    thigh_right: Optional[float] = None
    front_photo_url: Optional[str] = None
    side_photo_url: Optional[str] = None
    back_photo_url: Optional[str] = None
    notes: Optional[str] = None

    model_config = {"from_attributes": True}
