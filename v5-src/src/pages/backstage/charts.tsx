import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

/** Tooltip oscuro compartido por todos los gráficos (recharts). */
export function ChartTip({ active, payload, label, fmt, labelFmt }: { active?: boolean; payload?: { name: string; value: number; color: string; dataKey: string }[]; label?: string | number; fmt?: (v: number) => string; labelFmt?: (l: string | number) => ReactNode }) {
  if (!active || !payload?.length) return null
  return (
    <div className="border border-line-2 bg-ink-2/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      {label !== undefined && <div className="mono mb-1 text-[10px] tracking-[.12em] text-muted uppercase">{labelFmt ? labelFmt(label) : label}</div>}
      {payload.filter((p) => p.value !== undefined && p.value !== null).map((p) => (
        <div key={p.dataKey} className="flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: p.color }} /><span className="text-muted">{p.name}</span><b className="ml-auto pl-3 tabular-nums">{fmt ? fmt(p.value) : p.value}</b></div>
      ))}
    </div>
  )
}

export const AXIS = { stroke: 'rgba(160,196,235,.25)', tick: { fill: '#8EA3B8', fontSize: 10, fontFamily: 'IBM Plex Mono' }, tickLine: false } as const
export const GRID = { stroke: 'rgba(160,196,235,.07)', vertical: false } as const

/** Barra horizontal simple con etiqueta directa (sin color como única señal). */
export function HBar({ label, value, max, color, right, delay = 0 }: { label: ReactNode; value: number; max: number; color: string; right: ReactNode; delay?: number }) {
  return (
    <div className="group">
      <div className="mb-1 flex items-baseline justify-between gap-3 text-sm"><span className="truncate">{label}</span><span className="mono shrink-0 text-xs tabular-nums">{right}</span></div>
      <div className="h-2 overflow-hidden bg-white/6">
        <motion.div className="h-full rounded-r-[4px]" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${(value / (max || 1)) * 100}%` }} transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }} />
      </div>
    </div>
  )
}
