"""
숙제/과제 시스템 API
- 강사: 숙제 출제, 피드백 작성, 레슨 영상 업로드
- 회원: 숙제 확인, 완료 인증 제출
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List, Optional

from app.core.database import get_db
from app.models.user import User
from app.models.assignment import Assignment, AssignmentSubmission, AssignmentFeedback, LessonVideo
from app.schemas.assignment import (
    AssignmentCreate, AssignmentResponse,
    SubmissionCreate, SubmissionResponse,
    FeedbackCreate, FeedbackResponse,
    LessonVideoCreate, LessonVideoResponse,
)
from app.dependencies.auth import get_current_user, get_current_trainer

router = APIRouter()


# ========== 숙제 관리 ==========

@router.get("", response_model=List[AssignmentResponse])
async def get_assignments(
    member_id: Optional[str] = None,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(Assignment).options(
        selectinload(Assignment.submission),
        selectinload(Assignment.feedbacks),
    )

    if current_user.role == "trainer":
        query = query.where(Assignment.trainer_id == current_user.id)
    if member_id:
        query = query.where(Assignment.member_id == member_id)
    if status:
        query = query.where(Assignment.status == status)

    query = query.order_by(Assignment.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


@router.post("", response_model=AssignmentResponse, status_code=201)
async def create_assignment(
    data: AssignmentCreate,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    """강사가 회원에게 숙제 출제 (영상/이미지 첨부 가능)"""
    assignment = Assignment(
        trainer_id=current_user.id,
        member_id=data.member_id,
        title=data.title,
        description=data.description,
        video_url=data.video_url,
        image_url=data.image_url,
        due_date=data.due_date,
    )
    db.add(assignment)
    await db.commit()
    await db.refresh(assignment)
    return assignment


@router.get("/{assignment_id}", response_model=AssignmentResponse)
async def get_assignment(
    assignment_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Assignment)
        .options(
            selectinload(Assignment.submission),
            selectinload(Assignment.feedbacks),
        )
        .where(Assignment.id == assignment_id)
    )
    assignment = result.scalar_one_or_none()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")
    return assignment


@router.delete("/{assignment_id}")
async def delete_assignment(
    assignment_id: str,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Assignment).where(
            Assignment.id == assignment_id,
            Assignment.trainer_id == current_user.id,
        )
    )
    assignment = result.scalar_one_or_none()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")
    await db.delete(assignment)
    await db.commit()
    return {"message": "Assignment deleted"}


# ========== 숙제 제출 (회원) ==========

@router.post("/{assignment_id}/submit", response_model=SubmissionResponse, status_code=201)
async def submit_assignment(
    assignment_id: str,
    data: SubmissionCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """회원이 숙제 완료 인증 제출 (사진/영상 첨부)"""
    result = await db.execute(select(Assignment).where(Assignment.id == assignment_id))
    assignment = result.scalar_one_or_none()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")

    # 기존 제출이 있는지 확인
    existing = await db.execute(
        select(AssignmentSubmission).where(AssignmentSubmission.assignment_id == assignment_id)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Already submitted")

    submission = AssignmentSubmission(
        assignment_id=assignment_id,
        member_id=assignment.member_id,
        content=data.content,
        photo_url=data.photo_url,
        video_url=data.video_url,
    )
    db.add(submission)

    # 숙제 상태를 submitted로 변경
    assignment.status = "submitted"

    await db.commit()
    await db.refresh(submission)
    return submission


# ========== 피드백 (강사) ==========

@router.post("/{assignment_id}/feedback", response_model=FeedbackResponse, status_code=201)
async def add_feedback(
    assignment_id: str,
    data: FeedbackCreate,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    """강사가 숙제에 피드백 작성"""
    result = await db.execute(select(Assignment).where(Assignment.id == assignment_id))
    assignment = result.scalar_one_or_none()
    if not assignment:
        raise HTTPException(status_code=404, detail="Assignment not found")

    feedback = AssignmentFeedback(
        assignment_id=assignment_id,
        trainer_id=current_user.id,
        content=data.content,
        rating=data.rating,
    )
    db.add(feedback)

    # 숙제 상태를 reviewed로 변경
    assignment.status = "reviewed"

    await db.commit()
    await db.refresh(feedback)
    return feedback


@router.get("/{assignment_id}/feedbacks", response_model=List[FeedbackResponse])
async def get_feedbacks(
    assignment_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(AssignmentFeedback)
        .where(AssignmentFeedback.assignment_id == assignment_id)
        .order_by(AssignmentFeedback.created_at)
    )
    return result.scalars().all()


# ========== 레슨 영상 ==========

@router.get("/videos", response_model=List[LessonVideoResponse])
async def get_lesson_videos(
    member_id: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(LessonVideo)
    if current_user.role == "trainer":
        query = query.where(LessonVideo.trainer_id == current_user.id)
    if member_id:
        query = query.where(LessonVideo.member_id == member_id)
    query = query.order_by(LessonVideo.created_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


@router.post("/videos", response_model=LessonVideoResponse, status_code=201)
async def upload_lesson_video(
    data: LessonVideoCreate,
    current_user: User = Depends(get_current_trainer),
    db: AsyncSession = Depends(get_db),
):
    """강사가 회원 맞춤 레슨 영상 업로드"""
    video = LessonVideo(
        trainer_id=current_user.id,
        member_id=data.member_id,
        title=data.title,
        description=data.description,
        video_url=data.video_url,
        thumbnail_url=data.thumbnail_url,
        lesson_date=data.lesson_date,
    )
    db.add(video)
    await db.commit()
    await db.refresh(video)
    return video
