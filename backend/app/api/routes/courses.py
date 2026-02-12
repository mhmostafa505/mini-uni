from __future__ import annotations

from fastapi import APIRouter, Depends

from app.api.deps import DbSessionDep, get_current_user
from app.schemas.course import CourseRead
from app.services.course_service import list_courses_with_counts


router = APIRouter(prefix="/courses", tags=["courses"])


from app.schemas.course import CourseRead, CourseCreate
from app.models import Course, UserRole, User
from typing import Any
from fastapi import HTTPException, status


@router.post("", response_model=CourseRead, status_code=status.HTTP_201_CREATED)
async def create_course(
    course_in: CourseCreate,
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Create a new course. Only professors (or admins) can do this.
    """
    if current_user.role not in [UserRole.PROFESSOR, UserRole.ADMIN]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"error": "NOT_AUTHORIZED", "message": "Only professors can create courses."},
        )

    # If the user is a professor, force them to be the professor of the course
    # (unless we want to allow admins to assign arbitrary profs, but let's keep it simple)
    professor_id = course_in.professor_id
    if current_user.role == UserRole.PROFESSOR:
        professor_id = current_user.id
    
    course = Course(
        name=course_in.name,
        professor_id=professor_id,
        start_time=course_in.start_time,
        end_time=course_in.end_time,
        days=course_in.days,
        max_capacity=course_in.max_capacity,
    )
    db.add(course)
    await db.commit()
    await db.refresh(course)
    
    # We need to return an object that matches CourseRead.
    # CourseRead has enrollment_count. New course has 0.
    # The SQLAlchemy object might not automatically have this hybrid property/annotation populated 
    # if it relies on a specific query. 
    # Let's attach it manually or assume the model/schema handles it.
    # Looking at main.py/schemas, CourseRead expects enrollment_count.
    # We can just return the object and let Pydantic handle it if it's on the model, 
    # OR construct a dict.
    
    return {
        "id": course.id,
        "name": course.name,
        "professor_id": course.professor_id,
        "start_time": course.start_time,
        "end_time": course.end_time,
        "days": course.days,
        "max_capacity": course.max_capacity,
        "enrollment_count": 0
    }


@router.get("", response_model=list[CourseRead])
async def list_courses(
    db: DbSessionDep,
    _: object = Depends(get_current_user),
) -> list[CourseRead]:
    """List all courses along with their enrollment counts."""

    return await list_courses_with_counts(db=db)


@router.get("/{course_id}/enrollments")
async def get_course_enrollments(
    course_id: int,
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
):
    """
    Get all enrollments for a specific course.
    Only accessible by the course professor or admin.
    """
    from fastapi import HTTPException
    from sqlalchemy import select
    from app.models import Course, Enrollment, User as UserModel
    
    # Get the course
    course_result = await db.execute(select(Course).where(Course.id == course_id))
    course = course_result.scalar_one_or_none()
    
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Check authorization
    if current_user.role != UserRole.ADMIN and course.professor_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Only the course professor or admin can view enrollments"
        )
    
    # Get enrollments with student info
    stmt = (
        select(Enrollment, UserModel)
        .join(UserModel, Enrollment.student_id == UserModel.id)
        .where(Enrollment.course_id == course_id)
    )
    result = await db.execute(stmt)
    enrollments_with_students = result.all()
    
    return [
        {
            "enrollment_id": enrollment.id,
            "student_id": student.id,
            "student_name": student.name,
            "student_email": student.email,
            "enrolled_at": enrollment.enrolled_at,
            "grade": enrollment.grade,
        }
        for enrollment, student in enrollments_with_students
    ]


@router.delete("/{course_id}/enrollments/{enrollment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_course_enrollment(
    course_id: int,
    enrollment_id: int,
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
):
    """
    Delete an enrollment from a course. Only the course professor or admin can do this.
    """
    from sqlalchemy import select
    from app.models import Enrollment
    
    # Get the course
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Check authorization
    if current_user.role != UserRole.ADMIN and course.professor_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Only the course professor or admin can cancel enrollments"
        )
    
    # Get the enrollment
    enrollment_result = await db.execute(
        select(Enrollment).where(
            Enrollment.id == enrollment_id,
            Enrollment.course_id == course_id
        )
    )
    enrollment = enrollment_result.scalar_one_or_none()
    
    if not enrollment:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    
    await db.delete(enrollment)
    await db.commit()


@router.put("/{course_id}", response_model=CourseRead)
async def update_course(
    course_id: int,
    course_in: CourseCreate,
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
) -> Any:
    """
    Update a course. Only admins or the course professor can update.
    """
    from sqlalchemy import select
    
    # Get the course
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Check authorization
    if current_user.role != UserRole.ADMIN and course.professor_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Only the course professor or admin can update this course"
        )
    
    # Update fields
    course.name = course_in.name
    course.start_time = course_in.start_time
    course.end_time = course_in.end_time
    course.days = course_in.days
    course.max_capacity = course_in.max_capacity
    
    await db.commit()
    await db.refresh(course)
    
    # Get enrollment count
    from sqlalchemy import func, select
    from app.models import Enrollment
    count_result = await db.execute(
        select(func.count()).select_from(Enrollment).where(Enrollment.course_id == course.id)
    )
    enrollment_count = count_result.scalar() or 0
    
    return {
        "id": course.id,
        "name": course.name,
        "professor_id": course.professor_id,
        "start_time": course.start_time,
        "end_time": course.end_time,
        "days": course.days,
        "max_capacity": course.max_capacity,
        "enrollment_count": enrollment_count
    }


@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_course(
    course_id: int,
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
):
    """
    Delete a course. Only admins can delete courses.
    """
    from sqlalchemy import select, delete
    from app.models import Enrollment
    
    # Only admins can delete
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=403,
            detail="Only admins can delete courses"
        )
    
    # Get the course
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Delete all enrollments first
    await db.execute(delete(Enrollment).where(Enrollment.course_id == course_id))
    
    # Delete the course
    await db.delete(course)
    await db.commit()
