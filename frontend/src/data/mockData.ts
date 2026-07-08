import type { DashboardStats, DailyUsage, LogEntry, CircuitBreakerState } from '../types';

/* ═══════════════════════════════════════════════════════════════════
   Mock data — used when the backend is offline so the UI is always
   functional from the first second.
   ═══════════════════════════════════════════════════════════════════ */

export const mockStats: DashboardStats = {
  total_spent: 4.832715,
  total_saved: 2.146320,
  total_requests: 247,
  cached_requests: 89,
};

export const mockUsage: DailyUsage[] = [
  { date: '2026-07-01', tokens_input: 12400, tokens_output: 8300,  cost: 0.52 },
  { date: '2026-07-02', tokens_input: 18700, tokens_output: 11200, cost: 0.81 },
  { date: '2026-07-03', tokens_input: 9800,  tokens_output: 6100,  cost: 0.38 },
  { date: '2026-07-04', tokens_input: 24500, tokens_output: 15800, cost: 1.12 },
  { date: '2026-07-05', tokens_input: 15300, tokens_output: 9600,  cost: 0.67 },
  { date: '2026-07-06', tokens_input: 21100, tokens_output: 13400, cost: 0.94 },
  { date: '2026-07-07', tokens_input: 8200,  tokens_output: 5100,  cost: 0.35 },
];

export const mockLogs: LogEntry[] = [
  {
    id: 1,
    usuario_id: 'user_42',
    modelo: 'gpt-4o',
    prompt: '¿Cuál es la diferencia entre async y await en Python?',
    tokens_input: 1240,
    tokens_output: 820,
    coste_usd: 0.01118,
    cached: false,
    timestamp: '2026-07-07T18:32:14Z',
  },
  {
    id: 2,
    usuario_id: 'user_42',
    modelo: 'gpt-4o',
    prompt: '¿Cuál es la diferencia entre async y await en Python?',
    tokens_input: 1240,
    tokens_output: 820,
    coste_usd: 0.0,
    cached: true,
    timestamp: '2026-07-07T18:35:02Z',
  },
  {
    id: 3,
    usuario_id: 'user_99',
    modelo: 'gpt-4o-mini',
    prompt: 'Genera un resumen ejecutivo del informe trimestral Q2 2026...',
    tokens_input: 3420,
    tokens_output: 1850,
    coste_usd: 0.001623,
    cached: false,
    timestamp: '2026-07-07T17:45:30Z',
  },
  {
    id: 4,
    usuario_id: 'user_07',
    modelo: 'gpt-4o',
    prompt: 'Escribe una función recursiva para el problema de las Torres de Hanoi',
    tokens_input: 890,
    tokens_output: 1420,
    coste_usd: 0.016425,
    cached: false,
    timestamp: '2026-07-07T16:12:55Z',
  },
  {
    id: 5,
    usuario_id: 'user_07',
    modelo: 'gpt-4o',
    prompt: 'Escribe una función recursiva para el problema de las Torres de Hanoi',
    tokens_input: 890,
    tokens_output: 1420,
    coste_usd: 0.0,
    cached: true,
    timestamp: '2026-07-07T16:14:10Z',
  },
  {
    id: 6,
    usuario_id: 'user_15',
    modelo: 'gpt-4-turbo',
    prompt: 'Analiza el código fuente del módulo de autenticación y sugiere mejoras...',
    tokens_input: 5200,
    tokens_output: 3100,
    coste_usd: 0.145,
    cached: false,
    timestamp: '2026-07-06T22:08:44Z',
  },
  {
    id: 7,
    usuario_id: 'user_42',
    modelo: 'gpt-4o-mini',
    prompt: 'Traduce al inglés: El sistema de caché semántica permite...',
    tokens_input: 650,
    tokens_output: 480,
    coste_usd: 0.000386,
    cached: false,
    timestamp: '2026-07-06T20:55:12Z',
  },
  {
    id: 8,
    usuario_id: 'user_99',
    modelo: 'gpt-4o',
    prompt: 'Explica el patrón Circuit Breaker en arquitectura de microservicios',
    tokens_input: 1100,
    tokens_output: 1680,
    coste_usd: 0.01955,
    cached: false,
    timestamp: '2026-07-06T19:30:08Z',
  },
  {
    id: 9,
    usuario_id: 'user_15',
    modelo: 'gpt-4o',
    prompt: 'Explica el patrón Circuit Breaker en arquitectura de microservicios',
    tokens_input: 1100,
    tokens_output: 1680,
    coste_usd: 0.0,
    cached: true,
    timestamp: '2026-07-06T19:42:33Z',
  },
  {
    id: 10,
    usuario_id: 'user_07',
    modelo: 'gpt-3.5-turbo',
    prompt: 'Dame 5 ideas de nombres para una startup de IA enfocada en...',
    tokens_input: 780,
    tokens_output: 520,
    coste_usd: 0.00117,
    cached: false,
    timestamp: '2026-07-06T15:20:01Z',
  },
];

export const mockCircuitBreaker: CircuitBreakerState = {
  active: false,
};
