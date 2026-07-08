"""
AI Cost Guard — API Gateway / Proxy inteligente para optimizar costes de IA.

Endpoints:
  POST /proxy/v1/chat/completions  →  Proxy inverso hacia OpenAI (con caché + rate limit)
  GET  /api/dashboard/stats        →  KPIs para el frontend
  GET  /api/dashboard/usage        →  Consumo de tokens por día (gráficos)
  GET  /api/dashboard/logs         →  Últimas 10 peticiones
  GET  /api/circuit-breaker        →  Estado actual del circuit breaker
  POST /api/circuit-breaker        →  Activar / desactivar el circuit breaker
"""

from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import func, cast, Date
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select
from openai import AsyncOpenAI

from app.config import get_settings
from app.database import init_db, close_db, get_session
from app.models import RequestLog, calculate_cost, MODEL_PRICING
from app.redis_config import (
    init_redis,
    close_redis,
    get_cached_response,
    set_cached_response,
    check_rate_limit,
    is_circuit_open,
    set_circuit_breaker,
)

settings = get_settings()


# ══════════════════════════════════════════════════════════════════
# Lifespan — startup / shutdown
# ══════════════════════════════════════════════════════════════════
@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Startup ───────────────────────────────────────────────────
    await init_db()
    await init_redis()
    yield
    # ── Shutdown ──────────────────────────────────────────────────
    await close_redis()
    await close_db()


app = FastAPI(
    title="AI Cost Guard",
    description="API Gateway inteligente para optimizar costes de IA",
    version="0.1.0",
    lifespan=lifespan,
)

# ── CORS (dev: allow all origins) ─────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ══════════════════════════════════════════════════════════════════
# Schemas
# ══════════════════════════════════════════════════════════════════
class ChatMessage(BaseModel):
    role: str
    content: str


class ChatCompletionRequest(BaseModel):
    model: str = "gpt-4o"
    messages: list[ChatMessage]
    temperature: float = 1.0
    max_tokens: int | None = None


class CircuitBreakerBody(BaseModel):
    active: bool


# ══════════════════════════════════════════════════════════════════
# Helpers
# ══════════════════════════════════════════════════════════════════
def _extract_prompt_text(messages: list[ChatMessage]) -> str:
    """Concatenate user messages into a single string for caching."""
    return "\n".join(m.content for m in messages if m.role == "user")


# ══════════════════════════════════════════════════════════════════
# FASE 1 + 2 + 3 — Proxy endpoint
# ══════════════════════════════════════════════════════════════════
@app.post("/proxy/v1/chat/completions")
async def proxy_chat_completions(
    body: ChatCompletionRequest,
    session: AsyncSession = Depends(get_session),
    x_usuario_id: str = Header(default="anonymous", alias="X-Usuario-Id"),
):
    """
    Proxy inverso hacia OpenAI con:
      1. Circuit breaker check
      2. Rate limiting (5 req/min per user)
      3. Semantic cache lookup
      4. Real OpenAI call (on cache miss)
      5. Cost calculation & DB logging
    """

    # ── 1. Circuit Breaker ────────────────────────────────────────
    if await is_circuit_open():
        raise HTTPException(
            status_code=503,
            detail="🚨 Circuit breaker activado — todas las llamadas a OpenAI están bloqueadas.",
        )

    # ── 2. Rate Limiting ──────────────────────────────────────────
    allowed, remaining = await check_rate_limit(x_usuario_id)
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit excedido. Máximo {settings.RATE_LIMIT_MAX_REQUESTS} peticiones "
                   f"por {settings.RATE_LIMIT_WINDOW_SECONDS}s.",
        )

    prompt_text = _extract_prompt_text(body.messages)
    model = body.model

    # ── 3. Cache Lookup ───────────────────────────────────────────
    cached = await get_cached_response(prompt_text, model)
    if cached:
        # Calculate what it *would* have cost (for savings tracking)
        hypothetical_cost = calculate_cost(
            model,
            cached.get("tokens_input", 0),
            cached.get("tokens_output", 0),
        )

        log_entry = RequestLog(
            usuario_id=x_usuario_id,
            modelo=model,
            prompt=prompt_text,
            respuesta=cached.get("content", ""),
            tokens_input=cached.get("tokens_input", 0),
            tokens_output=cached.get("tokens_output", 0),
            coste_usd=0.0,  # No cost — served from cache
            cached=True,
        )
        session.add(log_entry)
        await session.commit()

        return {
            "source": "cache",
            "savings_usd": hypothetical_cost,
            "data": cached.get("response_payload"),
            "remaining_requests": remaining,
        }

    # ── 4. Real OpenAI Call ───────────────────────────────────────
    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

    try:
        openai_response = await client.chat.completions.create(
            model=model,
            messages=[{"role": m.role, "content": m.content} for m in body.messages],
            temperature=body.temperature,
            max_tokens=body.max_tokens,
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Error al llamar a OpenAI: {str(e)}")

    # ── 5. Extract usage & calculate cost ─────────────────────────
    usage = openai_response.usage
    tokens_in = usage.prompt_tokens if usage else 0
    tokens_out = usage.completion_tokens if usage else 0
    cost = calculate_cost(model, tokens_in, tokens_out)

    response_content = openai_response.choices[0].message.content if openai_response.choices else ""
    response_payload = openai_response.model_dump()

    # ── 6. Store in cache ─────────────────────────────────────────
    cache_data = {
        "content": response_content,
        "tokens_input": tokens_in,
        "tokens_output": tokens_out,
        "response_payload": response_payload,
    }
    await set_cached_response(prompt_text, model, cache_data)

    # ── 7. Log to database ────────────────────────────────────────
    log_entry = RequestLog(
        usuario_id=x_usuario_id,
        modelo=model,
        prompt=prompt_text,
        respuesta=response_content,
        tokens_input=tokens_in,
        tokens_output=tokens_out,
        coste_usd=cost,
        cached=False,
    )
    session.add(log_entry)
    await session.commit()

    return {
        "source": "openai",
        "cost_usd": cost,
        "data": response_payload,
        "remaining_requests": remaining,
    }


# ══════════════════════════════════════════════════════════════════
# FASE 4 — Dashboard API endpoints
# ══════════════════════════════════════════════════════════════════
@app.get("/api/dashboard/stats")
async def dashboard_stats(session: AsyncSession = Depends(get_session)):
    """
    Returns KPIs:
      • total_spent:  sum of coste_usd (real calls only)
      • total_saved:  hypothetical cost of cached requests
      • total_requests / cached_requests
    """
    # Total spent (only non-cached)
    result_spent = await session.execute(
        select(func.coalesce(func.sum(RequestLog.coste_usd), 0.0))
        .where(RequestLog.cached == False)  # noqa: E712
    )
    total_spent = float(result_spent.scalar_one())

    # Calculate savings: for cached requests, calculate what they would have cost
    result_cached = await session.execute(
        select(RequestLog.modelo, RequestLog.tokens_input, RequestLog.tokens_output)
        .where(RequestLog.cached == True)  # noqa: E712
    )
    cached_rows = result_cached.all()
    total_saved = sum(
        calculate_cost(row.modelo, row.tokens_input, row.tokens_output)
        for row in cached_rows
    )

    # Counts
    result_total = await session.execute(select(func.count(RequestLog.id)))
    total_requests = result_total.scalar_one()

    result_cached_count = await session.execute(
        select(func.count(RequestLog.id)).where(RequestLog.cached == True)  # noqa: E712
    )
    cached_requests = result_cached_count.scalar_one()

    return {
        "total_spent": round(total_spent, 6),
        "total_saved": round(total_saved, 6),
        "total_requests": total_requests,
        "cached_requests": cached_requests,
    }


@app.get("/api/dashboard/usage")
async def dashboard_usage(session: AsyncSession = Depends(get_session)):
    """
    Token consumption grouped by day (for charts).
    Returns a list of {date, tokens_input, tokens_output, cost}.
    """
    result = await session.execute(
        select(
            cast(RequestLog.timestamp, Date).label("date"),
            func.sum(RequestLog.tokens_input).label("tokens_input"),
            func.sum(RequestLog.tokens_output).label("tokens_output"),
            func.sum(RequestLog.coste_usd).label("cost"),
        )
        .group_by(cast(RequestLog.timestamp, Date))
        .order_by(cast(RequestLog.timestamp, Date))
    )

    return [
        {
            "date": str(row.date),
            "tokens_input": int(row.tokens_input or 0),
            "tokens_output": int(row.tokens_output or 0),
            "cost": round(float(row.cost or 0), 6),
        }
        for row in result.all()
    ]


@app.get("/api/dashboard/logs")
async def dashboard_logs(
    limit: int = 10,
    session: AsyncSession = Depends(get_session),
):
    """Last N proxied requests (most recent first)."""
    result = await session.execute(
        select(RequestLog)
        .order_by(RequestLog.timestamp.desc())
        .limit(limit)
    )
    logs = result.scalars().all()

    return [
        {
            "id": log.id,
            "usuario_id": log.usuario_id,
            "modelo": log.modelo,
            "prompt": log.prompt[:150] + ("..." if len(log.prompt) > 150 else ""),
            "tokens_input": log.tokens_input,
            "tokens_output": log.tokens_output,
            "coste_usd": log.coste_usd,
            "cached": log.cached,
            "timestamp": log.timestamp.isoformat(),
        }
        for log in logs
    ]


# ══════════════════════════════════════════════════════════════════
# Circuit Breaker endpoints
# ══════════════════════════════════════════════════════════════════
@app.get("/api/circuit-breaker")
async def get_circuit_breaker_status():
    """Returns the current state of the circuit breaker."""
    active = await is_circuit_open()
    return {"active": active}


@app.post("/api/circuit-breaker")
async def toggle_circuit_breaker(body: CircuitBreakerBody):
    """Toggle the circuit breaker on/off."""
    await set_circuit_breaker(body.active)
    state = "ACTIVADO 🚨" if body.active else "DESACTIVADO ✅"
    return {"active": body.active, "message": f"Circuit breaker {state}"}


# ══════════════════════════════════════════════════════════════════
# Health check
# ══════════════════════════════════════════════════════════════════
@app.get("/health")
async def health():
    return {"status": "ok", "timestamp": datetime.now(timezone.utc).isoformat()}
