from pydantic import BaseModel
from typing import Optional, List
from datetime import date, time


class TrainerAvailabilityCreate(BaseModel):
    day_of_week: int  # 0=월 ~ 6=일
    start_time: str   # "09:00"
    end_time: str      # "18:00"
    slot_duration_minutes: int = 60
    is_active: bool = True


class TrainerAvailabilityResponse(BaseModel):
    id: str
    trainer_id: str
    day_of_week: int
    start_time: str
    end_time: str
    slot_duration_minutes: int
    is_active: bool

    model_config = {"from_attributes": True}


class AvailableSlot(BaseModel):
    date: date
    start_time: str
    end_time: str
    is_available: bool


class ScheduleCreate(BaseModel):
    member_id: str
    schedule_date: date
    start_time: str
    end_time: str
    type: str = "pt"
    notes: Optional[str] = None


class ScheduleUpdate(BaseModel):
    schedule_date: Optional[date] = None
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    type: Optional[str] = None
    status: Optional[str] = None
    notes: Optional[str] = None


class ScheduleResponse(BaseModel):
    id: str
    trainer_id: str
    member_id: str
    schedule_date: date
    start_time: str
    end_time: str
    type: str
    status: str
    notes: Optional[str] = None
    member_name: Optional[str] = None

    model_config = {"from_attributes": True}
