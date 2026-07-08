"""
Redis connection layer + helper utilities:
  • Semantic cache (exact-match for MVP, upgradeable to embeddings)
  • Rate limiting (sliding window counter)
  • Circuit breaker state
"""

import json
import hashlib
from typing import Optional

import redis.asyncio as aioredis

from app.config import get_settings

settings = get_settings()

# ── Redis Pool ────────────────────────────────────────────────────
redis_pool: Optional[aioredis.Redis] = None


async def init_redis() -> None:
    """Initialize the async Redis connection pool."""
    global redis_pool
    redis_pool = aioredis.from_url(
        settings.REDIS_URL,
        decode_responses=True,
        max_connections=20,
    )


async def close_redis() -> None:
    """Gracefully close the Redis pool."""
    global redis_pool
    if redis_pool:
        await redis_pool.close()
        redis_pool = None


def get_redis() -> aioredis.Redis:
    """Return the active Redis client (raises if not initialized)."""
    if redis_pool is None:
        raise RuntimeError("Redis not initialized — call init_redis() first.")
    return redis_pool


# ── Cache Helpers ─────────────────────────────────────────────────
CACHE_TTL_SECONDS = 3600  # 1 hour


def _cache_key(prompt: str, model: str) -> str:
    """Deterministic hash key for a (prompt, model) pair."""
    raw = f"{model}:{prompt}".encode("utf-8")
    return f"cache:{hashlib.sha256(raw).hexdigest()}"


async def get_cached_response(prompt: str, model: str) -> Optional[dict]:
    """Look up a cached response. Returns None on miss."""
    r = get_redis()
    data = await r.get(_cache_key(prompt, model))
    if data:
        return json.loads(data)
    return None


async def set_cached_response(prompt: str, model: str, response_data: dict) -> None:
    """Store a response in cache with TTL."""
    r = get_redis()
    key = _cache_key(prompt, model)
    await r.set(key, json.dumps(response_data, default=str), ex=CACHE_TTL_SECONDS)


# ── Rate Limiting ─────────────────────────────────────────────────
async def check_rate_limit(usuario_id: str) -> tuple[bool, int]:
    """
    Sliding-window rate limiter.
    Returns (allowed: bool, remaining: int).
    """
    r = get_redis()
    key = f"rate:{usuario_id}"
    max_req = settings.RATE_LIMIT_MAX_REQUESTS
    window = settings.RATE_LIMIT_WINDOW_SECONDS

    current = await r.get(key)
    count = int(current) if current else 0

    if count >= max_req:
        return False, 0

    pipe = r.pipeline()
    pipe.incr(key)
    if count == 0:
        pipe.expire(key, window)
    await pipe.execute()

    return True, max_req - count - 1


# ── Circuit Breaker ───────────────────────────────────────────────
CIRCUIT_BREAKER_KEY = "circuit_breaker:active"


async def is_circuit_open() -> bool:
    """Returns True if the panic button is ON (all calls blocked)."""
    r = get_redis()
    val = await r.get(CIRCUIT_BREAKER_KEY)
    return val == "1"


async def set_circuit_breaker(active: bool) -> None:
    """Toggle the circuit breaker. True = block all calls."""
    r = get_redis()
    await r.set(CIRCUIT_BREAKER_KEY, "1" if active else "0")
