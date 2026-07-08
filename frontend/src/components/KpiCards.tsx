import { useEffect, useRef } from 'react';
import type { DashboardStats } from '../types';

/* ═══════════════════════════════════════════════════════════════════
   KPI Cards — Three main metrics displayed at the top
   ═══════════════════════════════════════════════════════════════════ */

interface KpiCardsProps {
  stats: DashboardStats;
}

/** Animated counter hook — rolls numbers up on mount / data change */
function useAnimatedValue(target: number, duration = 1200): number {
  const ref = useRef<number>(0);
  const frameRef = useRef<number>(0);
  const startRef = useRef<number | null>(null);
  const currentRef = useRef<number>(0);

  useEffect(() => {
    const start = currentRef.current;
    startRef.current = null;

    const animate = (timestamp: number) => {
      if (startRef.current === null) startRef.current = timestamp;
      const progress = Math.min((timestamp - startRef.current) / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      currentRef.current = start + (target - start) * eased;
      ref.current = currentRef.current;

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);

  // Force re-renders via state
  const [value, setValue] = __useState(0);

  useEffect(() => {
    const interval = setInterval(() => setValue(ref.current), 16);
    return () => clearInterval(interval);
  }, [target]);

  return value;
}

// Workaround: import useState separately to avoid naming conflict
import { useState as __useState } from 'react';

function AnimatedNumber({ value, decimals = 2, prefix = '' }: { value: number; decimals?: number; prefix?: string }) {
  const animated = useAnimatedValue(value);
  return <span>{prefix}{animated.toFixed(decimals)}</span>;
}

export default function KpiCards({ stats }: KpiCardsProps) {
  const cachePercentage = stats.total_requests > 0
    ? (stats.cached_requests / stats.total_requests) * 100
    : 0;

  const cards = [
    {
      id: 'kpi-total-spent',
      title: 'Gasto Total',
      value: stats.total_spent,
      prefix: '$',
      decimals: 4,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
        </svg>
      ),
      gradient: 'from-rose-500/20 to-amber-500/20',
      border: 'border-rose-500/20',
      iconBg: 'bg-rose-500/10 text-rose-400',
      valueColor: 'text-gradient-rose',
    },
    {
      id: 'kpi-total-saved',
      title: 'Dinero Ahorrado',
      value: stats.total_saved,
      prefix: '$',
      decimals: 4,
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
      ),
      gradient: 'from-emerald-500/20 to-cyan-500/20',
      border: 'border-emerald-500/20',
      iconBg: 'bg-emerald-500/10 text-emerald-400',
      valueColor: 'text-gradient-cyan',
    },
    {
      id: 'kpi-cache-rate',
      title: 'Peticiones en Caché',
      value: cachePercentage,
      prefix: '',
      decimals: 1,
      suffix: '%',
      icon: (
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
        </svg>
      ),
      gradient: 'from-violet-500/20 to-cyan-500/20',
      border: 'border-violet-500/20',
      iconBg: 'bg-violet-500/10 text-violet-400',
      valueColor: 'text-gradient-violet',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {cards.map((card, i) => (
        <div
          key={card.id}
          id={card.id}
          className={`glass-card kpi-shimmer p-6 transition-all duration-300 hover:scale-[1.02] hover:border-white/10 animate-slide-up ${card.border}`}
          style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'both' }}
        >
          {/* Top gradient accent */}
          <div className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r ${card.gradient} opacity-60`} />

          <div className="flex items-start justify-between mb-4">
            <div className={`p-2.5 rounded-xl ${card.iconBg}`}>
              {card.icon}
            </div>
            <span className="text-[11px] font-medium uppercase tracking-wider text-white/30">
              {card.title}
            </span>
          </div>

          <div className={`text-3xl font-bold tracking-tight ${card.valueColor}`}>
            <AnimatedNumber value={card.value} decimals={card.decimals} prefix={card.prefix} />
            {'suffix' in card && <span className="text-2xl ml-0.5">{card.suffix}</span>}
          </div>

          <div className="mt-3 text-xs text-white/30">
            {card.id === 'kpi-cache-rate'
              ? `${stats.cached_requests} de ${stats.total_requests} peticiones`
              : card.id === 'kpi-total-saved'
                ? 'gracias a la caché semántica'
                : `${stats.total_requests} peticiones totales`
            }
          </div>
        </div>
      ))}
    </div>
  );
}
