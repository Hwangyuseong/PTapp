from pydantic import BaseModel, Field
from typing import Optional
from datetime import date
from decimal import Decimal


class MemberCreate(BaseModel):
    user_id: Optional[str] = None
    trainer_id: str
    birth_date: Optional[date] = None
    gender: Optional[str] = None
    height: Optional[Decimal] = None
    current_weight: Optional[Decimal] = None
    target_weight: Optional[Decimal] = None
    body_fat_percentage: Optional[Decimal] = None
    skeletal_muscle_mass: Optional[Decimal] = None
    goal: Optional[str] = None
    health_notes: Optional[str] = None
    exercise_level: Optional[str] = None


class MemberUpdate(BaseModel):
    birth_date: Optional[date] = None
    gender: Optional[str] = None
    height: Optional[Decimal] = None
    current_weight: Optional[Decimal] = None
    target_weight: Optional[Decimal] = None
    body_fat_percentage: Optional[Decimal] = None
    skeletal_muscle_mass: Optional[Decimal] = None
    goal: Optional[str] = None
    health_notes: Optional[str] = None
    exercise_level: Optional[str] = None


class MemberResponse(BaseModel):
    id: str
    user_id: str
    trainer_id: str
    birth_date: Optional[date] = None
    gender: Optional[str] = None
    height: Optional[float] = None
    current_weight: Optional[float] = None
    target_weight: Optional[float] = None
    body_fat_percentage: Optional[float] = None
    skeletal_muscle_mass: Optional[float] = None
    goal: Optional[str] = None
    health_notes: Optional[str] = None
    exercise_level: Optional[str] = None
    registered_at: date
    # 회원권 정보 (join)
    user_name: Optional[str] = None
    user_phone: Optional[str] = None
    user_avatar: Optional[str] = None
    remaining_sessions: Optional[int] = None
    total_sessions: Optional[int] = None
    current_session: Optional[int] = None

    model_config = {"from_attributes": True}


class MemberWithStatsResponse(MemberResponse):
    attendance_rate: Optional[float] = None
    total_workouts: Optional[int] = None
    membership_end_date: Optional[date] = None
