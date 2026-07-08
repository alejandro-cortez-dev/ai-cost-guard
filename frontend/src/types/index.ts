/* ── TypeScript interfaces for the AI Cost Guard dashboard ────── */

/** KPI stats returned by GET /api/dashboard/stats */
export interface DashboardStats {
  total_spent: number;
  total_saved: number;
  total_requests: number;
  cached_requests: number;
}

/** Single day usage returned by GET /api/dashboard/usage */
export interface DailyUsage {
  date: string;
  tokens_input: number;
  tokens_output: number;
  cost: number;
}

/** Single log entry returned by GET /api/dashboard/logs */
export interface LogEntry {
  id: number;
  usuario_id: string;
  modelo: string;
  prompt: string;
  tokens_input: number;
  tokens_output: number;
  coste_usd: number;
  cached: boolean;
  timestamp: string;
}

/** Circuit breaker state returned by GET /api/circuit-breaker */
export interface CircuitBreakerState {
  active: boolean;
  message?: string;
}
