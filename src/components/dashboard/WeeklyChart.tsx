'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import type { WeeklyStats } from '@/types'
import { buildWeeklyChartData } from '@/lib/utils'

interface WeeklyChartProps { stats: WeeklyStats[] }

function Tip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number }>; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-stone-100 shadow-lg rounded-xl px-3 py-2 text-xs">
      <p className="font-bold text-stone-700">{label}</p>
      <p className="text-yellow-600 font-semibold">{payload[0]?.value} meals</p>
    </div>
  )
}

export function WeeklyChart({ stats }: WeeklyChartProps) {
  const data = buildWeeklyChartData(stats)
  const today = new Date().toLocaleDateString('en-US', { weekday: 'short' })
  return (
    <div className="w-full h-36">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barSize={18} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#a8a29e', fontWeight: 700, fontFamily: 'inherit' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: '#a8a29e', fontFamily: 'inherit' }} axisLine={false} tickLine={false} allowDecimals={false} domain={[0, 3]} />
          <Tooltip content={<Tip />} cursor={{ fill: 'transparent' }} />
          <Bar dataKey="meals" radius={[6, 6, 0, 0]}>
            {data.map(entry => (
              <Cell key={entry.day} fill={entry.day === today ? '#eab308' : '#fef9c3'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
