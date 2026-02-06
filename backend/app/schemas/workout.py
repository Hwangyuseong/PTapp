from pydantic import BaseModel
from typing import Optional, List
from datetime import date, time
from decimal import Decimal


class ExerciseCreate(BaseModel):
    name: str
    category: Optional[str] = None
    description: Optional[str] = None
    video_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    is_public: bool = False


class ExerciseResponse(BaseModel):
    id: str
    name: str
    category: Optional[str] = None
    description: Optional[str] = None
    video_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    is_public: bool

    model_config = {"from_attributes": True}


class WorkoutExerciseCreate(BaseModel):
    exercise_id: str
    order_index: int
    sets: int
    reps: Optional[int] = None
    duration_seconds: Optional[int] = None
    weight: Optional[float] = None
    rest_seconds: Optional[int] = None
    notes: Optional[str] = None


class WorkoutExerciseResponse(BaseModel):
    id: str
    exercise_id: str
    order_index: int
    sets: int
    reps: Optional[int] = None
    duration_seconds: Optional[int] = None
    weight: Optional[float] = None
    rest_seconds: Optional[int] = None
    notes: Optional[str] = None
    exercise: Optional[ExerciseResponse] = None

    model_config = {"from_attributes": True}


class WorkoutProgramCreate(BaseModel):
    member_id: str
    title: str
    description: Optional[str] = None
    target_date: Optional[date] = None
    week_number: Optional[int] = None
    is_template: bool = False
    exercises: List[WorkoutExerciseCreate] = []


class WorkoutProgramResponse(BaseModel):
    id: str
    member_id: str
    trainer_id: str
    title: str
    description: Optional[str] = None
    target_date: Optional[date] = None
    week_number: Optional[int] = None
    is_template: bool
    exercises: List[WorkoutExerciseResponse] = []

    model_config = {"from_attributes": True}


class WorkoutRecordCreate(BaseModel):
    member_id: str
    program_id: Optional[str] = None
    workout_date: date
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    total_duration_minutes: Optional[int] = None
    condition: Optional[int] = None
    notes: Optional[str] = None


class SetRecordCreate(BaseModel):
    workout_exercise_id: str
    set_number: int
    reps_completed: Optional[int] = None
    weight_used: Optional[float] = None
    duration_seconds: Optional[int] = None
    is_completed: bool = True
    notes: Optional[str] = None


class SetRecordResponse(BaseModel):
    id: str
    workout_exercise_id: str
    set_number: int
    reps_completed: Optional[int] = None
    weight_used: Optional[float] = None
    duration_seconds: Optional[int] = None
    is_completed: bool
    notes: Optional[str] = None

    model_config = {"from_attributes": True}


class WorkoutRecordResponse(BaseModel):
    id: str
    member_id: str
    program_id: Optional[str] = None
    workout_date: date
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    total_duration_minutes: Optional[int] = None
    condition: Optional[int] = None
    notes: Optional[str] = None
    is_completed: bool
    set_records: List[SetRecordResponse] = []

    model_config = {"from_attributes": True}
