"""
숙제/과제 시스템
- 강사가 회원에게 숙제를 내줌 (영상 포함 가능)
- 회원이 숙제 완료 인증 (사진/영상 업로드)
- 강사가 피드백을 달 수 있음
"""
import uuid
from datetime import datetime, timezone, date
from sqlalchemy import String, Date, Text, Boolean, ForeignKey, DateTime, Enum as SAEnum, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class Assignment(Base):
    """강사가 회원에게 내주는 숙제/과제"""
    __tablename__ = "assignments"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    trainer_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    member_id: Mapped[str] = mapped_column(String(36), ForeignKey("members.id"), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    # 강사가 올리는 맞춤 영상/이미지 URL
    video_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    due_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(
        SAEnum("pending", "submitted", "reviewed", name="assignment_status"),
        default="pending",
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    submission = relationship("AssignmentSubmission", back_populates="assignment", uselist=False)
    feedbacks = relationship("AssignmentFeedback", back_populates="assignment", order_by="AssignmentFeedback.created_at")


class AssignmentSubmission(Base):
    """회원의 숙제 완료 인증 제출"""
    __tablename__ = "assignment_submissions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    assignment_id: Mapped[str] = mapped_column(String(36), ForeignKey("assignments.id"), nullable=False)
    member_id: Mapped[str] = mapped_column(String(36), ForeignKey("members.id"), nullable=False)
    content: Mapped[str | None] = mapped_column(Text, nullable=True)  # 텍스트 메시지
    photo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)  # 인증 사진
    video_url: Mapped[str | None] = mapped_column(String(500), nullable=True)  # 인증 영상
    submitted_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    assignment = relationship("Assignment", back_populates="submission")


class AssignmentFeedback(Base):
    """숙제에 대한 강사 피드백"""
    __tablename__ = "assignment_feedbacks"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    assignment_id: Mapped[str] = mapped_column(String(36), ForeignKey("assignments.id"), nullable=False)
    trainer_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    rating: Mapped[int | None] = mapped_column(Integer, nullable=True)  # 1-5 평가
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    assignment = relationship("Assignment", back_populates="feedbacks")


class LessonVideo(Base):
    """강사가 회원에게 제공하는 맞춤 레슨 영상"""
    __tablename__ = "lesson_videos"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    trainer_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    member_id: Mapped[str] = mapped_column(String(36), ForeignKey("members.id"), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    video_url: Mapped[str] = mapped_column(String(500), nullable=False)
    thumbnail_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    lesson_date: Mapped[date | None] = mapped_column(Date, nullable=True)  # 레슨 날짜
    is_viewed: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
