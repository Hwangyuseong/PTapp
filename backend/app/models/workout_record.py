import uuid
from datetime import datetime, timezone, date, time
from decimal import Decimal
from sqlalchemy import String, Integer, Date, Time, Text, Boolean, Numeric, ForeignKey, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class WorkoutRecord(Base):
    __tablename__ = "workout_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    member_id: Mapped[str] = mapped_column(String(36), ForeignKey("members.id"), nullable=False)
    program_id: Mapped[str | None] = mapped_column(String(36), ForeignKey("workout_programs.id"), nullable=True)
    workout_date: Mapped[date] = mapped_column(Date, nullable=False)
    start_time: Mapped[time | None] = mapped_column(Time, nullable=True)
    end_time: Mapped[time | None] = mapped_column(Time, nullable=True)
    total_duration_minutes: Mapped[int | None] = mapped_column(Integer, nullable=True)
    condition: Mapped[int | None] = mapped_column(Integer, nullable=True)  # 1-5
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    member = relationship("Member", back_populates="workout_records")
    set_records = relationship("SetRecord", back_populates="workout_record", cascade="all, delete-orphan")


class SetRecord(Base):
    __tablename__ = "set_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    workout_record_id: Mapped[str] = mapped_column(String(36), ForeignKey("workout_records.id"), nullable=False)
    workout_exercise_id: Mapped[str] = mapped_column(String(36), ForeignKey("workout_exercises.id"), nullable=False)
    set_number: Mapped[int] = mapped_column(Integer, nullable=False)
    reps_completed: Mapped[int | None] = mapped_column(Integer, nullable=True)
    weight_used: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    duration_seconds: Mapped[int | None] = mapped_column(Integer, nullable=True)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    workout_record = relationship("WorkoutRecord", back_populates="set_records")
