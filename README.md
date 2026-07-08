<p align="center">
  <h1 align="center">🛡️ AI Cost Guard</h1>
  <p align="center">
    <strong>Intelligent API Gateway &amp; Proxy for LLM Cost Optimization</strong>
  </p>
  <p align="center">
    <em>Stop bleeding money on duplicate AI calls. Start shipping smarter.</em>
  </p>
  <p align="center">
    <img src="https://img.shields.io/badge/python-3.11+-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
    <img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
    <img src="https://img.shields.io/badge/React-18+-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-5+-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Redis-7+-DC382D?style=flat-square&logo=redis&logoColor=white" alt="Redis" />
    <img src="https://img.shields.io/badge/PostgreSQL-15+-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
    <img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="License" />
  </p>
</p>

---

## 📋 Table of Contents

- [The Problem](#-the-problem)
- [The Solution](#-the-solution)
- [Architecture](#-architecture)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#1-backend-setup)
  - [Frontend Setup](#2-frontend-setup)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [License](#-license)

---

## 🔥 The Problem

Every engineering team integrating LLMs into their product hits the same wall: **uncontrolled API costs that scale faster than revenue.**

The root causes are well-documented but rarely addressed at the infrastructure level:

- **Duplicate queries at scale.** Internal tools, chatbots, and automated pipelines fire the same prompts hundreds of times per day. A support bot answering "How do I reset my password?" doesn't need a fresh $0.03 GPT-4o round-trip every single time — but without a caching layer, that's exactly what happens.

- **Runaway loops in code.** A single misconfigured retry mechanism, an overly aggressive polling agent, or a LangChain loop without proper exit conditions can burn through thousands of tokens in minutes. By the time the alert fires, the invoice is already written.

- **Zero visibility until the bill arrives.** Most teams discover cost anomalies 30 days later on the OpenAI dashboard. There's no real-time per-user breakdown, no daily consumption graph, and no kill switch when things go wrong at 3 AM.

- **No emergency stop.** When a rogue process starts draining your API budget, the only option is to revoke the key — which takes down every service that depends on it.

> **The result:** Startups routinely report 3–5x higher LLM costs than necessary, with some teams discovering $2,000+ invoices from a single weekend of unattended automation.

---

## 💡 The Solution

**AI Cost Guard** is a self-hosted reverse proxy that sits between your application and the OpenAI API. Every request flows through it, giving you three layers of protection:

### 🧠 Semantic Cache (Redis)

Before any request reaches OpenAI, the proxy checks a Redis-backed cache using a deterministic hash of the prompt + model combination. Identical prompts return instantly from cache at **zero cost** — no tokens consumed, no API call made.

```
Your App  →  AI Cost Guard  →  Cache HIT?  →  Yes  →  Return cached response ($0.00)
                                    ↓
                                   No
                                    ↓
                              Forward to OpenAI  →  Cache response  →  Return to app
```

### 🚦 Rate Limiting (Per-User)

A sliding-window rate limiter enforces a configurable maximum of requests per minute per `usuario_id`. This prevents any single user, service, or runaway script from monopolizing your API budget.

### 🔴 Circuit Breaker (Panic Button)

A single toggle in the dashboard flips a Redis flag that **immediately blocks all outgoing requests** to OpenAI, returning a `503 Service Unavailable`. No key revocation, no deployment, no downtime for unrelated services. When the crisis is over, flip it back.

### 📊 Real-Time Cost Dashboard

A React-based control panel provides instant visibility into:
- **Total spend vs. total savings** (USD)
- **Cache hit rate** (percentage of requests served for free)
- **Daily token consumption** (interactive area chart)
- **Full request log** with per-request cost breakdown and cache status

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          CLIENT APPLICATION                            │
│              (Any app using OpenAI-compatible API format)               │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │
                               │  POST /proxy/v1/chat/completions
                               │  Header: X-Usuario-Id
                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        🛡️  AI COST GUARD                               │
│                        FastAPI Reverse Proxy                            │
│                                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │
│  │   Circuit     │  │    Rate      │  │   Semantic   │  │   Cost     │  │
│  │   Breaker     │──│   Limiter    │──│    Cache     │──│ Calculator │  │
│  │  (Redis flag) │  │ (5 req/min)  │  │ (SHA-256+TTL)│  │ (per model)│  │
│  └──────────────┘  └──────────────┘  └──────┬───────┘  └─────┬──────┘  │
│                                              │                │         │
└──────────────────────────────────────────────┼────────────────┼─────────┘
                                               │                │
                    ┌──────────────────────────┐│                │
                    │                          ││                │
                    ▼                          ▼│                ▼
         ┌──────────────────┐       ┌──────────────────┐  ┌──────────────┐
         │    🔴 Redis       │       │  🐘 PostgreSQL    │  │  🤖 OpenAI   │
         │                  │       │                  │  │     API      │
         │  • Response Cache│       │  • request_logs  │  │              │
         │  • Rate Counters │       │  • cost tracking │  │  gpt-4o      │
         │  • Circuit State │       │  • user history  │  │  gpt-4o-mini │
         └──────────────────┘       └──────────────────┘  │  gpt-4-turbo │
                                                          └──────────────┘
                               │
                               │  GET /api/dashboard/*
                               ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     📊 DASHBOARD (React + TypeScript)                   │
│                                                                         │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌──────────────────┐  │
│  │  KPI Cards │  │   Usage    │  │    Logs    │  │ Circuit Breaker  │  │
│  │  Spent /   │  │   Chart    │  │   Table    │  │  Toggle Switch   │  │
│  │  Saved     │  │ (Recharts) │  │ (Last 10)  │  │  (Panic Button)  │  │
│  └────────────┘  └────────────┘  └────────────┘  └──────────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

**Request Pipeline (in order):**

```
1. Circuit Breaker  →  Is the kill switch ON?       →  503 Service Unavailable
2. Rate Limiter     →  User exceeded 5 req/min?     →  429 Too Many Requests
3. Semantic Cache   →  Prompt already in Redis?      →  Return cached (cost: $0.00)
4. OpenAI Call      →  Forward to API, cache result  →  Return + log cost to Postgres
```

---

## ✨ Features

| Feature | Description | Status |
|---------|-------------|--------|
| **Reverse Proxy** | Drop-in replacement for OpenAI's `/v1/chat/completions` endpoint | ✅ |
| **Semantic Cache** | SHA-256 hash-based cache with configurable TTL (default: 1h) | ✅ |
| **Rate Limiting** | Sliding-window limiter per `usuario_id` (configurable max/window) | ✅ |
| **Circuit Breaker** | One-click kill switch — blocks all OpenAI calls instantly | ✅ |
| **Cost Tracking** | Per-request USD calculation based on real OpenAI pricing | ✅ |
| **Multi-Model** | Supports gpt-4o, gpt-4o-mini, gpt-4-turbo, gpt-3.5-turbo | ✅ |
| **Dashboard** | Real-time KPIs, usage charts, and request logs | ✅ |
| **Mock Mode** | Frontend works with simulated data when backend is offline | ✅ |
| **Auto-Refresh** | Dashboard polls backend every 30 seconds | ✅ |

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Backend** | Python 3.11+, FastAPI | Async reverse proxy and REST API |
| **ORM** | SQLModel + SQLAlchemy (async) | Type-safe database access |
| **Database** | PostgreSQL 15+ | Persistent request logs and cost records |
| **Cache & State** | Redis 7+ | Semantic cache, rate limiting, circuit breaker |
| **AI Client** | OpenAI Python SDK | Official async client for API calls |
| **Frontend** | React 18+, TypeScript 5+ | Dashboard SPA |
| **Bundler** | Vite 8+ | Fast dev server and production builds |
| **Styling** | Tailwind CSS 3 | Utility-first CSS with custom dark theme |
| **Charts** | Recharts | Responsive area charts for usage data |

---

## 📁 Project Structure

```
ai-cost-guard/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py          # Pydantic settings (env vars)
│   │   ├── database.py        # Async PostgreSQL engine + session factory
│   │   ├── main.py            # FastAPI app — all endpoints
│   │   ├── models.py          # SQLModel schemas + pricing table
│   │   └── redis_config.py    # Cache, rate limiter, circuit breaker
│   ├── requirements.txt
│   └── .env                   # Local environment variables
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CircuitBreaker.tsx
│   │   │   ├── KpiCards.tsx
│   │   │   ├── LogsTable.tsx
│   │   │   └── UsageChart.tsx
│   │   ├── data/
│   │   │   └── mockData.ts    # Simulated data for offline mode
│   │   ├── services/
│   │   │   └── api.ts         # API client with mock fallback
│   │   ├── types/
│   │   │   └── index.ts       # TypeScript interfaces
│   │   ├── App.tsx            # Main dashboard layout
│   │   ├── index.css          # Tailwind + custom styles
│   │   └── main.tsx           # React entry point
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Ensure the following are installed on your system:

| Dependency | Minimum Version | Installation |
|-----------|----------------|--------------|
| **Python** | 3.11+ | [python.org](https://www.python.org/downloads/) |
| **Node.js** | 18+ | [nodejs.org](https://nodejs.org/) |
| **PostgreSQL** | 15+ | [postgresql.org](https://www.postgresql.org/download/) |
| **Redis** | 7+ | [redis.io](https://redis.io/download/) |

---

### 1. Backend Setup

```bash
# Clone the repository
git clone https://github.com/your-username/ai-cost-guard.git
cd ai-cost-guard/backend

# Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # Linux / macOS
venv\Scripts\activate           # Windows

# Install dependencies
pip install -r requirements.txt
```

**Configure environment variables:**

```bash
# Copy the example and fill in your values
cp .env.example .env
```

```env
# .env
OPENAI_API_KEY=sk-your-openai-api-key-here
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/ai_cost_guard
REDIS_URL=redis://localhost:6379/0
RATE_LIMIT_MAX_REQUESTS=5
RATE_LIMIT_WINDOW_SECONDS=60
APP_ENV=development
```

**Create the PostgreSQL database:**

```bash
# Connect to PostgreSQL and create the database
psql -U postgres -c "CREATE DATABASE ai_cost_guard;"
```

**Start the backend server:**

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`. Interactive docs at `http://localhost:8000/docs`.

---

### 2. Frontend Setup

```bash
cd ai-cost-guard/frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The dashboard will be available at `http://localhost:5173`.

> **Note:** The frontend works out of the box with simulated data. When the backend is running on `localhost:8000`, it automatically switches to live data.

To point the frontend to a different backend URL:

```bash
# Create a .env file in the frontend directory
echo "VITE_API_URL=http://your-backend-host:8000" > .env
```

---

## 🔐 Environment Variables

### Backend (`/backend/.env`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENAI_API_KEY` | ✅ | — | Your OpenAI API key |
| `DATABASE_URL` | ✅ | `postgresql+asyncpg://postgres:postgres@localhost:5432/ai_cost_guard` | PostgreSQL connection string (must use `asyncpg` driver) |
| `REDIS_URL` | ✅ | `redis://localhost:6379/0` | Redis connection string |
| `RATE_LIMIT_MAX_REQUESTS` | ❌ | `5` | Max requests per user per window |
| `RATE_LIMIT_WINDOW_SECONDS` | ❌ | `60` | Rate limit window in seconds |
| `APP_ENV` | ❌ | `development` | Set to `production` to disable SQL echo logging |

### Frontend (`/frontend/.env`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VITE_API_URL` | ❌ | `http://localhost:8000` | Backend API base URL |

---

## 📡 API Reference

### Proxy

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/proxy/v1/chat/completions` | Proxied OpenAI chat completion (requires `X-Usuario-Id` header) |

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/dashboard/stats` | KPIs: total spent, total saved, request counts |
| `GET` | `/api/dashboard/usage` | Daily token consumption (for charts) |
| `GET` | `/api/dashboard/logs?limit=10` | Last N request logs |

### Circuit Breaker

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/circuit-breaker` | Current circuit breaker state |
| `POST` | `/api/circuit-breaker` | Toggle circuit breaker (`{ "active": true }`) |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Service health check |

---

## 🧪 Quick Test

Once both services are running, test the proxy with `curl`:

```bash
curl -X POST http://localhost:8000/proxy/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "X-Usuario-Id: test-user-01" \
  -d '{
    "model": "gpt-4o-mini",
    "messages": [
      {"role": "user", "content": "What is a reverse proxy?"}
    ]
  }'
```

Send the same request again — the second call returns instantly from cache at `$0.00`.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  <sub>Built with ⚡ by engineers who got tired of surprise AI invoices.</sub>
</p>
