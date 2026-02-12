from __future__ import annotations

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_access_token, verify_password
from app.models import User


async def authenticate_user(email: str, password: str, db: AsyncSession) -> str:
    """
    Authenticate a user by email and password and return a JWT token.

    Raises:
        HTTPException: 401 if credentials invalid.
    """

    stmt = select(User).where(User.email == email)
    result = await db.execute(stmt)
    user = result.scalar_one_or_none()

    if user is None or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"error": "INVALID_CREDENTIALS", "message": "Incorrect email or password."},
        )

    token = create_access_token(subject=user.id)
    return token


