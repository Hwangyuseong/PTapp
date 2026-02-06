from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List, Optional

from app.core.database import get_db
from app.models.user import User
from app.models.member import Member
from app.models.membership import Membership
from app.schemas.member import MemberCreate, MemberUpdate, MemberResponse
from app.dependencies.auth import get_current_user, get_current_trainer

router = APIRouter()


@router.get("", response_model=List[MemberResponse])
async def get_members(
    search: Optional[str] = None,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    query = select(Member).where(Member.trainer_id == current_user.id)

    result = await db.execute(query)
    members = result.scalars().all()

    response = []
    for member in members:
        user_result = await db.execute(select(User).where(User.id == member.user_id))
        user = user_result.scalar_one_or_none()

        membership_result = await db.execute(
            select(Membership)
            .where(Membership.member_id == member.id, Membership.is_active == True)
            .order_by(Membership.created_at.desc())
            .limit(1)
        )
        membership = membership_result.scalar_one_or_none()

        member_data = MemberResponse(
            id=member.id,
            user_id=member.user_id,
            trainer_id=member.trainer_id,
            birth_date=member.birth_date,
            gender=member.gender,
            height=float(member.height) if member.height else None,
            current_weight=float(member.current_weight) if member.current_weight else None,
            target_weight=float(member.target_weight) if member.target_weight else None,
            body_fat_percentage=float(member.body_fat_percentage) if member.body_fat_percentage else None,
            skeletal_muscle_mass=float(member.skeletal_muscle_mass) if member.skeletal_muscle_mass else None,
            goal=member.goal,
            health_notes=member.health_notes,
            exercise_level=member.exercise_level,
            registered_at=member.registered_at,
            user_name=user.name if user else None,
            user_phone=user.phone if user else None,
            user_avatar=user.avatar_url if user else None,
            remaining_sessions=membership.remaining_sessions if membership else None,
            total_sessions=membership.total_sessions if membership else None,
            current_session=membership.current_session if membership else None,
        )
        response.append(member_data)

    return response


@router.post("", response_model=MemberResponse, status_code=201)
async def create_member(
    data: MemberCreate,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    member = Member(
        user_id=data.user_id,
        trainer_id=current_user.id,
        birth_date=data.birth_date,
        gender=data.gender,
        height=data.height,
        current_weight=data.current_weight,
        target_weight=data.target_weight,
        goal=data.goal,
        health_notes=data.health_notes,
        exercise_level=data.exercise_level,
    )
    db.add(member)
    await db.commit()
    await db.refresh(member)

    user_result = await db.execute(select(User).where(User.id == member.user_id))
    user = user_result.scalar_one_or_none()

    return MemberResponse(
        id=member.id,
        user_id=member.user_id,
        trainer_id=member.trainer_id,
        registered_at=member.registered_at,
        user_name=user.name if user else None,
        user_phone=user.phone if user else None,
    )


@router.get("/{member_id}", response_model=MemberResponse)
async def get_member(
    member_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Member).where(Member.id == member_id))
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    user_result = await db.execute(select(User).where(User.id == member.user_id))
    user = user_result.scalar_one_or_none()

    membership_result = await db.execute(
        select(Membership)
        .where(Membership.member_id == member.id, Membership.is_active == True)
        .order_by(Membership.created_at.desc())
        .limit(1)
    )
    membership = membership_result.scalar_one_or_none()

    return MemberResponse(
        id=member.id,
        user_id=member.user_id,
        trainer_id=member.trainer_id,
        birth_date=member.birth_date,
        gender=member.gender,
        height=float(member.height) if member.height else None,
        current_weight=float(member.current_weight) if member.current_weight else None,
        target_weight=float(member.target_weight) if member.target_weight else None,
        body_fat_percentage=float(member.body_fat_percentage) if member.body_fat_percentage else None,
        skeletal_muscle_mass=float(member.skeletal_muscle_mass) if member.skeletal_muscle_mass else None,
        goal=member.goal,
        health_notes=member.health_notes,
        exercise_level=member.exercise_level,
        registered_at=member.registered_at,
        user_name=user.name if user else None,
        user_phone=user.phone if user else None,
        user_avatar=user.avatar_url if user else None,
        remaining_sessions=membership.remaining_sessions if membership else None,
        total_sessions=membership.total_sessions if membership else None,
        current_session=membership.current_session if membership else None,
    )


@router.put("/{member_id}", response_model=MemberResponse)
async def update_member(
    member_id: str,
    data: MemberUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Member).where(Member.id == member_id))
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(member, key, value)

    await db.commit()
    await db.refresh(member)

    user_result = await db.execute(select(User).where(User.id == member.user_id))
    user = user_result.scalar_one_or_none()

    return MemberResponse(
        id=member.id,
        user_id=member.user_id,
        trainer_id=member.trainer_id,
        registered_at=member.registered_at,
        user_name=user.name if user else None,
    )


@router.delete("/{member_id}")
async def delete_member(
    member_id: str,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Member).where(Member.id == member_id, Member.trainer_id == current_user.id)
    )
    member = result.scalar_one_or_none()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")

    await db.delete(member)
    await db.commit()
    return {"message": "Member deleted successfully"}
