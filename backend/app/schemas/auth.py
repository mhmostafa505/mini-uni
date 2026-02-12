from __future__ import annotations

from pydantic import BaseModel, EmailStr


class Token(BaseModel):
    """JWT token response."""

    access_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    """Decoded token payload."""

    sub: str | None = None


class LoginRequest(BaseModel):
    """Request body for login."""

    email: EmailStr
    password: str


