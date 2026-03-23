import React from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1a1a2e] border border-white/10 rounded-xl p-3 text-sm">
        <p className="text-white/50 text-xs mb-1">{label}</p>
        <p className="text-white font-semibold">{payload[0].value} kg</p>
        {payload[1] && <p className="text-indigo-400 text-xs">BMI: {payload[1].value}</p>}
      </div>
    )
  }
  return null
}

export default function ProgressChart({ weightHistory = [] }) {
  const data = weightHistory.map((entry) => ({
    date: new Date(entry.recorded_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    weight: entry.weight_kg,
    bmi: entry.bmi,
  }))

  if (data.length < 2) {
    return (
      <div className="card flex flex-col items-center justify-center py-10">
        <p className="text-white/30 text-sm">Track at least 2 weigh-ins to see your chart</p>
      </div>
    )
  }

  return (
    <div className="card">
      <p className="text-white/50 text-sm font-medium mb-4">Weight Progress</p>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="weight"
            stroke="#6366f1"
            strokeWidth={2.5}
            dot={{ fill: '#6366f1', r: 4, strokeWidth: 0 }}
            activeDot={{ r: 6, fill: '#818cf8' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
