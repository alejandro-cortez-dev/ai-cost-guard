import { useState } from 'react';

/* ═══════════════════════════════════════════════════════════════════
   Circuit Breaker — The "Panic Button" toggle
   ═══════════════════════════════════════════════════════════════════ */

interface CircuitBreakerProps {
  active: boolean;
  onToggle: (newState: boolean) => Promise<void>;
}

export default function CircuitBreaker({ active, onToggle }: CircuitBreakerProps) {
  const [loading, setLoading] = useState(false);
  const [isActive, setIsActive] = useState(active);

  const handleToggle = async () => {
    setLoading(true);
    try {
      await onToggle(!isActive);
      setIsActive(!isActive);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="circuit-breaker-panel"
      className={`glass-card p-6 transition-all duration-500 animate-slide-up ${
        isActive
          ? 'border-red-500/30 shadow-[0_0_30px_rgba(239,68,68,0.15)]'
          : 'border-emerald-500/15'
      }`}
      style={{ animationDelay: '300ms', animationFillMode: 'both' }}
    >
      {/* Top accent line */}
      <div
        className={`absolute inset-x-0 top-0 h-px transition-all duration-500 ${
          isActive
            ? 'bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-80'
            : 'bg-gradient-to-r from-transparent via-emerald-500 to-transparent opacity-40'
        }`}
      />

      <div className="flex items-center justify-between">
        {/* Left side — info */}
        <div className="flex items-center gap-4">
          {/* Animated icon */}
          <div
            className={`relative p-3 rounded-xl transition-all duration-500 ${
              isActive
                ? 'bg-red-500/15 text-red-400'
                : 'bg-emerald-500/10 text-emerald-400'
            }`}
          >
            {isActive ? (
              <svg className="w-7 h-7 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            ) : (
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}

            {/* Pulse ring when active */}
            {isActive && (
              <span className="absolute inset-0 rounded-xl animate-ping bg-red-500/20" />
            )}
          </div>

          <div>
            <h3 className="text-base font-semibold text-white/90">
              Circuit Breaker
            </h3>
            <p className={`text-sm mt-0.5 transition-colors duration-300 ${
              isActive ? 'text-red-400/80' : 'text-white/40'
            }`}>
              {isActive
                ? '🚨 ACTIVADO — Todas las llamadas a OpenAI bloqueadas'
                : '✅ Desactivado — Proxy operando con normalidad'}
            </p>
          </div>
        </div>

        {/* Right side — toggle switch */}
        <button
          id="circuit-breaker-toggle"
          onClick={handleToggle}
          disabled={loading}
          className="group relative flex items-center"
          aria-label="Toggle circuit breaker"
        >
          {/* Track */}
          <div
            className={`relative w-16 h-8 rounded-full transition-all duration-500 cursor-pointer ${
              isActive
                ? 'bg-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                : 'bg-white/10 hover:bg-white/15'
            }`}
          >
            {/* Knob */}
            <div
              className={`absolute top-1 w-6 h-6 rounded-full transition-all duration-500 shadow-lg ${
                isActive
                  ? 'left-9 bg-red-500 shadow-red-500/40'
                  : 'left-1 bg-white/70 group-hover:bg-white/90'
              }`}
            >
              {loading && (
                <svg className="absolute inset-0.5 w-5 h-5 animate-spin text-white/60" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}
