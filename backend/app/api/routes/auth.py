from __future__ import annotations

from fastapi import APIRouter, Depends

from app.api.deps import DbSessionDep, get_current_user
from app.schemas.auth import LoginRequest, Token
from app.services.auth_service import authenticate_user
from app.models import User


router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=Token)
async def login(
    data: LoginRequest,
    db: DbSessionDep,
) -> Token:
    """Authenticate user and return JWT access token."""

    access_token = await authenticate_user(email=data.email, password=data.password, db=db)
    return Token(access_token=access_token)


@router.get("/me")
async def get_current_user_info(
    current_user: User = Depends(get_current_user),
) -> dict:
    """
    Get current authenticated user information.
    """
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role.value,
    }


