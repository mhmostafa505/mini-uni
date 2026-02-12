from __future__ import annotations

import asyncio
from datetime import time

import pytest
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker

from app.db.session import Base
from app.models import Course, Enrollment, User, UserRole
from app.services.enrollment_service import enroll_student


@pytest.fixture(scope="module")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest.fixture
async def db_session() -> AsyncSession:
    engine = create_async_engine("sqlite+aiosqlite:///:memory:", future=True)
    async_session = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as session:
        yield session


@pytest.fixture
async def sample_data(db_session: AsyncSession):
    student = User(name="Student", email="s@example.com", password_hash="x", role=UserRole.STUDENT)
    course = Course(
        name="Math 101",
        professor_id=None,
        start_time=time(9, 0),
        end_time=time(10, 0),
        days="Mon,Wed",
        max_capacity=1,
    )
    db_session.add_all([student, course])
    await db_session.commit()
    await db_session.refresh(student)
    await db_session.refresh(course)
    return {"student": student, "course": course}


@pytest.mark.asyncio
async def test_enroll_student_capacity_and_duplicate(db_session: AsyncSession, sample_data):
    student = sample_data["student"]
    course = sample_data["course"]

    # First enrollment should succeed
    enrollment = await enroll_student(student_id=student.id, course_id=course.id, db=db_session)
    assert isinstance(enrollment, Enrollment)

    # Duplicate enrollment should raise
    with pytest.raises(Exception):
        await enroll_student(student_id=student.id, course_id=course.id, db=db_session)


