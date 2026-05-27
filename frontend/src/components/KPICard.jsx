import { useEffect, useRef } from 'react'

function formatValue(value, type) {
  if (value === null || value === undefined) return '—'

  switch (type) {
    case 'revenue': {
      if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`
      if (value >= 1_000_000)     return `$${(value / 1_000_000).toFixed(2)}M`
      if (value >= 1_000)         return `$${(value / 1_000).toFixed(1)}K`
      return `$${value.toFixed(0)}`
    }
    case 'currency':
      return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    case 'percent':
      return `${value.toFixed(1)}%`
    case 'count':
      return value.toLocaleString('en-US')
    default:
      return String(value)
  }
}

export default function KPICard({ label, value, delta, type, icon, accentColor = '#3b82f6', subtitle }) {
  const valRef    = useRef(null)
  const prevValue = useRef(value)

  useEffect(() => {
    if (prevValue.current !== value && valRef.current) {
      valRef.current.classList.remove('value-updated')
      void valRef.current.offsetWidth // reflow
      valRef.current.classList.add('value-updated')
    }
    prevValue.current = value
  }, [value])

  const deltaPositive = delta > 0
  const deltaNeutral  = delta === 0 || delta === null || delta === undefined
  const deltaColor    = deltaNeutral
    ? 'text-[#475569]'
    : deltaPositive ? 'text-accent-green' : 'text-accent-red'
  const deltaArrow    = deltaNeutral ? '' : deltaPositive ? '▲' : '▼'

  return (
    <div
      className="rounded-xl border border-[#1a2840] bg-[#0d1526] p-5 flex flex-col gap-3 relative overflow-hidden"
      style={{ '--accent': accentColor }}
    >
      {/* Accent glow top bar */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px] rounded-t-xl"
        style={{ background: accentColor, opacity: 0.7 }}
      />

      {/* Label row */}
      <div className="flex items-center justify-between">
        <span className="text-[#64748b] text-xs font-medium uppercase tracking-widest">
          {label}
        </span>
        <span className="text-lg" title={label}>{icon}</span>
      </div>

      {/* Value */}
      <div
        ref={valRef}
        className="text-white text-3xl font-bold font-mono leading-none"
      >
        {formatValue(value, type)}
      </div>

      {/* Delta + subtitle */}
      <div className="flex items-center justify-between mt-auto">
        {!deltaNeutral ? (
          <span className={`text-xs font-semibold ${deltaColor}`}>
            {deltaArrow} {Math.abs(delta).toFixed(1)}% vs prev
          </span>
        ) : (
          <span className="text-xs text-[#475569]">—</span>
        )}
        {subtitle && (
          <span className="text-[#475569] text-xs">{subtitle}</span>
        )}
      </div>
    </div>
  )
}
