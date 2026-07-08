"""
SQLModel data models for the ai_cost_guard database.
Each model maps 1:1 to a PostgreSQL table.
"""

from datetime import datetime, timezone
from typing import Optional
from sqlmodel import SQLModel, Field
from sqlalchemy import Column, Text


class RequestLog(SQLModel, table=True):
    """
    Stores every proxied request — both cache hits and real OpenAI calls.
    The `cached` flag + `coste_usd` allow the dashboard to calculate savings.
    """

    __tablename__ = "request_logs"

    id: Optional[int] = Field(default=None, primary_key=True)
    usuario_id: str = Field(index=True, max_length=128)
    modelo: str = Field(default="gpt-4o", max_length=64)
    prompt: str = Field(sa_column=Column(Text))
    respuesta: str = Field(sa_column=Column(Text))
    tokens_input: int = Field(default=0)
    tokens_output: int = Field(default=0)
    coste_usd: float = Field(default=0.0)
    cached: bool = Field(default=False)
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


# -- Pricing Table -------------------------------------------------
# USD per token for supported models (input / output).
# Source: https://openai.com/api/pricing  (updated 2025-06)
MODEL_PRICING: dict[str, dict[str, float]] = {
    "gpt-4o": {
        "input":  2.50 / 1_000_000,   # $2.50 per 1M input tokens
        "output": 10.00 / 1_000_000,   # $10.00 per 1M output tokens
    },
    "gpt-4o-mini": {
        "input":  0.15 / 1_000_000,
        "output": 0.60 / 1_000_000,
    },
    "gpt-4-turbo": {
        "input":  10.00 / 1_000_000,
        "output": 30.00 / 1_000_000,
    },
    "gpt-3.5-turbo": {
        "input":  0.50 / 1_000_000,
        "output": 1.50 / 1_000_000,
    },
}


def calculate_cost(model: str, tokens_input: int, tokens_output: int) -> float:
    """
    Returns the cost in USD for a given request.
    Falls back to gpt-4o pricing if the model is unknown.
    """
    pricing = MODEL_PRICING.get(model, MODEL_PRICING["gpt-4o"])
    cost = (tokens_input * pricing["input"]) + (tokens_output * pricing["output"])
    return round(cost, 8)
