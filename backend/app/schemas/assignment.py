from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime


class AssignmentCreate(BaseModel):
    member_id: str
    title: str
    description: Optional[str] = None
    video_url: Optional[str] = None
    image_url: Optional[str] = None
    due_date: Optional[date] = None


class AssignmentResponse(BaseModel):
    id: str
    trainer_id: str
    member_id: str
    title: str
    description: Optional[str] = None
    video_url: Optional[str] = None
    image_url: Optional[str] = None
    due_date: Optional[date] = None
    status: str
    created_at: datetime
    submission: Optional["SubmissionResponse"] = None
    feedbacks: List["FeedbackResponse"] = []

    model_config = {"from_attributes": True}


class SubmissionCreate(BaseModel):
    content: Optional[str] = None
    photo_url: Optional[str] = None
    video_url: Optional[str] = None


class SubmissionResponse(BaseModel):
    id: str
    assignment_id: str
    member_id: str
    content: Optional[str] = None
    photo_url: Optional[str] = None
    video_url: Optional[str] = None
    submitted_at: datetime

    model_config = {"from_attributes": True}


class FeedbackCreate(BaseModel):
    content: str
    rating: Optional[int] = None


class FeedbackResponse(BaseModel):
    id: str
    assignment_id: str
    trainer_id: str
    content: str
    rating: Optional[int] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class LessonVideoCreate(BaseModel):
    member_id: str
    title: str
    description: Optional[str] = None
    video_url: str
    thumbnail_url: Optional[str] = None
    lesson_date: Optional[date] = None


class LessonVideoResponse(BaseModel):
    id: str
    trainer_id: str
    member_id: str
    title: str
    description: Optional[str] = None
    video_url: str
    thumbnail_url: Optional[str] = None
    lesson_date: Optional[date] = None
    is_viewed: bool
    created_at: datetime

    model_config = {"from_attributes": True}
