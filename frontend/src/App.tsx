import { useState, useEffect } from 'react';

import KpiCards from './components/KpiCards';
import CircuitBreaker from './components/CircuitBreaker';
import UsageChart from './components/UsageChart';
import LogsTable from './components/LogsTable';

import { fetchStats, fetchUsage, fetchLogs, fetchCircuitBreaker, toggleCircuitBreaker } from './services/api';
import type { DashboardStats, DailyUsage, LogEntry } from './types';
import { mockStats, mockUsage, mockLogs } from './data/mockData';

/* ═══════════════════════════════════════════════════════════════════
   App — AI Cost Guard Dashboard
   ═══════════════════════════════════════════════════════════════════ */

export default function App() {
  const [stats, setStats]               = useState<DashboardStats>(mockStats);
  const [usage, setUsage]               = useState<DailyUsage[]>(mockUsage);
  const [logs, setLogs]                 = useState<LogEntry[]>(mockLogs);
  const [circuitActive, setCircuitActive] = useState(false);
  const [loading, setLoading]           = useState(true);
  const [lastRefresh, setLastRefresh]   = useState<Date>(new Date());

  // ── Initial data load ──────────────────────────────────────────
  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      try {
        const [s, u, l, cb] = await Promise.all([
          fetchStats(),
          fetchUsage(),
          fetchLogs(),
          fetchCircuitBreaker(),
        ]);
        setStats(s);
        setUsage(u);
        setLogs(l);
        setCircuitActive(cb.active);
      } catch {
        // Mocks already set as defaults
      } finally {
        setLoading(false);
        setLastRefresh(new Date());
      }
    }

    loadDashboard();

    // Auto-refresh every 30 seconds
    const interval = setInterval(loadDashboard, 30_000);
    return () => clearInterval(interval);
  }, []);

  // ── Circuit Breaker toggle handler ─────────────────────────────
  const handleCircuitToggle = async (newState: boolean) => {
    const result = await toggleCircuitBreaker(newState);
    setCircuitActive(result.active);
  };

  // ── Manual refresh ─────────────────────────────────────────────
  const handleRefresh = async () => {
    setLoading(true);
    try {
      const [s, u, l] = await Promise.all([fetchStats(), fetchUsage(), fetchLogs()]);
      setStats(s);
      setUsage(u);
      setLogs(l);
    } finally {
      setLoading(false);
      setLastRefresh(new Date());
    }
  };

  return (
    <div className="min-h-screen bg-surface-950 relative overflow-hidden">
      {/* ── Background effects ─────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-cyan-500/[0.03] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-violet-500/[0.03] rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/[0.015] rounded-full blur-[150px]" />
      </div>

      {/* ── Content ────────────────────────────────────────────── */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        {/* ── Header ───────────────────────────────────────────── */}
        <header className="mb-10 animate-fade-in">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                {/* Logo / icon */}
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-cyan-500/20">
                  <svg className="w-7 h-7 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">
                    <span className="text-gradient-cyan">AI Cost</span>{' '}
                    <span className="text-white/90">Guard</span>
                  </h1>
                  <p className="text-sm text-white/30 mt-0.5">
                    Dashboard de Control — Proxy Inteligente de IA
                  </p>
                </div>
              </div>
            </div>

            {/* Refresh button + status */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-xs text-white/25">
                <div className={`status-dot ${loading ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                <span className="font-mono">
                  {loading ? 'Cargando...' : `Actualizado ${lastRefresh.toLocaleTimeString('es-ES')}`}
                </span>
              </div>

              <button
                id="refresh-button"
                onClick={handleRefresh}
                disabled={loading}
                className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.06] text-white/40 
                           hover:text-white/70 hover:bg-white/[0.08] hover:border-white/10
                           transition-all duration-300 disabled:opacity-30"
                aria-label="Refresh data"
              >
                <svg
                  className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182M2.985 19.644l3.181-3.182" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        {/* ── KPI Cards ────────────────────────────────────────── */}
        <section className="mb-6">
          <KpiCards stats={stats} />
        </section>

        {/* ── Circuit Breaker ──────────────────────────────────── */}
        <section className="mb-6">
          <CircuitBreaker active={circuitActive} onToggle={handleCircuitToggle} />
        </section>

        {/* ── Chart + Table grid ───────────────────────────────── */}
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
          <UsageChart data={usage} />
          <LogsTable logs={logs} />
        </section>

        {/* ── Footer ───────────────────────────────────────────── */}
        <footer className="text-center py-6 text-xs text-white/15 animate-fade-in">
          <p>AI Cost Guard v0.1.0 — Proxy inteligente para optimización de costes de IA</p>
        </footer>
      </div>
    </div>
  );
}
