from __future__ import annotations

from datetime import time

import pytest
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.db.session import Base
from app.models import Course, Enrollment, User, UserRole
from app.services.enrollment_service import enroll_student


@pytest.fixture
async def db_session() -> AsyncSession:
    engine = create_async_engine("sqlite+aiosqlite:///:memory:", future=True)
    async_session = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as session:
        yield session


@pytest.mark.asyncio
async def test_enroll_success(db_session: AsyncSession) -> None:
    student = User(
        name="Student",
        email="s1@example.com",
        password_hash="x",
        role=UserRole.STUDENT,
    )
    course = Course(
        name="Course A",
        professor_id=None,
        start_time=time(9, 0),
        end_time=time(10, 0),
        days="Mon,Wed",
        max_capacity=2,
    )
    db_session.add_all([student, course])
    await db_session.commit()
    await db_session.refresh(student)
    await db_session.refresh(course)

    enrollment = await enroll_student(student_id=student.id, course_id=course.id, db=db_session)
    assert isinstance(enrollment, Enrollment)


@pytest.mark.asyncio
async def test_capacity_full(db_session: AsyncSession) -> None:
    student1 = User(name="S1", email="c1@example.com", password_hash="x", role=UserRole.STUDENT)
    student2 = User(name="S2", email="c2@example.com", password_hash="x", role=UserRole.STUDENT)
    course = Course(
        name="Capacity Course",
        professor_id=None,
        start_time=time(9, 0),
        end_time=time(10, 0),
        days="Mon",
        max_capacity=1,
    )
    db_session.add_all([student1, student2, course])
    await db_session.commit()
    await db_session.refresh(student1)
    await db_session.refresh(student2)
    await db_session.refresh(course)

    await enroll_student(student_id=student1.id, course_id=course.id, db=db_session)

    with pytest.raises(HTTPException) as exc:
        await enroll_student(student_id=student2.id, course_id=course.id, db=db_session)

    assert exc.value.status_code == 400


@pytest.mark.asyncio
async def test_duplicate_enrollment(db_session: AsyncSession) -> None:
    student = User(name="Dup", email="dup@example.com", password_hash="x", role=UserRole.STUDENT)
    course = Course(
        name="Dup Course",
        professor_id=None,
        start_time=time(9, 0),
        end_time=time(10, 0),
        days="Tue",
        max_capacity=5,
    )
    db_session.add_all([student, course])
    await db_session.commit()
    await db_session.refresh(student)
    await db_session.refresh(course)

    await enroll_student(student_id=student.id, course_id=course.id, db=db_session)

    with pytest.raises(HTTPException) as exc:
        await enroll_student(student_id=student.id, course_id=course.id, db=db_session)

    assert exc.value.status_code == 409


@pytest.mark.asyncio
async def test_schedule_conflict(db_session: AsyncSession) -> None:
    student = User(name="Sched", email="sched@example.com", password_hash="x", role=UserRole.STUDENT)
    course1 = Course(
        name="Morning Course",
        professor_id=None,
        start_time=time(9, 0),
        end_time=time(10, 0),
        days="Mon,Wed",
        max_capacity=5,
    )
    course2 = Course(
        name="Conflicting Course",
        professor_id=None,
        start_time=time(9, 30),
        end_time=time(10, 30),
        days="Mon",
        max_capacity=5,
    )
    db_session.add_all([student, course1, course2])
    await db_session.commit()
    await db_session.refresh(student)
    await db_session.refresh(course1)
    await db_session.refresh(course2)

    await enroll_student(student_id=student.id, course_id=course1.id, db=db_session)

    with pytest.raises(HTTPException) as exc:
        await enroll_student(student_id=student.id, course_id=course2.id, db=db_session)

    assert exc.value.status_code == 409


