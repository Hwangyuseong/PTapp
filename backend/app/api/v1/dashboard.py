from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import date, timedelta

from app.core.database import get_db
from app.models.user import User
from app.models.member import Member
from app.models.membership import Membership
from app.models.schedule import Schedule
from app.models.attendance import Attendance
from app.models.assignment import Assignment
from app.dependencies.auth import get_current_user, get_current_trainer

router = APIRouter()


@router.get("/trainer")
async def get_trainer_dashboard(
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    today = date.today()

    # 전체 회원 수
    member_count = await db.execute(
        select(func.count()).select_from(Member).where(Member.trainer_id == current_user.id)
    )

    # 오늘 일정 수
    today_schedule = await db.execute(
        select(func.count()).select_from(Schedule).where(
            Schedule.trainer_id == current_user.id,
            Schedule.schedule_date == today,
        )
    )

    # 오늘 출석 수
    today_attendance = await db.execute(
        select(func.count()).select_from(Attendance).where(
            Attendance.attendance_date == today,
        )
    )

    # 미완료 숙제 수
    pending_assignments = await db.execute(
        select(func.count()).select_from(Assignment).where(
            Assignment.trainer_id == current_user.id,
            Assignment.status == "submitted",
        )
    )

    # 만료 예정 회원권 (7일 이내)
    expiring = await db.execute(
        select(func.count()).select_from(Membership).where(
            Membership.is_active == True,
            Membership.end_date <= today + timedelta(days=7),
            Membership.end_date >= today,
        )
    )

    return {
        "total_members": member_count.scalar() or 0,
        "today_schedules": today_schedule.scalar() or 0,
        "today_attendance": today_attendance.scalar() or 0,
        "pending_reviews": pending_assignments.scalar() or 0,
        "expiring_memberships": expiring.scalar() or 0,
    }


@router.get("/member")
async def get_member_dashboard(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # 회원 프로필 조회
    member_result = await db.execute(
        select(Member).where(Member.user_id == current_user.id)
    )
    member = member_result.scalar_one_or_none()

    if not member:
        return {"message": "No member profile found"}

    # 현재 회원권
    membership_result = await db.execute(
        select(Membership)
        .where(Membership.member_id == member.id, Membership.is_active == True)
        .order_by(Membership.created_at.desc())
        .limit(1)
    )
    membership = membership_result.scalar_one_or_none()

    # 미완료 숙제 수
    pending_assignments = await db.execute(
        select(func.count()).select_from(Assignment).where(
            Assignment.member_id == member.id,
            Assignment.status == "pending",
        )
    )

    # 다음 일정
    today = date.today()
    next_schedule = await db.execute(
        select(Schedule)
        .where(
            Schedule.member_id == member.id,
            Schedule.schedule_date >= today,
            Schedule.status == "scheduled",
        )
        .order_by(Schedule.schedule_date, Schedule.start_time)
        .limit(1)
    )
    next_sched = next_schedule.scalar_one_or_none()

    return {
        "member_id": member.id,
        "registered_at": str(member.registered_at),
        "remaining_sessions": membership.remaining_sessions if membership else 0,
        "total_sessions": membership.total_sessions if membership else 0,
        "current_session": membership.current_session if membership else 0,
        "membership_end_date": str(membership.end_date) if membership else None,
        "pending_assignments": pending_assignments.scalar() or 0,
        "next_schedule": {
            "date": str(next_sched.schedule_date),
            "start_time": next_sched.start_time.strftime("%H:%M"),
            "end_time": next_sched.end_time.strftime("%H:%M"),
        } if next_sched else None,
    }
