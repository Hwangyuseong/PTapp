from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional

from app.core.database import get_db
from app.models.user import User
from app.models.membership import Membership
from app.models.payment import Payment
from app.schemas.payment import (
    MembershipCreate, MembershipResponse,
    PaymentCreate, PaymentResponse,
)
from app.dependencies.auth import get_current_user, get_current_trainer

router = APIRouter()


# ========== Memberships ==========

@router.get("/memberships", response_model=List[MembershipResponse])
async def get_memberships(
    member_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Membership)
    if member_id:
        query = query.where(Membership.member_id == member_id)
    query = query.order_by(Membership.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


@router.post("/memberships", response_model=MembershipResponse, status_code=201)
async def create_membership(
    data: MembershipCreate,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    membership = Membership(
        member_id=data.member_id,
        package_type=data.package_type,
        total_sessions=data.total_sessions,
        remaining_sessions=data.total_sessions,
        current_session=0,
        price=data.price,
        start_date=data.start_date,
        end_date=data.end_date,
    )
    db.add(membership)
    await db.commit()
    await db.refresh(membership)
    return membership


@router.post("/memberships/{membership_id}/use-session")
async def use_session(
    membership_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Membership).where(Membership.id == membership_id))
    membership = result.scalar_one_or_none()
    if not membership:
        raise HTTPException(status_code=404, detail="Membership not found")

    if membership.remaining_sessions <= 0:
        raise HTTPException(status_code=400, detail="No remaining sessions")

    membership.remaining_sessions -= 1
    membership.current_session += 1
    await db.commit()

    return {
        "remaining_sessions": membership.remaining_sessions,
        "current_session": membership.current_session,
    }


# ========== Payments ==========

@router.get("", response_model=List[PaymentResponse])
async def get_payments(
    member_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Payment)
    if member_id:
        query = query.where(Payment.member_id == member_id)
    query = query.order_by(Payment.payment_date.desc())
    result = await db.execute(query)
    return result.scalars().all()


@router.post("", response_model=PaymentResponse, status_code=201)
async def create_payment(
    data: PaymentCreate,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    payment = Payment(
        member_id=data.member_id,
        membership_id=data.membership_id,
        amount=data.amount,
        payment_method=data.payment_method,
        payment_date=data.payment_date,
        memo=data.memo,
    )
    db.add(payment)
    await db.commit()
    await db.refresh(payment)
    return payment
