from __future__ import annotations

import os
from functools import lru_cache

from pydantic_settings import BaseSettings

# Robustly determine path relative to this file
_current_dir = os.path.dirname(os.path.abspath(__file__)) # backend/app/core
_backend_dir = os.path.dirname(os.path.dirname(_current_dir)) # backend
_db_path = os.path.join(_backend_dir, "data", "mini_university.db")
# On Windows, replace backslashes with forward slashes for SQLAlchemy URL
_db_path = _db_path.replace("\\", "/")

class Settings(BaseSettings):
    """Application configuration using environment variables with sensible defaults."""

    PROJECT_NAME: str = "Mini University Management System"
    API_V1_STR: str = "/api"

    # Security
    JWT_SECRET_KEY: str = "CHANGE_ME_IN_PRODUCTION"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 8  # 8 hours

    # Database (async SQLite URL for SQLAlchemy)
    # Persistent SQLite database stored under backend/data/mini_university.db
    SQLALCHEMY_DATABASE_URI: str = f"sqlite+aiosqlite:///{_db_path}"

    # Frontend origins allowed by CORS
    BACKEND_CORS_ORIGINS: list[str] = ["*"]

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """Return cached application settings instance."""

    return Settings()
