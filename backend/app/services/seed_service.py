from __future__ import annotations

from datetime import time

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_password_hash
from app.models import Course, User, UserRole


async def seed_initial_data(db: AsyncSession) -> None:
    """
    Seed initial users and courses for local testing.

    This function is idempotent: if the primary seed users already exist,
    it will not create duplicates.
    """

    # Check if we've already seeded the main admin user
    existing_admin = await db.execute(select(User).where(User.email == "admin@example.com"))
    if existing_admin.scalar_one_or_none() is not None:
        return

    admin = User(
        name="Admin User",
        email="admin@example.com",
        password_hash=get_password_hash("password123"),
        role=UserRole.ADMIN,
    )
    # Create multiple professors
    prof_smith = User(
        name="Prof. Smith",
        email="prof.smith@example.com",
        password_hash=get_password_hash("password123"),
        role=UserRole.PROFESSOR,
    )
    prof_jones = User(
        name="Prof. Jones",
        email="prof.jones@example.com",
        password_hash=get_password_hash("password123"),
        role=UserRole.PROFESSOR,
    )

    # Create multiple students
    student_main = User(
        name="Student User",
        email="student@example.com",
        password_hash=get_password_hash("password123"),
        role=UserRole.STUDENT,
    )
    student_alice = User(
        name="Alice Student",
        email="alice@example.com",
        password_hash=get_password_hash("password123"),
        role=UserRole.STUDENT,
    )
    student_bob = User(
        name="Bob Student",
        email="bob@example.com",
        password_hash=get_password_hash("password123"),
        role=UserRole.STUDENT,
    )

    db.add_all([admin, prof_smith, prof_jones, student_main, student_alice, student_bob])
    await db.flush()

    # Create diverse courses for different professors
    course1 = Course(
        name="Intro to CS",
        professor_id=prof_smith.id,
        start_time=time(9, 0),
        end_time=time(10, 30),
        days="Mon,Wed",
        max_capacity=30,
    )

    course2 = Course(
        name="Advanced AI",
        professor_id=prof_jones.id,
        start_time=time(11, 0),
        end_time=time(12, 30),
        days="Tue,Thu",
        max_capacity=1,  # Low capacity for testing
    )

    course3 = Course(
        name="Data Structures",
        professor_id=prof_jones.id,
        start_time=time(9, 30),
        end_time=time(11, 0),
        days="Mon,Wed",
        max_capacity=20,
    )
    
    course4 = Course(
        name="Web Development",
        professor_id=prof_smith.id,
        start_time=time(14, 0),
        end_time=time(15, 30),
        days="Tue,Thu",
        max_capacity=25,
    )

    db.add_all([course1, course2, course3, course4])
    await db.commit()


