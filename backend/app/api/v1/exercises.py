from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from typing import List, Optional

from app.core.database import get_db
from app.models.user import User
from app.models.exercise import Exercise
from app.schemas.workout import ExerciseCreate, ExerciseResponse
from app.dependencies.auth import get_current_user

router = APIRouter()


@router.get("", response_model=List[ExerciseResponse])
async def get_exercises(
    category: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Exercise).where(
        or_(Exercise.is_public == True, Exercise.created_by == current_user.id)
    )
    if category:
        query = query.where(Exercise.category == category)

    result = await db.execute(query)
    return result.scalars().all()


@router.post("", response_model=ExerciseResponse, status_code=201)
async def create_exercise(
    data: ExerciseCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    exercise = Exercise(
        name=data.name,
        category=data.category,
        description=data.description,
        video_url=data.video_url,
        thumbnail_url=data.thumbnail_url,
        created_by=current_user.id,
        is_public=data.is_public,
    )
    db.add(exercise)
    await db.commit()
    await db.refresh(exercise)
    return exercise


@router.get("/{exercise_id}", response_model=ExerciseResponse)
async def get_exercise(
    exercise_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Exercise).where(Exercise.id == exercise_id))
    exercise = result.scalar_one_or_none()
    if not exercise:
        raise HTTPException(status_code=404, detail="Exercise not found")
    return exercise


@router.put("/{exercise_id}", response_model=ExerciseResponse)
async def update_exercise(
    exercise_id: str,
    data: ExerciseCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Exercise).where(Exercise.id == exercise_id, Exercise.created_by == current_user.id)
    )
    exercise = result.scalar_one_or_none()
    if not exercise:
        raise HTTPException(status_code=404, detail="Exercise not found")

    exercise.name = data.name
    exercise.category = data.category
    exercise.description = data.description
    exercise.video_url = data.video_url
    exercise.thumbnail_url = data.thumbnail_url
    exercise.is_public = data.is_public

    await db.commit()
    await db.refresh(exercise)
    return exercise


@router.delete("/{exercise_id}")
async def delete_exercise(
    exercise_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Exercise).where(Exercise.id == exercise_id, Exercise.created_by == current_user.id)
    )
    exercise = result.scalar_one_or_none()
    if not exercise:
        raise HTTPException(status_code=404, detail="Exercise not found")

    await db.delete(exercise)
    await db.commit()
    return {"message": "Exercise deleted successfully"}
