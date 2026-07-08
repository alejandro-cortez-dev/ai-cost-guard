@echo off
cd /d "%~dp0"

REM =============================================
REM  Commit 1: Project scaffolding
REM =============================================
git add .gitignore LICENSE
git commit -m "chore: initial project setup with .gitignore and MIT license"

REM =============================================
REM  Commit 2: Backend core — config, DB, models
REM =============================================
git add backend/requirements.txt backend/.env.example backend/app/__init__.py backend/app/config.py backend/app/database.py backend/app/models.py
git commit -m "feat(backend): add FastAPI project structure, database models, and config" -m "- Add requirements.txt with pinned dependencies (FastAPI, SQLModel, asyncpg, Redis, OpenAI)" -m "- Add pydantic-settings config with env var validation and lru_cache singleton" -m "- Add async PostgreSQL engine with connection pooling (SQLAlchemy + asyncpg)" -m "- Add RequestLog SQLModel with cost tracking fields and multi-model pricing table" -m "- Add .env.example template for backend environment variables"

REM =============================================
REM  Commit 3: Backend — Redis layer
REM =============================================
git add backend/app/redis_config.py
git commit -m "feat(backend): implement Redis layer with semantic cache, rate limiter, and circuit breaker" -m "- Add SHA-256 hash-based semantic cache with configurable TTL (1h default)" -m "- Add sliding-window rate limiter (5 req/min per user, configurable)" -m "- Add circuit breaker flag for emergency kill switch via Redis key"

REM =============================================
REM  Commit 4: Backend — main.py (all endpoints)
REM =============================================
git add backend/app/main.py
git commit -m "feat(backend): implement reverse proxy endpoint and dashboard REST API" -m "- Add POST /proxy/v1/chat/completions with full pipeline: circuit breaker, rate limit, cache, OpenAI" -m "- Add GET /api/dashboard/stats for KPIs (total spent, total saved, request counts)" -m "- Add GET /api/dashboard/usage for daily token consumption (chart data)" -m "- Add GET /api/dashboard/logs for paginated request history" -m "- Add GET/POST /api/circuit-breaker for panic button state management" -m "- Add CORS middleware and async lifespan hooks for clean startup/shutdown"

REM =============================================
REM  Commit 5: Frontend — Vite + Tailwind scaffold
REM =============================================
git add frontend/package.json frontend/package-lock.json frontend/tsconfig.json frontend/tsconfig.app.json frontend/tsconfig.node.json frontend/vite.config.ts frontend/tailwind.config.js frontend/postcss.config.js frontend/index.html frontend/.gitignore
git commit -m "feat(frontend): scaffold React 18 + TypeScript + Vite + Tailwind CSS project" -m "- Initialize Vite with react-ts template" -m "- Configure Tailwind CSS v3 with custom dark theme, glassmorphism utilities, and animations" -m "- Add Inter and JetBrains Mono fonts via Google Fonts" -m "- Add SEO meta tags and proper HTML lang attribute"

REM =============================================
REM  Commit 6: Frontend — types, mock data, API service
REM =============================================
git add frontend/src/types/ frontend/src/data/ frontend/src/services/
git commit -m "feat(frontend): add TypeScript interfaces, mock data, and API service layer" -m "- Add typed interfaces matching backend response schemas (Stats, Usage, Logs, CircuitBreaker)" -m "- Add realistic mock data (10 log entries, 7 days usage, KPI stats) for offline mode" -m "- Add API service with safeFetch wrapper and automatic fallback to mock data"

REM =============================================
REM  Commit 7: Frontend — UI components
REM =============================================
git add frontend/src/components/ frontend/src/index.css
git commit -m "feat(frontend): implement dashboard UI components with glassmorphism design" -m "- Add KpiCards with animated counters (ease-out cubic), gradient accents per metric" -m "- Add CircuitBreaker toggle with red glow, pulse animation, and loading spinner" -m "- Add LogsTable with cache/API badges, token arrows, and hover effects" -m "- Add UsageChart (Recharts area chart) with gradient fills and custom tooltip" -m "- Add global CSS with glass-card, shimmer, glow-ring, and gradient text utilities"

REM =============================================
REM  Commit 8: Frontend — App.tsx and entry point
REM =============================================
git add frontend/src/App.tsx frontend/src/main.tsx
git commit -m "feat(frontend): compose dashboard layout with auto-refresh and ambient effects" -m "- Add App.tsx orchestrating KPIs, circuit breaker, chart, and logs table" -m "- Add ambient background gradients (cyan, violet, emerald) for depth effect" -m "- Add 30-second auto-refresh with visual loading state indicator" -m "- Add manual refresh button with spinning icon animation"

REM =============================================
REM  Commit 9: Frontend — remaining static assets
REM =============================================
git add frontend/public/ frontend/src/assets/ frontend/.oxlintrc.json frontend/README.md
git commit -m "chore(frontend): add static assets and linter config"

REM =============================================
REM  Commit 10: Documentation
REM =============================================
git add README.md
git commit -m "docs: add comprehensive README with architecture diagram, setup guide, and API reference" -m "- Add project overview explaining LLM cost optimization problem and solution" -m "- Add ASCII architecture diagram showing full request pipeline" -m "- Add step-by-step installation guide for both backend and frontend" -m "- Add environment variables reference table with defaults" -m "- Add complete API endpoint documentation" -m "- Add quick test curl example for proxy verification"

REM =============================================
REM  Commit 11: Add any remaining untracked files
REM =============================================
git add -A
git diff --cached --quiet || git commit -m "chore: add remaining project files"

echo.
echo ============================================
echo  ALL COMMITS COMPLETE
echo ============================================
git log --oneline
