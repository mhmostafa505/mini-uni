from __future__ import annotations

from pydantic import BaseModel, EmailStr

from app.models.user import UserRole


class UserBase(BaseModel):
    """Base fields shared by all user schemas."""

    name: str
    email: EmailStr
    role: UserRole


class UserCreate(BaseModel):
    """Schema for creating a new user."""

    name: str
    email: EmailStr
    password: str
    role: UserRole


class UserRead(UserBase):
    """Schema for reading user information."""

    id: int

    class Config:
        orm_mode = True


