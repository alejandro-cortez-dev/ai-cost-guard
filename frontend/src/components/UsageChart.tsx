import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { DailyUsage } from '../types';

/* ═══════════════════════════════════════════════════════════════════
   Usage Chart — Daily token consumption (area chart)
   ═══════════════════════════════════════════════════════════════════ */

interface UsageChartProps {
  data: DailyUsage[];
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
}

/* Custom tooltip with glassmorphism */
function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-surface-850/95 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-xs font-semibold text-white/60 mb-2">
        {formatDate(label)}
      </p>
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
          <span className="text-xs text-white/50">Input:</span>
          <span className="text-xs font-mono font-semibold text-cyan-400">
            {payload[0]?.value?.toLocaleString()} tokens
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-violet-400" />
          <span className="text-xs text-white/50">Output:</span>
          <span className="text-xs font-mono font-semibold text-violet-400">
            {payload[1]?.value?.toLocaleString()} tokens
          </span>
        </div>
        <div className="pt-1.5 mt-1.5 border-t border-white/10 flex items-center gap-2">
          <span className="text-xs text-white/40">Coste:</span>
          <span className="text-xs font-mono font-bold text-amber-400">
            ${payload[0]?.payload?.cost?.toFixed(4)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function UsageChart({ data }: UsageChartProps) {
  return (
    <div
      id="usage-chart-panel"
      className="glass-card p-6 animate-slide-up"
      style={{ animationDelay: '400ms', animationFillMode: 'both' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-white/90">Consumo Diario de Tokens</h2>
        </div>
        <span className="text-xs text-white/30 font-mono">últimos {data.length} días</span>
      </div>

      {/* Chart */}
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="gradientInput" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="gradientOutput" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#a78bfa" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />

            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.3)' }}
              axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
              tickLine={false}
            />

            <YAxis
              tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`}
              tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.25)' }}
              axisLine={false}
              tickLine={false}
            />

            <Tooltip content={<CustomTooltip />} />

            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', paddingBottom: '12px' }}
            />

            <Area
              name="Tokens Input"
              type="monotone"
              dataKey="tokens_input"
              stroke="#22d3ee"
              strokeWidth={2}
              fill="url(#gradientInput)"
              dot={false}
              activeDot={{ r: 4, fill: '#22d3ee', strokeWidth: 0 }}
            />

            <Area
              name="Tokens Output"
              type="monotone"
              dataKey="tokens_output"
              stroke="#a78bfa"
              strokeWidth={2}
              fill="url(#gradientOutput)"
              dot={false}
              activeDot={{ r: 4, fill: '#a78bfa', strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
