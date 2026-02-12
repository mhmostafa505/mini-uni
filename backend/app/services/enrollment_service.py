from __future__ import annotations

from datetime import time

from fastapi import HTTPException, status
from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Course, Enrollment


def _times_overlap(start_a: time, end_a: time, start_b: time, end_b: time) -> bool:
    """Return True if two time ranges overlap."""

    return start_a < end_b and start_b < end_a


def _days_overlap(days_a: str, days_b: str) -> bool:
    """Return True if two day strings share at least one common day code."""

    set_a = {d.strip() for d in days_a.split(",") if d.strip()}
    set_b = {d.strip() for d in days_b.split(",") if d.strip()}
    return bool(set_a & set_b)


async def enroll_student(student_id: int, course_id: int, db: AsyncSession) -> Enrollment:
    """
    Enroll a student in a course atomically.

    Business rules:
    - Course must exist.
    - Course must have available capacity.
    - Student cannot already be enrolled in the same course.
    - Student cannot be enrolled in another course that conflicts in schedule (overlapping days and time).

    All checks and the insert are performed within a single transaction to
    protect against race conditions.

    Raises:
        HTTPException: 400 when course full, 409 on conflicts, 404 if course not found.
    """

    async with db.begin_nested():
        # Load course with current enrollment count using SELECT ... COUNT
        course_stmt = select(Course).where(Course.id == course_id)
        result = await db.execute(course_stmt)
        course = result.scalar_one_or_none()
        if course is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"error": "COURSE_NOT_FOUND", "message": "Course does not exist."},
            )

        count_stmt = select(func.count(Enrollment.id)).where(Enrollment.course_id == course_id)
        enrollment_count_result = await db.execute(count_stmt)
        current_enrollment = int(enrollment_count_result.scalar_one() or 0)

        # Capacity check
        if current_enrollment >= course.max_capacity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail={
                    "error": "COURSE_FULL",
                    "message": f"Course is at capacity ({current_enrollment}/{course.max_capacity})",
                },
            )

        # Duplicate enrollment check
        dup_stmt = select(Enrollment).where(
            and_(
                Enrollment.course_id == course_id,
                Enrollment.student_id == student_id,
            )
        )
        dup_result = await db.execute(dup_stmt)
        existing_enrollment = dup_result.scalar_one_or_none()
        if existing_enrollment is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={
                    "error": "ALREADY_ENROLLED",
                    "message": "Student is already enrolled in this course.",
                },
            )

        # Schedule conflict check
        enrolled_courses_stmt = (
            select(Course)
            .join(Enrollment, Enrollment.course_id == Course.id)
            .where(Enrollment.student_id == student_id)
        )
        enrolled_courses_result = await db.execute(enrolled_courses_stmt)
        enrolled_courses = enrolled_courses_result.scalars().all()

        for other in enrolled_courses:
            if _days_overlap(course.days, other.days) and _times_overlap(
                course.start_time,
                course.end_time,
                other.start_time,
                other.end_time,
            ):
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail={
                        "error": "SCHEDULE_CONFLICT",
                        "message": f"Course conflicts with existing enrollment in '{other.name}'.",
                    },
                )

        # All checks passed; create enrollment
        enrollment = Enrollment(student_id=student_id, course_id=course_id)
        db.add(enrollment)
        # Session is committed at the end of the context manager

    await db.refresh(enrollment)
    return enrollment


