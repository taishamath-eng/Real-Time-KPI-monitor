function fmtRevenue(v) {
  if (!v) return '$0'
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`
  if (v >= 1_000)     return `$${(v / 1_000).toFixed(1)}K`
  return `$${v.toFixed(0)}`
}

const RANK_COLORS = ['#f59e0b', '#94a3b8', '#b45309', '#475569', '#475569']

export default function ProductLeaderboard({ products = [] }) {
  const maxRevenue = products[0]?.revenue || 1

  return (
    <div className="rounded-xl border border-[#1a2840] bg-[#0d1526] p-5 flex flex-col gap-4">
      <div>
        <h3 className="text-white font-semibold text-sm">Product Leaderboard</h3>
        <p className="text-[#475569] text-xs">Ranked by revenue — updates every tick</p>
      </div>

      <div className="flex flex-col gap-2">
        {products.map((p, i) => {
          const barPct = maxRevenue > 0 ? (p.revenue / maxRevenue) * 100 : 0
          const rankColor = RANK_COLORS[i] || '#475569'
          const trendColor = p.trend === 'up' ? '#10b981' : '#ef4444'
          const trendArrow = p.trend === 'up' ? '▲' : '▼'

          return (
            <div
              key={p.name}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-[#111e38] transition-colors border border-transparent hover:border-[#1a2840]"
            >
              {/* Rank badge */}
              <span
                className="w-6 h-6 flex-shrink-0 rounded text-center text-xs font-bold leading-6"
                style={{ background: rankColor + '22', color: rankColor }}
              >
                {i + 1}
              </span>

              {/* Name + bar */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[#94a3b8] text-xs font-semibold">{p.name}</span>
                  <div className="flex items-center gap-2 ml-2 flex-shrink-0">
                    <span style={{ color: trendColor }} className="text-xs font-bold">
                      {trendArrow}
                    </span>
                    <span className="text-white font-mono text-xs font-semibold">
                      {fmtRevenue(p.revenue)}
                    </span>
                  </div>
                </div>
                <div className="h-1.5 rounded-full bg-[#1a2840] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width:      `${barPct}%`,
                      background: i === 0 ? '#3b82f6' : '#1e3a5f',
                    }}
                  />
                </div>
              </div>

              {/* Units */}
              <div className="flex-shrink-0 text-right w-16">
                <div className="text-[#475569] text-xs">{p.units.toLocaleString()}</div>
                <div className="text-[#334155] text-[10px]">trades</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
