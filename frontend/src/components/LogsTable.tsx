import type { LogEntry } from '../types';

/* ═══════════════════════════════════════════════════════════════════
   Logs Table — Last N proxied requests
   ═══════════════════════════════════════════════════════════════════ */

interface LogsTableProps {
  logs: LogEntry[];
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('es-ES', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export default function LogsTable({ logs }: LogsTableProps) {
  return (
    <div
      id="logs-table-panel"
      className="glass-card overflow-hidden animate-slide-up"
      style={{ animationDelay: '500ms', animationFillMode: 'both' }}
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/[0.06]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z" />
              </svg>
            </div>
            <h2 className="text-base font-semibold text-white/90">Últimas Peticiones</h2>
          </div>
          <span className="text-xs text-white/30 font-mono">{logs.length} registros</span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.04]">
              <th className="text-left px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/30">
                Prompt
              </th>
              <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/30">
                Modelo
              </th>
              <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/30">
                Tokens
              </th>
              <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/30">
                Coste
              </th>
              <th className="text-center px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/30">
                Fuente
              </th>
              <th className="text-right px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-white/30">
                Fecha
              </th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log, i) => (
              <tr
                key={log.id}
                className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors duration-200 group"
              >
                {/* Prompt */}
                <td className="px-6 py-4 max-w-[300px]">
                  <p className="text-white/70 truncate group-hover:text-white/90 transition-colors font-mono text-xs leading-relaxed">
                    {log.prompt}
                  </p>
                </td>

                {/* Model */}
                <td className="px-4 py-4">
                  <span className="text-xs font-mono text-white/40 bg-white/[0.04] px-2 py-1 rounded-md">
                    {log.modelo}
                  </span>
                </td>

                {/* Tokens */}
                <td className="px-4 py-4 text-right">
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="text-xs text-cyan-400/80 font-mono">
                      ↑ {log.tokens_input.toLocaleString()}
                    </span>
                    <span className="text-xs text-emerald-400/80 font-mono">
                      ↓ {log.tokens_output.toLocaleString()}
                    </span>
                  </div>
                </td>

                {/* Cost */}
                <td className="px-4 py-4 text-right">
                  <span className={`font-mono text-xs font-medium ${
                    log.coste_usd === 0 ? 'text-emerald-400' : 'text-white/60'
                  }`}>
                    ${log.coste_usd.toFixed(6)}
                  </span>
                </td>

                {/* Source badge */}
                <td className="px-4 py-4 text-center">
                  {log.cached ? (
                    <span className="badge-cache">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Caché
                    </span>
                  ) : (
                    <span className="badge-live">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      API
                    </span>
                  )}
                </td>

                {/* Timestamp */}
                <td className="px-6 py-4 text-right">
                  <span className="text-xs text-white/30 font-mono">
                    {formatTimestamp(log.timestamp)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
