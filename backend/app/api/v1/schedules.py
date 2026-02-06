from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from typing import List, Optional
from datetime import date, time, timedelta, datetime

from app.core.database import get_db
from app.models.user import User
from app.models.schedule import Schedule, TrainerAvailability
from app.schemas.schedule import (
    ScheduleCreate, ScheduleUpdate, ScheduleResponse,
    TrainerAvailabilityCreate, TrainerAvailabilityResponse, AvailableSlot,
)
from app.dependencies.auth import get_current_user, get_current_trainer

router = APIRouter()


# ========== 강사 가용시간 설정 ==========

@router.get("/availability", response_model=List[TrainerAvailabilityResponse])
async def get_availability(
    trainer_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    tid = trainer_id or current_user.id
    result = await db.execute(
        select(TrainerAvailability)
        .where(TrainerAvailability.trainer_id == tid)
        .order_by(TrainerAvailability.day_of_week, TrainerAvailability.start_time)
    )
    rows = result.scalars().all()
    return [
        TrainerAvailabilityResponse(
            id=r.id,
            trainer_id=r.trainer_id,
            day_of_week=r.day_of_week,
            start_time=r.start_time.strftime("%H:%M"),
            end_time=r.end_time.strftime("%H:%M"),
            slot_duration_minutes=r.slot_duration_minutes,
            is_active=r.is_active,
        )
        for r in rows
    ]


@router.post("/availability", response_model=TrainerAvailabilityResponse, status_code=201)
async def set_availability(
    data: TrainerAvailabilityCreate,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    availability = TrainerAvailability(
        trainer_id=current_user.id,
        day_of_week=data.day_of_week,
        start_time=time.fromisoformat(data.start_time),
        end_time=time.fromisoformat(data.end_time),
        slot_duration_minutes=data.slot_duration_minutes,
        is_active=data.is_active,
    )
    db.add(availability)
    await db.commit()
    await db.refresh(availability)

    return TrainerAvailabilityResponse(
        id=availability.id,
        trainer_id=availability.trainer_id,
        day_of_week=availability.day_of_week,
        start_time=availability.start_time.strftime("%H:%M"),
        end_time=availability.end_time.strftime("%H:%M"),
        slot_duration_minutes=availability.slot_duration_minutes,
        is_active=availability.is_active,
    )


@router.delete("/availability/{availability_id}")
async def delete_availability(
    availability_id: str,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(TrainerAvailability).where(
            TrainerAvailability.id == availability_id,
            TrainerAvailability.trainer_id == current_user.id,
        )
    )
    avail = result.scalar_one_or_none()
    if not avail:
        raise HTTPException(status_code=404, detail="Availability not found")
    await db.delete(avail)
    await db.commit()
    return {"message": "Availability deleted"}


@router.get("/available-slots", response_model=List[AvailableSlot])
async def get_available_slots(
    trainer_id: str,
    target_date: date,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """특정 날짜의 예약 가능한 시간대 조회"""
    day_of_week = target_date.weekday()  # 0=월 ~ 6=일

    # 해당 요일의 강사 가용시간 조회
    avail_result = await db.execute(
        select(TrainerAvailability).where(
            TrainerAvailability.trainer_id == trainer_id,
            TrainerAvailability.day_of_week == day_of_week,
            TrainerAvailability.is_active == True,
        )
    )
    availabilities = avail_result.scalars().all()

    # 해당 날짜의 기존 예약 조회
    schedule_result = await db.execute(
        select(Schedule).where(
            Schedule.trainer_id == trainer_id,
            Schedule.schedule_date == target_date,
            Schedule.status.in_(["scheduled", "completed"]),
        )
    )
    existing_schedules = schedule_result.scalars().all()

    booked_times = set()
    for s in existing_schedules:
        booked_times.add(s.start_time.strftime("%H:%M"))

    slots = []
    for avail in availabilities:
        current = datetime.combine(target_date, avail.start_time)
        end = datetime.combine(target_date, avail.end_time)
        delta = timedelta(minutes=avail.slot_duration_minutes)

        while current + delta <= end:
            slot_start = current.time().strftime("%H:%M")
            slot_end = (current + delta).time().strftime("%H:%M")
            is_available = slot_start not in booked_times

            slots.append(AvailableSlot(
                date=target_date,
                start_time=slot_start,
                end_time=slot_end,
                is_available=is_available,
            ))
            current += delta

    return slots


# ========== 일정/예약 ==========

@router.get("", response_model=List[ScheduleResponse])
async def get_schedules(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Schedule)
    if current_user.role == "trainer":
        query = query.where(Schedule.trainer_id == current_user.id)

    if start_date:
        query = query.where(Schedule.schedule_date >= start_date)
    if end_date:
        query = query.where(Schedule.schedule_date <= end_date)

    query = query.order_by(Schedule.schedule_date, Schedule.start_time)
    result = await db.execute(query)
    schedules = result.scalars().all()

    return [
        ScheduleResponse(
            id=s.id,
            trainer_id=s.trainer_id,
            member_id=s.member_id,
            schedule_date=s.schedule_date,
            start_time=s.start_time.strftime("%H:%M"),
            end_time=s.end_time.strftime("%H:%M"),
            type=s.type,
            status=s.status,
            notes=s.notes,
        )
        for s in schedules
    ]


@router.post("", response_model=ScheduleResponse, status_code=201)
async def create_schedule(
    data: ScheduleCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    trainer_id = current_user.id if current_user.role == "trainer" else None

    # 시간 충돌 확인
    start_t = time.fromisoformat(data.start_time)
    end_t = time.fromisoformat(data.end_time)

    conflict_result = await db.execute(
        select(Schedule).where(
            Schedule.trainer_id == (trainer_id or current_user.id),
            Schedule.schedule_date == data.schedule_date,
            Schedule.status == "scheduled",
            Schedule.start_time < end_t,
            Schedule.end_time > start_t,
        )
    )
    if conflict_result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Time slot already booked")

    schedule = Schedule(
        trainer_id=trainer_id or current_user.id,
        member_id=data.member_id,
        schedule_date=data.schedule_date,
        start_time=start_t,
        end_time=end_t,
        type=data.type,
        notes=data.notes,
    )
    db.add(schedule)
    await db.commit()
    await db.refresh(schedule)

    return ScheduleResponse(
        id=schedule.id,
        trainer_id=schedule.trainer_id,
        member_id=schedule.member_id,
        schedule_date=schedule.schedule_date,
        start_time=schedule.start_time.strftime("%H:%M"),
        end_time=schedule.end_time.strftime("%H:%M"),
        type=schedule.type,
        status=schedule.status,
        notes=schedule.notes,
    )


@router.put("/{schedule_id}/status")
async def update_schedule_status(
    schedule_id: str,
    data: ScheduleUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Schedule).where(Schedule.id == schedule_id))
    schedule = result.scalar_one_or_none()
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found")

    if data.status:
        schedule.status = data.status
    if data.notes is not None:
        schedule.notes = data.notes

    await db.commit()
    return {"message": "Schedule updated"}


@router.delete("/{schedule_id}")
async def delete_schedule(
    schedule_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Schedule).where(Schedule.id == schedule_id))
    schedule = result.scalar_one_or_none()
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found")

    await db.delete(schedule)
    await db.commit()
    return {"message": "Schedule deleted"}
