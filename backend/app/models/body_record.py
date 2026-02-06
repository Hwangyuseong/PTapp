import uuid
from datetime import datetime, timezone, date
from decimal import Decimal
from sqlalchemy import String, Date, Numeric, Text, ForeignKey, DateTime
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.core.database import Base


class BodyRecord(Base):
    __tablename__ = "body_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    member_id: Mapped[str] = mapped_column(String(36), ForeignKey("members.id"), nullable=False)
    measurement_date: Mapped[date] = mapped_column(Date, nullable=False)
    weight: Mapped[Decimal] = mapped_column(Numeric(5, 2), nullable=False)
    body_fat_percentage: Mapped[Decimal | None] = mapped_column(Numeric(4, 2), nullable=True)
    skeletal_muscle_mass: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    chest: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    waist: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    hip: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    arm_left: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    arm_right: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    thigh_left: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    thigh_right: Mapped[Decimal | None] = mapped_column(Numeric(5, 2), nullable=True)
    front_photo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    side_photo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    back_photo_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    # Relationships
    member = relationship("Member", back_populates="body_records")
