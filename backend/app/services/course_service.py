from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Course, Enrollment
from app.schemas.course import CourseRead


async def list_courses_with_counts(db: AsyncSession) -> list[CourseRead]:
    """
    Return all courses along with their current enrollment counts.
    """

    stmt = (
        select(
            Course,
            func.count(Enrollment.id).label("enrollment_count"),
        )
        .outerjoin(Enrollment, Enrollment.course_id == Course.id)
        .group_by(Course.id)
    )

    result = await db.execute(stmt)
    rows = result.all()

    course_reads: list[CourseRead] = []
    for course, count in rows:
        course_reads.append(
            CourseRead(
                id=course.id,
                name=course.name,
                professor_id=course.professor_id,
                start_time=course.start_time,
                end_time=course.end_time,
                days=course.days,
                max_capacity=course.max_capacity,
                enrollment_count=int(count or 0),
            )
        )
    return course_reads


