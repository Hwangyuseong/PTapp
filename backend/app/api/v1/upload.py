from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from app.models.user import User
from app.dependencies.auth import get_current_user

router = APIRouter()


@router.post("/image")
async def upload_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only image files allowed")

    # Cloudinary upload will be configured later
    # For now, return a placeholder
    return {
        "url": f"/uploads/{file.filename}",
        "filename": file.filename,
        "content_type": file.content_type,
    }


@router.post("/video")
async def upload_video(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    if not file.content_type or not file.content_type.startswith("video/"):
        raise HTTPException(status_code=400, detail="Only video files allowed")

    return {
        "url": f"/uploads/{file.filename}",
        "filename": file.filename,
        "content_type": file.content_type,
    }
