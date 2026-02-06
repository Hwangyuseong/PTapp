from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.core.database import get_db
from app.models.user import User
from app.models.chat_message import ChatRoom, ChatMessage
from app.dependencies.auth import get_current_user

router = APIRouter()


@router.get("/rooms")
async def get_chat_rooms(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if current_user.role == "trainer":
        query = select(ChatRoom).where(ChatRoom.trainer_id == current_user.id)
    else:
        query = select(ChatRoom)  # member rooms filtered by member_id later

    query = query.order_by(ChatRoom.last_message_at.desc())
    result = await db.execute(query)
    return result.scalars().all()


@router.get("/rooms/{room_id}/messages")
async def get_messages(
    room_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(ChatMessage)
        .where(ChatMessage.room_id == room_id)
        .order_by(ChatMessage.created_at)
    )
    return result.scalars().all()


@router.post("/messages", status_code=201)
async def send_message(
    room_id: str,
    content: str,
    message_type: str = "text",
    file_url: str = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    message = ChatMessage(
        room_id=room_id,
        sender_id=current_user.id,
        message_type=message_type,
        content=content,
        file_url=file_url,
    )
    db.add(message)

    # Update chat room
    room_result = await db.execute(select(ChatRoom).where(ChatRoom.id == room_id))
    room = room_result.scalar_one_or_none()
    if room:
        from datetime import datetime, timezone
        room.last_message = content
        room.last_message_at = datetime.now(timezone.utc)

    await db.commit()
    await db.refresh(message)
    return message
