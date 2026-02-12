from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import auth, courses, enrollments, admin
from app.core.config import get_settings
from app.db.session import AsyncSessionLocal, Base, engine
from app.services.seed_service import seed_initial_data


settings = get_settings()


app = FastAPI(title=settings.PROJECT_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[str(origin) for origin in settings.BACKEND_CORS_ORIGINS],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup() -> None:
    """Create database tables and seed initial data on startup (for demo/MVP)."""

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Seed initial users and courses for testing (idempotent)
    async with AsyncSessionLocal() as session:
        await seed_initial_data(session)


@app.get("/", tags=["meta"])
async def home() -> dict[str, object]:
    """Landing metadata describing the system and key API endpoints."""

    return {
        "name": settings.PROJECT_NAME,
        "description": "University Course Enrollment API where students enroll in courses with capacity and schedule rules.",
        "endpoints": [
            {
                "method": "POST",
                "path": "/auth/login",
                "description": "Authenticate with email/password and receive a JWT access token.",
            },
            {
                "method": "GET",
                "path": "/courses",
                "description": "List all courses with current enrollment counts (requires JWT).",
            },
            {
                "method": "POST",
                "path": "/enrollments",
                "description": "Enroll the current student in a course, enforcing capacity and schedule rules.",
            },
            {
                "method": "DELETE",
                "path": "/enrollments/{id}",
                "description": "Drop an existing enrollment for the current student.",
            },
        ],
        "test_users": [
            {"email": "admin@example.com", "password": "password123", "role": "admin"},
            {"email": "prof@example.com", "password": "password123", "role": "professor"},
            {"email": "student@example.com", "password": "password123", "role": "student"},
        ],
    }


app.include_router(auth.router)
app.include_router(courses.router)
app.include_router(enrollments.router)
app.include_router(admin.router)




