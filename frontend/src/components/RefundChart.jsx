import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, ReferenceLine,
} from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const v = payload[0]?.value ?? 0
  return (
    <div className="bg-[#0d1526] border border-[#1a2840] rounded-lg p-3 text-xs shadow-xl">
      <p className="text-[#64748b] mb-1">{label}</p>
      <p className="font-semibold" style={{ color: v > 15 ? '#ef4444' : '#f59e0b' }}>
        {v} large sell events
      </p>
    </div>
  )
}

export default function RefundChart({ history, dangerThreshold = 15 }) {
  const data = (history || []).map(h => ({
    time:    h.time,
    refunds: h.refunds,
  }))

  return (
    <div className="rounded-xl border border-[#1a2840] bg-[#0d1526] p-5 flex flex-col gap-3">
      <div>
        <h3 className="text-white font-semibold text-sm">Sell Pressure (Refunds)</h3>
        <p className="text-[#475569] text-xs">Large sell events ≥ $10K per tick</p>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1a2840" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fill: '#475569', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fill: '#475569', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            width={28}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            y={dangerThreshold}
            stroke="#ef4444"
            strokeDasharray="4 4"
            strokeOpacity={0.6}
            label={{ value: 'DANGER', position: 'insideTopRight', fill: '#ef4444', fontSize: 9 }}
          />
          <Bar
            dataKey="refunds"
            radius={[3, 3, 0, 0]}
            isAnimationActive={false}
          >
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.refunds > dangerThreshold ? '#ef4444' : '#f59e0b'}
                fillOpacity={entry.refunds > dangerThreshold ? 0.9 : 0.65}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
