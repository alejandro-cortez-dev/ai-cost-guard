"""
PostgreSQL connection layer using async SQLAlchemy + SQLModel.
Provides the engine, session factory, and startup/shutdown lifecycle hooks.
"""

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlmodel import SQLModel

from app.config import get_settings

settings = get_settings()

# ── Async Engine ──────────────────────────────────────────────────
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=(settings.APP_ENV == "development"),
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True,
)

# ── Session Factory ───────────────────────────────────────────────
async_session = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


# ── Lifecycle Hooks ───────────────────────────────────────────────
async def init_db() -> None:
    """Create all tables on startup (dev convenience; use Alembic in prod)."""
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)


async def close_db() -> None:
    """Dispose connection pool on shutdown."""
    await engine.dispose()


# ── Dependency ────────────────────────────────────────────────────
async def get_session() -> AsyncSession:  # type: ignore[misc]
    """FastAPI dependency — yields a transactional session per request."""
    async with async_session() as session:
        yield session
