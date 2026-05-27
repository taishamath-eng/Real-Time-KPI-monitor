import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0d1526] border border-[#1a2840] rounded-lg p-3 text-xs shadow-xl">
      <p className="text-[#64748b] mb-2">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name === 'Orders'
            ? `Orders: ${(p.value || 0).toLocaleString()}`
            : `Conv. Rate: ${(p.value || 0).toFixed(1)}%`}
        </p>
      ))}
    </div>
  )
}

export default function DualAxisChart({ history }) {
  const data = (history || []).map(h => ({
    time:            h.time,
    orders:          h.orders,
    conversion_rate: h.conversion_rate,
  }))

  return (
    <div className="rounded-xl border border-[#1a2840] bg-[#0d1526] p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-white font-semibold text-sm">Orders &amp; Conversion Rate</h3>
          <p className="text-[#475569] text-xs">Volume vs buy-side efficiency (dual axis)</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <ComposedChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1a2840" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fill: '#475569', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          {/* Left Y — Orders */}
          <YAxis
            yAxisId="left"
            tick={{ fill: '#475569', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            width={48}
            tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}K` : v}
          />
          {/* Right Y — Conversion Rate */}
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fill: '#475569', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            width={40}
            tickFormatter={v => `${v}%`}
            domain={[0, 100]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: '11px', color: '#64748b', paddingTop: '4px' }}
          />
          <Bar
            yAxisId="left"
            dataKey="orders"
            name="Orders"
            fill="#8b5cf6"
            fillOpacity={0.7}
            radius={[2, 2, 0, 0]}
            isAnimationActive={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="conversion_rate"
            name="Conv. Rate"
            stroke="#10b981"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: '#10b981', stroke: '#0d1526', strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
