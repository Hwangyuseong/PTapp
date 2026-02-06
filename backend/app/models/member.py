import uuid
from datetime import datetime, timezone, date
from decimal import Decimal
from sqlalchemy import String, Date, Numeric, Text, ForeignKey, DateTime, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class Member(Base):
    __tablename__ = "members"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), unique=True, nullable=False)
    trainer_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    birth_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    gender: Mapped[str | None] = mapped_column(SAEnum("male", "female", "other", name="gender_type"), nullable=True)
    height: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    current_weight: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    target_weight: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    body_fat_percentage: Mapped[Decimal | None] = mapped_column(Numeric(4, 2), nullable=True)
    skeletal_muscle_mass: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    goal: Mapped[str | None] = mapped_column(Text, nullable=True)
    health_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    exercise_level: Mapped[str | None] = mapped_column(
        SAEnum("beginner", "intermediate", "advanced", name="exercise_level"), nullable=True
    )
    registered_at: Mapped[date] = mapped_column(Date, default=date.today)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    user = relationship("User", back_populates="member_profile", foreign_keys=[user_id])
    trainer = relationship("User", back_populates="trainer_members", foreign_keys=[trainer_id])
    memberships = relationship("Membership", back_populates="member")
    body_records = relationship("BodyRecord", back_populates="member")
    workout_records = relationship("WorkoutRecord", back_populates="member")
