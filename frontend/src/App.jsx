import { useState, useEffect, useCallback, useRef } from 'react'
import { useSSE } from './hooks/useSSE'
import Header from './components/Header'
import KPICard from './components/KPICard'
import { AlertBanner } from './components/AlertBanner'
import RevenueChart from './components/RevenueChart'
import DualAxisChart from './components/DualAxisChart'
import RefundChart from './components/RefundChart'
import RegionalBreakdown from './components/RegionalBreakdown'
import ProductLeaderboard from './components/ProductLeaderboard'

// ── Alert rule engine ────────────────────────────────────────────────────────

const DEFAULT_THRESHOLDS = {
  refund_danger:   15,      // large sell events per tick
  revenue_warning: 500000,  // USD
  conv_success:    58,      // %
  orders_info:     1000,    // buy trades per tick
}

function evaluateAlerts(kpis, thresholds) {
  if (!kpis) return []
  const now = new Date().toLocaleTimeString()
  const alerts = []

  if (kpis.refunds > thresholds.refund_danger) {
    alerts.push({
      ruleId:      'refund_danger',
      severity:    'danger',
      message:     'Sell Pressure Spike',
      description: `${kpis.refunds} large sell events this tick — institutional selling detected. Monitor for continued pressure.`,
      timestamp:   now,
    })
  }
  if (kpis.revenue < thresholds.revenue_warning) {
    alerts.push({
      ruleId:      'revenue_warning',
      severity:    'warning',
      message:     'Low Market Activity',
      description: `Revenue $${(kpis.revenue / 1000).toFixed(0)}K — below baseline threshold of $${(thresholds.revenue_warning / 1000).toFixed(0)}K. Could indicate market halt or connectivity issue.`,
      timestamp:   now,
    })
  }
  if (kpis.conversion_rate > thresholds.conv_success) {
    alerts.push({
      ruleId:      'conv_success',
      severity:    'success',
      message:     'Strong Buy Pressure',
      description: `Buy ratio ${kpis.conversion_rate}% — above ${thresholds.conv_success}% threshold. Bullish momentum signal worth logging.`,
      timestamp:   now,
    })
  }
  if (kpis.orders > thresholds.orders_info) {
    alerts.push({
      ruleId:      'orders_info',
      severity:    'info',
      message:     'High Trade Volume',
      description: `${kpis.orders.toLocaleString()} buy orders this tick — above ${thresholds.orders_info.toLocaleString()} threshold. Verify liquidity and fulfilment capacity.`,
      timestamp:   now,
    })
  }

  return alerts
}

// ── Threshold config panel ────────────────────────────────────────────────────

function ThresholdPanel({ thresholds, onChange }) {
  const fields = [
    { key: 'refund_danger',   label: 'Refunds DANGER threshold',  unit: 'events',  type: 'number' },
    { key: 'revenue_warning', label: 'Revenue WARNING threshold',  unit: '$',       type: 'number' },
    { key: 'conv_success',    label: 'Conv. Rate SUCCESS threshold',unit: '%',      type: 'number' },
    { key: 'orders_info',     label: 'Orders INFO threshold',      unit: 'trades',  type: 'number' },
  ]

  return (
    <div className="rounded-xl border border-[#1a2840] bg-[#0d1526] p-5">
      <h3 className="text-white font-semibold text-sm mb-4">Configure Alert Thresholds</h3>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {fields.map(f => (
          <div key={f.key} className="flex flex-col gap-1.5">
            <label className="text-[#64748b] text-xs">{f.label}</label>
            <div className="flex items-center gap-1">
              {f.unit === '$' && <span className="text-[#475569] text-xs">$</span>}
              <input
                type="number"
                value={thresholds[f.key]}
                onChange={e => onChange(f.key, Number(e.target.value))}
                className="flex-1 bg-[#060d1f] border border-[#1a2840] rounded-md px-2 py-1.5 text-white text-xs font-mono focus:outline-none focus:border-accent-blue/60 w-full"
                min={0}
              />
              {f.unit !== '$' && <span className="text-[#475569] text-xs">{f.unit}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Rolling totals bar ─────────────────────────────────────────────────────────

function RollingTotals({ rolling, tick }) {
  function fmt(v) {
    if (!v) return '$0'
    if (v >= 1_000_000_000) return `$${(v / 1_000_000_000).toFixed(3)}B`
    if (v >= 1_000_000)     return `$${(v / 1_000_000).toFixed(2)}M`
    if (v >= 1_000)         return `$${(v / 1_000).toFixed(0)}K`
    return `$${v.toFixed(0)}`
  }

  return (
    <div className="flex items-center gap-6 px-5 py-3 rounded-xl border border-[#1a2840] bg-[#0d1526] text-xs">
      <span className="text-[#475569] uppercase tracking-widest font-medium">Rolling Session</span>
      <div className="flex items-center gap-1.5">
        <span className="text-[#475569]">Total Revenue</span>
        <span className="text-accent-blue font-mono font-bold">{fmt(rolling?.total_revenue)}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-[#475569]">Total Buys</span>
        <span className="text-accent-purple font-mono font-bold">
          {(rolling?.total_orders || 0).toLocaleString()}
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="text-[#475569]">Ticks</span>
        <span className="text-[#94a3b8] font-mono">{tick || 0}</span>
      </div>
    </div>
  )
}

// ── Connecting splash ─────────────────────────────────────────────────────────

function ConnectingSplash() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 gap-4 py-24">
      <div className="w-12 h-12 rounded-full border-2 border-accent-blue border-t-transparent animate-spin" />
      <p className="text-[#94a3b8] text-sm">Connecting to Binance live stream…</p>
      <p className="text-[#475569] text-xs">Make sure the backend is running on port 8000</p>
    </div>
  )
}

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  const { data, status, isPaused, pause, resume } = useSSE('/stream')

  const [thresholds, setThresholds]       = useState(DEFAULT_THRESHOLDS)
  const [activeAlerts, setActiveAlerts]   = useState({})   // ruleId → alert obj
  const [showThresholds, setShowThresholds] = useState(false)

  // Evaluate alerts whenever data changes
  useEffect(() => {
    if (!data?.kpis) return

    const fired = evaluateAlerts(data.kpis, thresholds)

    setActiveAlerts(prev => {
      const next = { ...prev }
      // Add newly fired alerts (don't overwrite existing dismissed/shown ones
      // unless they've been re-triggered after dismissal — we track by presence in map)
      fired.forEach(a => {
        if (!next[a.ruleId]) {
          next[a.ruleId] = a
        }
      })
      return next
    })
  }, [data, thresholds])

  const dismissAlert = useCallback(ruleId => {
    setActiveAlerts(prev => {
      const next = { ...prev }
      delete next[ruleId]
      return next
    })
  }, [])

  const handleThresholdChange = useCallback((key, value) => {
    setThresholds(prev => ({ ...prev, [key]: value }))
    // Allow the dismissed alert to re-fire with new threshold
    setActiveAlerts(prev => {
      const next = { ...prev }
      // Clear related alert so it can re-evaluate
      const ruleMap = {
        refund_danger:   'refund_danger',
        revenue_warning: 'revenue_warning',
        conv_success:    'conv_success',
        orders_info:     'orders_info',
      }
      delete next[ruleMap[key]]
      return next
    })
  }, [])

  const alerts = Object.values(activeAlerts)
  const kpis   = data?.kpis    || {}
  const deltas = data?.deltas  || {}

  return (
    <div className="min-h-screen bg-[#060d1f] flex flex-col">
      <Header
        status={status}
        tick={data?.tick}
        isPaused={isPaused}
        onPause={pause}
        onResume={resume}
        timestamp={data?.timestamp}
      />

      <main className="flex-1 flex flex-col gap-5 p-5 max-w-[1600px] mx-auto w-full">

        {/* Alert banners */}
        {alerts.length > 0 && (
          <div className="flex flex-col gap-2">
            {alerts.map(a => (
              <AlertBanner key={a.ruleId} alert={a} onDismiss={dismissAlert} />
            ))}
          </div>
        )}

        {status === 'connecting' && !data ? (
          <ConnectingSplash />
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <KPICard
                label="Revenue"
                value={kpis.revenue}
                delta={deltas.revenue}
                type="revenue"
                icon="💰"
                accentColor="#3b82f6"
                subtitle="USD vol / tick"
              />
              <KPICard
                label="Orders"
                value={kpis.orders}
                delta={deltas.orders}
                type="count"
                icon="📦"
                accentColor="#8b5cf6"
                subtitle="buy trades"
              />
              <KPICard
                label="Avg Order Value"
                value={kpis.aov}
                delta={deltas.aov}
                type="currency"
                icon="📊"
                accentColor="#06b6d4"
                subtitle="USD / trade"
              />
              <KPICard
                label="Conversion Rate"
                value={kpis.conversion_rate}
                delta={deltas.conversion_rate}
                type="percent"
                icon="🎯"
                accentColor="#10b981"
                subtitle="buy / total %"
              />
              <KPICard
                label="Refunds"
                value={kpis.refunds}
                delta={deltas.refunds}
                type="count"
                icon="⚠️"
                accentColor="#ef4444"
                subtitle="large sells"
              />
            </div>

            {/* Rolling totals */}
            <RollingTotals rolling={data?.rolling} tick={data?.tick} />

            {/* Charts row 1 — Revenue full width */}
            <RevenueChart history={data?.history} />

            {/* Charts row 2 — Orders+Conv + Refunds */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2">
                <DualAxisChart history={data?.history} />
              </div>
              <RefundChart
                history={data?.history}
                dangerThreshold={thresholds.refund_danger}
              />
            </div>

            {/* Bottom row — Regional + Products */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <RegionalBreakdown regions={data?.regions} />
              <ProductLeaderboard products={data?.products} />
            </div>

            {/* Alert threshold config */}
            <div>
              <button
                onClick={() => setShowThresholds(v => !v)}
                className="mb-3 text-xs text-[#475569] hover:text-[#94a3b8] transition-colors flex items-center gap-1"
              >
                {showThresholds ? '▼' : '▶'} Configure Alert Thresholds
              </button>
              {showThresholds && (
                <ThresholdPanel
                  thresholds={thresholds}
                  onChange={handleThresholdChange}
                />
              )}
            </div>

            {/* Data source attribution */}
            <footer className="text-center text-[#334155] text-xs py-2">
              Live data: Binance WebSocket aggTrade streams · BTC ETH BNB SOL ADA XRP AVAX DOT DOGE MATIC · 3 s window
            </footer>
          </>
        )}
      </main>
    </div>
  )
}
