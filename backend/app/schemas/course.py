from __future__ import annotations

from datetime import time

from pydantic import BaseModel


class CourseBase(BaseModel):
    """Base fields for courses."""

    name: str
    professor_id: int | None
    start_time: time
    end_time: time
    days: str
    max_capacity: int


class CourseCreate(CourseBase):
    """Schema for creating a course."""

    pass


class CourseRead(CourseBase):
    """Schema for reading course information."""

    id: int
    enrollment_count: int

    class Config:
        orm_mode = True


