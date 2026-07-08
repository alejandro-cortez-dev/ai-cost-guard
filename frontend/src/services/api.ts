import type { DashboardStats, DailyUsage, LogEntry, CircuitBreakerState } from '../types';
import { mockStats, mockUsage, mockLogs, mockCircuitBreaker } from '../data/mockData';

/* ═══════════════════════════════════════════════════════════════════
   API Service — fetches from the backend with automatic fallback
   to mock data when the server is unreachable.
   ═══════════════════════════════════════════════════════════════════ */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

async function safeFetch<T>(url: string, fallback: T, options?: RequestInit): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${url}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    console.warn(`⚠ Backend unreachable (${url}). Using mock data.`);
    return fallback;
  }
}

// ── Dashboard endpoints ──────────────────────────────────────────
export const fetchStats = (): Promise<DashboardStats> =>
  safeFetch('/api/dashboard/stats', mockStats);

export const fetchUsage = (): Promise<DailyUsage[]> =>
  safeFetch('/api/dashboard/usage', mockUsage);

export const fetchLogs = (limit = 10): Promise<LogEntry[]> =>
  safeFetch(`/api/dashboard/logs?limit=${limit}`, mockLogs);

// ── Circuit Breaker ──────────────────────────────────────────────
export const fetchCircuitBreaker = (): Promise<CircuitBreakerState> =>
  safeFetch('/api/circuit-breaker', mockCircuitBreaker);

export const toggleCircuitBreaker = (active: boolean): Promise<CircuitBreakerState> =>
  safeFetch('/api/circuit-breaker', { active, message: '' }, {
    method: 'POST',
    body: JSON.stringify({ active }),
  });
