from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel


class EnrollmentBase(BaseModel):
    """Base fields for enrollments."""

    student_id: int
    course_id: int


class EnrollmentCreate(BaseModel):
    """Schema for creating an enrollment (student enrolls in course)."""

    course_id: int


class EnrollmentRead(EnrollmentBase):
    """Schema for reading enrollment information."""

    id: int
    enrolled_at: datetime
    grade: str | None

    class Config:
        orm_mode = True


