"""
Centralized application settings loaded from .env file.
Uses pydantic-settings for type-safe configuration with validation.
"""

from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings — single source of truth for all config."""

    # --- OpenAI ---
    OPENAI_API_KEY: str = ""

    # --- PostgreSQL ---
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/ai_cost_guard"

    # --- Redis ---
    REDIS_URL: str = "redis://localhost:6379/0"

    # --- Rate Limiting ---
    RATE_LIMIT_MAX_REQUESTS: int = 5
    RATE_LIMIT_WINDOW_SECONDS: int = 60

    # --- App ---
    APP_ENV: str = "development"

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }


@lru_cache()
def get_settings() -> Settings:
    """Cached singleton — avoids re-reading .env on every request."""
    return Settings()
