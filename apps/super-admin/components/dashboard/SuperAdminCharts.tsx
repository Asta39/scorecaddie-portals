'use client'

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

// ─── Platform Revenue Area Chart ─────────────────────────────────────
type RevenuePoint = { month: string; amount: number }

export function PlatformRevenueChart({ data }: { data: RevenuePoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="saRevenueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(156, 163, 175, 0.15)" />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 11, fill: '#9ca3af' }}
          axisLine={false} tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#9ca3af' }}
          axisLine={false} tickLine={false}
          tickFormatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)}
        />
        <Tooltip
          contentStyle={{
            background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 10,
            fontSize: 12, boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
            color: 'var(--card-foreground)'
          }}
          formatter={(value: any) => [`KES ${Number(value).toLocaleString()}`, 'Revenue']}
          labelStyle={{ fontWeight: 700, color: 'var(--foreground)' }}
        />
        <Area
          type="monotone" dataKey="amount"
          stroke="#10b981" strokeWidth={2.5}
          fill="url(#saRevenueGrad)"
          dot={{ r: 4, fill: '#fff', stroke: '#10b981', strokeWidth: 2 }}
          activeDot={{ r: 6, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
