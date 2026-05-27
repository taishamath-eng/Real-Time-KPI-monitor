const SEVERITY_CONFIG = {
  danger:  { bg: 'bg-red-950/60',    border: 'border-accent-red/50',    icon: '🚨', label: 'DANGER',  labelColor: 'text-accent-red' },
  warning: { bg: 'bg-yellow-950/60', border: 'border-accent-yellow/50', icon: '⚠️', label: 'WARNING', labelColor: 'text-accent-yellow' },
  success: { bg: 'bg-green-950/60',  border: 'border-accent-green/50',  icon: '✅', label: 'SUCCESS', labelColor: 'text-accent-green' },
  info:    { bg: 'bg-blue-950/60',   border: 'border-accent-blue/50',   icon: 'ℹ️', label: 'INFO',    labelColor: 'text-accent-blue' },
}

export function AlertBanner({ alert, onDismiss }) {
  const cfg = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.info

  return (
    <div
      className={`alert-enter flex items-start gap-3 rounded-lg border px-4 py-3 ${cfg.bg} ${cfg.border}`}
    >
      <span className="text-base flex-shrink-0 mt-0.5">{cfg.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className={`text-xs font-bold tracking-widest ${cfg.labelColor}`}>
            {cfg.label}
          </span>
          <span className="text-white text-sm font-semibold">{alert.message}</span>
          <span className="text-[#475569] text-xs ml-auto flex-shrink-0">{alert.timestamp}</span>
        </div>
        <p className="text-[#94a3b8] text-xs">{alert.description}</p>
      </div>
      <button
        onClick={() => onDismiss(alert.ruleId)}
        className="flex-shrink-0 text-[#475569] hover:text-white transition-colors text-lg leading-none"
        title="Dismiss"
      >
        ×
      </button>
    </div>
  )
}

export function AlertsPanel({ alerts, onDismiss, thresholds, onThresholdChange }) {
  if (alerts.length === 0 && !thresholds) return null

  return (
    <div className="flex flex-col gap-2">
      {alerts.map(a => (
        <AlertBanner key={a.ruleId} alert={a} onDismiss={onDismiss} />
      ))}
    </div>
  )
}
