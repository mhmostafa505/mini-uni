from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select, func

from app.api.deps import DbSessionDep, get_current_user
from app.models import User, Course, Enrollment, UserRole

router = APIRouter(prefix="/admin", tags=["admin"])

@router.get("/stats")
async def get_admin_stats(
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
):
    """
    Get system statistics. Only for admins.
    """
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"error": "NOT_ADMIN", "message": "Admin privileges required."},
        )

    # Count users
    user_count_res = await db.execute(select(func.count(User.id)))
    user_count = user_count_res.scalar()

    # Count courses
    course_count_res = await db.execute(select(func.count(Course.id)))
    course_count = course_count_res.scalar()

    # Count enrollments
    enrollment_count_res = await db.execute(select(func.count(Enrollment.id)))
    enrollment_count = enrollment_count_res.scalar()

    return {
        "users": user_count,
        "courses": course_count,
        "enrollments": enrollment_count,
    }


@router.get("/users")
async def get_all_users(
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
):
    """
    Get all users. Admin only.
    """
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"error": "NOT_ADMIN", "message": "Admin privileges required."},
        )
    
    users_result = await db.execute(select(User))
    users = users_result.scalars().all()
    
    return [
        {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role.value,
        }
        for user in users
    ]


@router.get("/courses")
async def get_all_courses_admin(
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
):
    """
    Get all courses with details. Admin only.
    """
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"error": "NOT_ADMIN", "message": "Admin privileges required."},
        )
    
    from app.services.course_service import list_courses_with_counts
    return await list_courses_with_counts(db=db)


@router.delete("/enrollments/{enrollment_id}")
async def delete_enrollment_admin(
    enrollment_id: int,
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
):
    """
    Delete any enrollment. Admin only.
    """
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"error": "NOT_ADMIN", "message": "Admin privileges required."},
        )
    
    stmt = select(Enrollment).where(Enrollment.id == enrollment_id)
    result = await db.execute(stmt)
    enrollment = result.scalar_one_or_none()
    
    if not enrollment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"error": "NOT_FOUND", "message": "Enrollment not found."},
        )
    
    await db.delete(enrollment)
    await db.commit()
    
    return {"message": "Enrollment deleted successfully"}


@router.post("/users", status_code=status.HTTP_201_CREATED)
async def create_user(
    user_data: dict,
    db: DbSessionDep,
    current_user: User = Depends(get_current_user),
):
    """
    Create a new user (student or professor). Admin only.
    """
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={"error": "NOT_ADMIN", "message": "Admin privileges required."},
        )
    
    from app.core.security import get_password_hash
    
    # Check if email already exists
    existing_user_result = await db.execute(select(User).where(User.email == user_data["email"]))
    if existing_user_result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"error": "EMAIL_EXISTS", "message": "Email already registered."},
        )
    
    # Create new user
    new_user = User(
        name=user_data["name"],
        email=user_data["email"],
        password_hash=get_password_hash(user_data["password"]),
        role=UserRole(user_data["role"]),
    )
    
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    
    return {
        "id": new_user.id,
        "name": new_user.name,
        "email": new_user.email,
        "role": new_user.role.value,
    }
