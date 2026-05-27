function fmtRevenue(v) {
  if (!v) return '$0'
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1_000)     return `$${(v / 1_000).toFixed(0)}K`
  return `$${v.toFixed(0)}`
}

const REGION_COLORS = {
  Americas: '#3b82f6',
  Europe:   '#8b5cf6',
  Asia:     '#06b6d4',
  APAC:     '#10b981',
  MEA:      '#f59e0b',
  Other:    '#64748b',
}

export default function RegionalBreakdown({ regions = [] }) {
  const topRevenue = regions[0]?.revenue || 1

  return (
    <div className="rounded-xl border border-[#1a2840] bg-[#0d1526] p-5 flex flex-col gap-4">
      <div>
        <h3 className="text-white font-semibold text-sm">Regional Breakdown</h3>
        <p className="text-[#475569] text-xs">Revenue share by trading region (mapped by pair)</p>
      </div>

      {/* Horizontal bar charts */}
      <div className="flex flex-col gap-3">
        {regions.map(r => {
          const color = REGION_COLORS[r.name] || REGION_COLORS.Other
          return (
            <div key={r.name} className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                  <span className="text-[#94a3b8] font-medium">{r.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-white font-mono font-semibold">{fmtRevenue(r.revenue)}</span>
                  <span className="text-[#475569] w-10 text-right">{r.share}%</span>
                </div>
              </div>
              <div className="h-2 rounded-full bg-[#1a2840] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${r.share}%`, background: color, opacity: 0.8 }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Scorecard table */}
      {regions.length > 0 && (
        <div className="mt-2 border border-[#1a2840] rounded-lg overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#060d1f] text-[#475569] uppercase tracking-wider">
                <th className="text-left px-3 py-2 font-medium">Region</th>
                <th className="text-right px-3 py-2 font-medium">Revenue</th>
                <th className="text-right px-3 py-2 font-medium">Share</th>
                <th className="text-right px-3 py-2 font-medium">Rank</th>
              </tr>
            </thead>
            <tbody>
              {regions.map((r, i) => {
                const color = REGION_COLORS[r.name] || REGION_COLORS.Other
                return (
                  <tr
                    key={r.name}
                    className="border-t border-[#1a2840] hover:bg-[#111e38] transition-colors"
                  >
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
                        <span className="text-[#94a3b8]">{r.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-white font-semibold">
                      {fmtRevenue(r.revenue)}
                    </td>
                    <td className="px-3 py-2 text-right text-[#64748b]">{r.share}%</td>
                    <td className="px-3 py-2 text-right">
                      <span
                        className="inline-block w-5 h-5 rounded text-center leading-5 font-bold text-xs"
                        style={{ background: color + '22', color }}
                      >
                        {i + 1}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
