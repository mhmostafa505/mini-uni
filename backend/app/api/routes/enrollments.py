from __future__ import annotations

from fastapi import APIRouter, Depends, Response, status

from app.api.deps import DbSessionDep, get_current_user
from app.models import Enrollment, User, UserRole
from app.schemas.enrollment import EnrollmentCreate, EnrollmentRead
from app.services.enrollment_service import enroll_student
from sqlalchemy import select


router = APIRouter(prefix="/enrollments", tags=["enrollments"])



@router.get("/me", response_model=list[EnrollmentRead])
async def read_my_enrollments(
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
) -> list[EnrollmentRead]:
    """
    List enrollments for the current user.
    """
    stmt = select(Enrollment).where(Enrollment.student_id == current_user.id)
    result = await db.execute(stmt)
    return result.scalars().all()


@router.post("", response_model=EnrollmentRead, status_code=status.HTTP_201_CREATED)
async def create_enrollment(
    data: EnrollmentCreate,
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
) -> EnrollmentRead:
    """Enroll the current user (student) in a course."""

    if current_user.role != UserRole.STUDENT:
        # Only students can enroll in courses
        from fastapi import HTTPException

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"error": "NOT_STUDENT", "message": "Only students can enroll in courses."},
        )

    enrollment: Enrollment = await enroll_student(
        student_id=current_user.id,
        course_id=data.course_id,
        db=db,
    )
    return EnrollmentRead(
        id=enrollment.id,
        student_id=enrollment.student_id,
        course_id=enrollment.course_id,
        enrolled_at=enrollment.enrolled_at,
        grade=enrollment.grade,
    )


@router.delete(
    "/{enrollment_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response,
)
async def delete_enrollment(
    enrollment_id: int,
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
) -> Response:
    """
    Drop a course enrollment for the current user.
    """

    from fastapi import HTTPException

    stmt = select(Enrollment).where(
        Enrollment.id == enrollment_id,
        Enrollment.student_id == current_user.id,
    )
    result = await db.execute(stmt)
    enrollment = result.scalar_one_or_none()
    if enrollment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": "ENROLLMENT_NOT_FOUND", "message": "Enrollment not found."},
        )

    await db.delete(enrollment)
    await db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)


