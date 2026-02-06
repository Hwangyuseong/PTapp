from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List, Optional

from app.core.database import get_db
from app.models.user import User
from app.models.workout import WorkoutProgram, WorkoutExercise
from app.schemas.workout import WorkoutProgramCreate, WorkoutProgramResponse
from app.dependencies.auth import get_current_user, get_current_trainer

router = APIRouter()


@router.get("", response_model=List[WorkoutProgramResponse])
async def get_programs(
    member_id: Optional[str] = None,
    is_template: Optional[bool] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(WorkoutProgram).options(
        selectinload(WorkoutExercise)
    )

    if current_user.role == "trainer":
        query = query.where(WorkoutProgram.trainer_id == current_user.id)
    if member_id:
        query = query.where(WorkoutProgram.member_id == member_id)
    if is_template is not None:
        query = query.where(WorkoutProgram.is_template == is_template)

    query = query.order_by(WorkoutProgram.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


@router.post("", response_model=WorkoutProgramResponse, status_code=201)
async def create_program(
    data: WorkoutProgramCreate,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    program = WorkoutProgram(
        member_id=data.member_id,
        trainer_id=current_user.id,
        title=data.title,
        description=data.description,
        target_date=data.target_date,
        week_number=data.week_number,
        is_template=data.is_template,
    )
    db.add(program)
    await db.flush()

    for ex_data in data.exercises:
        workout_exercise = WorkoutExercise(
            program_id=program.id,
            exercise_id=ex_data.exercise_id,
            order_index=ex_data.order_index,
            sets=ex_data.sets,
            reps=ex_data.reps,
            duration_seconds=ex_data.duration_seconds,
            weight=ex_data.weight,
            rest_seconds=ex_data.rest_seconds,
            notes=ex_data.notes,
        )
        db.add(workout_exercise)

    await db.commit()
    await db.refresh(program)
    return program


@router.get("/{program_id}", response_model=WorkoutProgramResponse)
async def get_program(
    program_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(WorkoutProgram)
        .options(selectinload(WorkoutProgram.exercises))
        .where(WorkoutProgram.id == program_id)
    )
    program = result.scalar_one_or_none()
    if not program:
        raise HTTPException(status_code=404, detail="Program not found")
    return program


@router.delete("/{program_id}")
async def delete_program(
    program_id: str,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(WorkoutProgram).where(
            WorkoutProgram.id == program_id,
            WorkoutProgram.trainer_id == current_user.id,
        )
    )
    program = result.scalar_one_or_none()
    if not program:
        raise HTTPException(status_code=404, detail="Program not found")

    await db.delete(program)
    await db.commit()
    return {"message": "Program deleted successfully"}
