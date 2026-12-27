import os
from pathlib import Path
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    verify_password, get_password_hash, create_access_token,
    is_valid_password_policy, generate_reset_token, hash_reset_token
)
from app.core.config import settings
from app.core.deps import get_current_user
from app.models.user import User
from app.models.password_reset import PasswordResetToken
from app.schemas.auth import (
    LoginRequest, LoginResponse, ChangePasswordRequest, 
    ForgotPasswordRequest, ResetPasswordRequest, UserMeResponse,
    FirstTimeSignupRequest
)
from app.core.rate_limit import RateLimiter

login_limiter = RateLimiter(max_requests=5, window_seconds=60)
forgot_password_limiter = RateLimiter(max_requests=3, window_seconds=600)
reset_password_limiter = RateLimiter(max_requests=5, window_seconds=300)

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/login", response_model=LoginResponse, dependencies=[Depends(login_limiter)])
def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.login_id).first()
    if not user or not verify_password(request.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")
        
    access_token = create_access_token(
        subject=user.id, role=user.role.value, department_id=user.department_id
    )
    
    return LoginResponse(
        access_token=access_token,
        role=user.role.value,
        requires_password_change=user.must_change_password,
        user_id=user.id
    )

@router.post("/first-time-signup", dependencies=[Depends(login_limiter)])
def first_time_signup(request: FirstTimeSignupRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.login_id).first()
    if not user or not verify_password(request.initial_password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid initial credentials")
    
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")
        
    if not user.must_change_password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Account already registered. Please log in.")
        
    if not is_valid_password_policy(request.new_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Password does not meet policy requirements")
        
    user.password_hash = get_password_hash(request.new_password)
    user.must_change_password = False
    db.commit()
    return {"message": "Account registered successfully."}

@router.post("/change-password")
def change_password(request: ChangePasswordRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Note: Using get_current_user allows users with must_change_password=True to access this
    if not verify_password(request.current_password, current_user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Incorrect current password")
        
    if not is_valid_password_policy(request.new_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Password does not meet policy requirements")
        
    current_user.password_hash = get_password_hash(request.new_password)
    current_user.must_change_password = False
    db.commit()
    return {"message": "Password updated successfully"}

@router.post("/forgot-password", dependencies=[Depends(forgot_password_limiter)])
def forgot_password(request: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.login_id).first()
    
    if user and user.is_active:
        token, token_hash = generate_reset_token()
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.RESET_TOKEN_EXPIRATION_MINUTES)
        
        reset_record = PasswordResetToken(
            user_id=user.id,
            token_hash=token_hash,
            expires_at=expires_at
        )
        db.add(reset_record)
        db.commit()
        
        # In a real system, send email here. 
        # Token is purposefully NOT logged to console for security reasons.
        
    # Always return same response to prevent account enumeration
    return {"message": "If the account exists, password reset instructions have been initiated."}

@router.post("/reset-password", dependencies=[Depends(reset_password_limiter)])
def reset_password(request: ResetPasswordRequest, db: Session = Depends(get_db)):
    token_hash = hash_reset_token(request.token)
    
    reset_record = db.query(PasswordResetToken).filter(
        PasswordResetToken.token_hash == token_hash,
        PasswordResetToken.used_at.is_(None),
        PasswordResetToken.expires_at > datetime.now(timezone.utc)
    ).first()
    
    if not reset_record:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid or expired reset token")
        
    if not is_valid_password_policy(request.new_password):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Password does not meet policy requirements")
        
    user = reset_record.user
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid user")
        
    user.password_hash = get_password_hash(request.new_password)
    user.must_change_password = False
    
    reset_record.used_at = datetime.now(timezone.utc)
    db.commit()
    
    return {"message": "Password reset successfully"}

AVATAR_DIR = Path("uploads/avatars")
AVATAR_MAX_BYTES = 5 * 1024 * 1024  # 5 MB
AVATAR_ALLOWED_MIMES = {"image/jpeg", "image/png"}


def _get_avatar_path(user_id: int) -> Path:
    return AVATAR_DIR / f"user_{user_id}.jpg"


def _resolve_full_name(user: User) -> str | None:
    if user.full_name:
        return user.full_name
    if user.teacher_profile and user.teacher_profile.name:
        return user.teacher_profile.name
    if user.student_profile and user.student_profile.name:
        return user.student_profile.name
    return None


@router.get("/me", response_model=UserMeResponse)
def get_me(current_user: User = Depends(get_current_user)):
    avatar_path = _get_avatar_path(current_user.id)
    return UserMeResponse(
        id=current_user.id,
        email=current_user.email,
        full_name=_resolve_full_name(current_user),
        has_photo=avatar_path.is_file(),
        role=current_user.role.value,
        department_id=current_user.department_id,
        is_active=current_user.is_active,
        must_change_password=current_user.must_change_password
    )


@router.post("/me/photo")
async def upload_my_photo(
    photo: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    if photo.content_type not in AVATAR_ALLOWED_MIMES:
        raise HTTPException(
            status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE,
            detail="Only JPEG or PNG images are allowed.",
        )

    raw_bytes = await photo.read()
    if not raw_bytes:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Empty file uploaded.")
    if len(raw_bytes) > AVATAR_MAX_BYTES:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Image must be 5MB or smaller.")

    import numpy as np
    import cv2

    nparr = np.frombuffer(raw_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Invalid or corrupted image file.")

    # Resize large uploads down for fast loading while preserving aspect ratio
    h, w = img.shape[:2]
    max_dim = 640
    if max(h, w) > max_dim:
        scale = max_dim / max(h, w)
        img = cv2.resize(img, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)

    ok, encoded = cv2.imencode(".jpg", img, [int(cv2.IMWRITE_JPEG_QUALITY), 88])
    if not ok:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to process image.")

    AVATAR_DIR.mkdir(parents=True, exist_ok=True)
    _get_avatar_path(current_user.id).write_bytes(encoded.tobytes())
    return {"message": "Profile photo updated successfully.", "has_photo": True}


@router.get("/me/photo")
def get_my_photo(current_user: User = Depends(get_current_user)):
    avatar_path = _get_avatar_path(current_user.id)
    if not avatar_path.is_file():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No profile photo found.")
    return FileResponse(
        avatar_path,
        media_type="image/jpeg",
        headers={"Cache-Control": "no-store"},
    )


@router.delete("/me/photo")
def delete_my_photo(current_user: User = Depends(get_current_user)):
    avatar_path = _get_avatar_path(current_user.id)
    if avatar_path.is_file():
        avatar_path.unlink()
    return {"message": "Profile photo removed.", "has_photo": False}

@router.post("/logout")
def logout():
    # Since we use stateless JWT, logout is handled client-side by dropping the token.
    # A true server-side logout would require a blacklist table or Redis.
    # For Phase 3, we simply acknowledge the logout request.
    return {"message": "Logged out successfully"}
