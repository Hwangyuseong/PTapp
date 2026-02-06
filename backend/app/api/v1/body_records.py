from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.body_record import BodyRecord
from app.schemas.body_record import BodyRecordCreate, BodyRecordResponse
from app.dependencies.auth import get_current_user

router = APIRouter()


@router.get("", response_model=List[BodyRecordResponse])
async def get_body_records(
    member_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(BodyRecord)
        .where(BodyRecord.member_id == member_id)
        .order_by(BodyRecord.measurement_date.desc())
    )
    return result.scalars().all()


@router.post("", response_model=BodyRecordResponse, status_code=201)
async def create_body_record(
    data: BodyRecordCreate,
    member_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    record = BodyRecord(
        member_id=member_id,
        **data.model_dump(),
    )
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


@router.get("/member/{member_id}/latest", response_model=BodyRecordResponse)
async def get_latest_body_record(
    member_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(BodyRecord)
        .where(BodyRecord.member_id == member_id)
        .order_by(BodyRecord.measurement_date.desc())
        .limit(1)
    )
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="No body records found")
    return record


@router.delete("/{record_id}")
async def delete_body_record(
    record_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(BodyRecord).where(BodyRecord.id == record_id))
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    await db.delete(record)
    await db.commit()
    return {"message": "Record deleted"}
