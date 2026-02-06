from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List, Optional
from datetime import date, datetime, timezone

from app.core.database import get_db
from app.models.user import User
from app.models.attendance import Attendance
from app.dependencies.auth import get_current_user, get_current_trainer

router = APIRouter()


@router.get("/today")
async def get_today_attendance(
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    today = date.today()
    result = await db.execute(
        select(Attendance).where(Attendance.attendance_date == today)
    )
    return result.scalars().all()


@router.post("", status_code=201)
async def check_attendance(
    member_id: str,
    schedule_id: Optional[str] = None,
    status: str = "present",
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    attendance = Attendance(
        member_id=member_id,
        schedule_id=schedule_id,
        attendance_date=date.today(),
        check_in_time=datetime.now(timezone.utc),
        status=status,
    )
    db.add(attendance)
    await db.commit()
    await db.refresh(attendance)
    return attendance


@router.get("/member/{member_id}/stats")
async def get_member_attendance_stats(
    member_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    total = await db.execute(
        select(func.count()).where(Attendance.member_id == member_id)
    )
    present = await db.execute(
        select(func.count()).where(
            Attendance.member_id == member_id,
            Attendance.status == "present",
        )
    )
    total_count = total.scalar() or 0
    present_count = present.scalar() or 0

    return {
        "total": total_count,
        "present": present_count,
        "attendance_rate": round(present_count / total_count * 100, 1) if total_count > 0 else 0,
    }
