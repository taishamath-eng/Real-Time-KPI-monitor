export default function Header({ status, tick, isPaused, onPause, onResume, timestamp }) {
  const statusConfig = {
    live:       { dot: 'bg-accent-green pulse-dot', label: 'LIVE',       labelColor: 'text-accent-green' },
    paused:     { dot: 'bg-accent-yellow',          label: 'PAUSED',     labelColor: 'text-accent-yellow' },
    connecting: { dot: 'bg-accent-blue pulse-dot',  label: 'CONNECTING', labelColor: 'text-accent-blue' },
    error:      { dot: 'bg-accent-red pulse-dot',   label: 'ERROR',      labelColor: 'text-accent-red' },
  }
  const cfg = statusConfig[status] || statusConfig.connecting

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-[#1a2840] bg-[#0d1526]">
      {/* Left — branding */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-accent-blue flex items-center justify-center text-white font-bold text-sm">
          KPI
        </div>
        <div>
          <h1 className="text-white font-semibold text-base leading-tight">
            Real-Time KPI Monitor
          </h1>
          <p className="text-[#475569] text-xs">
            Binance Live Trade Data · 10 Pairs
          </p>
        </div>
      </div>

      {/* Centre — status */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${cfg.dot}`} />
          <span className={`text-xs font-semibold tracking-widest ${cfg.labelColor}`}>
            {cfg.label}
          </span>
        </div>

        {tick > 0 && (
          <div className="text-[#475569] text-xs font-mono">
            Tick <span className="text-[#94a3b8]">#{tick}</span>
          </div>
        )}

        {timestamp && (
          <div className="text-[#475569] text-xs font-mono hidden md:block">
            {new Date(timestamp).toLocaleTimeString()}
          </div>
        )}
      </div>

      {/* Right — controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={isPaused ? onResume : onPause}
          className={`
            px-4 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-colors
            ${isPaused
              ? 'bg-accent-green/20 text-accent-green hover:bg-accent-green/30 border border-accent-green/40'
              : 'bg-accent-yellow/20 text-accent-yellow hover:bg-accent-yellow/30 border border-accent-yellow/40'
            }
          `}
        >
          {isPaused ? '▶  Resume' : '⏸  Pause'}
        </button>
      </div>
    </header>
  )
}
