import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Download, Eye, Printer, QrCode, Users } from 'lucide-react'
import { EVENTS } from '../../data/events'
import { BRANDS, brandBySlug } from '../../data/brands'
import { BUDGETS, COST_LABELS, SPONSORS, BAR_PER_HEAD, type CostKey } from '../../data/finance'
import { ModuleHead, Panel } from '../../components/layout/Backstage'
import { Badge, Btn, Modal, Tabs } from '../../components/ui'
import { AXIS, ChartTip, GRID } from './charts'
import { useCurrentEvent } from './Ventas'
import { profitByBrand, byArea, ageBuckets, salesCurve } from '../../lib/metrics'
import { asset } from '../../lib/assets'
import { money, moneyShort, num, pct } from '../../lib/format'
import { revenueOf, soldOf, useEventTiers } from '../../store/demo'
import { toast } from '../../store/toast'

function BudgetVsReal() {
  const ev = useCurrentEvent()
  const tiers = useEventTiers(ev.id)
  const b = BUDGETS.find((x) => x.eventId === ev.id)!
  const brand = brandBySlug(ev.brand)
  const tickets = revenueOf(tiers)
  const ticketsBudget = ev.capacity * 0.9 * 50_000
  const projectedBar = soldOf(tiers) * BAR_PER_HEAD
  const costKeys = Object.keys(b.costs) as CostKey[]
  const costBudget = costKeys.reduce((a, k) => a + b.costs[k].budget, 0)
  const costReal = costKeys.reduce((a, k) => a + b.costs[k].real, 0)
  const incomeBudget = ticketsBudget + b.bar.budget + b.sponsors.budget
  const incomeNow = tickets + projectedBar + b.sponsors.real
  // proyección: ventas finales según el pronóstico de la curva
  const curve = salesCurve(ev, tiers)
  const finalSold = curve.points.find((p) => p.d === 0)?.forecast ?? soldOf(tiers)
  const avg = tickets / Math.max(1, soldOf(tiers))
  const incomeProjected = finalSold * avg + finalSold * BAR_PER_HEAD + b.sponsors.budget
  const result = incomeProjected - costBudget
  const toDate = incomeNow - costReal
  const maxV = Math.max(...costKeys.map((k) => b.costs[k].budget))
  const Row = ({ label, budget, real, kind }: { label: string; budget: number; real: number; kind: 'cost' | 'income' }) => {
    const over = kind === 'cost' ? real > budget : real < budget * 0.5
    return (
      <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-b border-line py-2.5 text-sm">
        <span className="font-bold">{label}</span>
        <span className="mono text-right text-xs tabular-nums"><span className={over && kind === 'cost' ? 'text-bad' : ''}>{moneyShort(real)}</span> <span className="text-muted">/ {moneyShort(budget)}</span></span>
        <div className="relative col-span-2 h-2 bg-white/6">
          <div className="absolute inset-y-0 left-0 border-r-2 border-white/40" style={{ width: `${(budget / (kind === 'cost' ? maxV : Math.max(budget, real))) * 100}%` }} />
          <motion.div className="absolute inset-y-0 left-0 rounded-r-[4px]" style={{ background: kind === 'cost' ? (over ? 'var(--color-bad)' : brand.c) : 'var(--color-ok)' }} initial={{ width: 0 }} animate={{ width: `${(Math.min(real, kind === 'cost' ? maxV * 1.2 : Math.max(budget, real)) / (kind === 'cost' ? maxV : Math.max(budget, real))) * 100}%` }} transition={{ duration: 0.9 }} />
        </div>
      </div>
    )
  }
  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_1fr_320px]">
      <div>
        <div className="mb-1 flex items-baseline justify-between"><span className="eyebrow text-paper!">Costos</span><span className="mono text-xs text-muted">gastado {moneyShort(costReal)} de {moneyShort(costBudget)}</span></div>
        {costKeys.map((k) => <Row key={k} label={COST_LABELS[k]} budget={b.costs[k].budget} real={b.costs[k].real} kind="cost" />)}
      </div>
      <div>
        <div className="mb-1 flex items-baseline justify-between"><span className="eyebrow text-paper!">Ingresos</span><span className="mono text-xs text-muted">al día {moneyShort(incomeNow)} de {moneyShort(incomeBudget)}</span></div>
        <Row label="Entradas (en vivo)" budget={ticketsBudget} real={tickets} kind="income" />
        <Row label="Barra (proyectada por vendidas)" budget={b.bar.budget} real={projectedBar} kind="income" />
        <Row label="Sponsors" budget={b.sponsors.budget} real={b.sponsors.real} kind="income" />
        <p className="mono mt-3 text-[10.5px] text-muted">Línea blanca = presupuesto · barra = real. Barra proyectada a {money(BAR_PER_HEAD)} por persona.</p>
      </div>
      <div className={`flex flex-col justify-center border p-6 text-center ${result >= 0 ? 'border-ok/50 bg-ok/5' : 'border-bad/50 bg-bad/5'}`}>
        <span className="eyebrow">Resultado proyectado</span>
        <motion.div key={Math.round(result / 1e5)} initial={{ scale: 0.95, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} className={`mt-2 text-[clamp(36px,4vw,52px)] leading-none font-black tabular-nums ${result >= 0 ? 'text-ok' : 'text-bad'}`}>{moneyShort(result)}</motion.div>
        <span className="mono mt-2 text-[11px] text-muted">margen {pct(result / Math.max(1, incomeProjected))} · con {num(finalSold)} entradas al cierre (pronóstico)</span>
        <div className="mt-3 text-sm"><span className="text-muted">Caja al día:</span> <b className={toDate >= 0 ? 'text-ok' : 'text-bad'}>{moneyShort(toDate)}</b></div>
        <div className="mt-4 border-t border-line pt-3 text-sm"><span className="text-muted">Punto de equilibrio:</span> <b>{num(Math.ceil((costBudget - b.sponsors.real) / (50_000 + BAR_PER_HEAD)))} entradas</b></div>
      </div>
    </div>
  )
}

function ByBrand() {
  const rows = profitByBrand().map((r) => ({ ...r, name: brandBySlug(r.brand).short, c: brandBySlug(r.brand).c })).sort((a, b) => b.result - a.result)
  return (
    <div>
      <div className="h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 24, right: 8, left: 0, bottom: 0 }} barCategoryGap="28%">
            <CartesianGrid {...GRID} />
            <XAxis dataKey="name" {...AXIS} />
            <YAxis {...AXIS} width={70} tickFormatter={(v) => moneyShort(v)} />
            <Tooltip cursor={{ fill: 'rgba(255,255,255,.04)' }} content={<ChartTip fmt={(v) => moneyShort(v)} />} />
            <Bar dataKey="result" name="Resultado acumulado" radius={[4, 4, 0, 0]}>
              {rows.map((r) => <Cell key={r.brand} fill={r.c} />)}
              <LabelList dataKey="result" position="top" formatter={(v: unknown) => moneyShort(Number(v))} style={{ fill: '#F7FBFF', fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead><tr className="mono text-left text-[10px] tracking-[.12em] text-muted uppercase"><th className="py-2 font-normal">Marca</th><th className="font-normal">Ediciones</th><th className="font-normal">Ingresos</th><th className="font-normal">Costos</th><th className="font-normal">Margen</th><th className="font-normal">Por edición</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.map((r) => <tr key={r.brand}><td className="py-2 font-bold"><span className="mr-2 inline-block size-2.5" style={{ background: r.c }} />{r.name}</td><td className="mono">{r.n}</td><td className="mono">{moneyShort(r.income)}</td><td className="mono">{moneyShort(r.costs)}</td><td className="mono">{pct(r.margin)}</td><td className="mono font-bold">{moneyShort(r.perEdition)}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="mono mt-2 text-[10.5px] text-muted">Ediciones 2023–2026 · datos de ejemplo. Cada barra lleva su etiqueta: el color de la marca no es la única señal.</p>
    </div>
  )
}

function Sponsors() {
  const [open, setOpen] = useState<string | null>(null)
  const sp = SPONSORS.find((s) => s.id === open)
  const exportCsv = (id: string) => {
    const s = SPONSORS.find((x) => x.id === id)!
    const areas = byArea().slice(0, 8)
    const ages = ageBuckets()
    const rows = [
      ['Reporte de sponsor', s.name], ['Inversión', String(s.amount)], ['Activación', s.activation],
      ['Alcance', String(s.reach)], ['Impresiones', String(s.impressions)], ['Escaneos QR', String(s.scans)],
      ['Fechas', s.events.map((e) => EVENTS.find((x) => x.id === e)?.name).join(' / ')],
      [], ['Barrio', 'Entradas'], ...areas.map((a) => [a.name, String(a.value)]),
      [], ['Edad', 'Personas'], ...ages.map((a) => [a.k, String(a.v)]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url; a.download = `reporte-${s.id}-rpc.csv`; a.click()
    URL.revokeObjectURL(url)
    toast('Reporte exportado (CSV)', 'ok')
  }
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {SPONSORS.map((s) => (
        <div key={s.id} className="flex flex-col border border-line">
          <div className="grid h-32 grid-cols-2 gap-px bg-line">{s.photos.slice(0, 2).map((p) => <div key={p} className="bg-cover bg-center" style={{ backgroundImage: `url("${asset(p)}")` }} />)}{s.photos.length < 2 && <div className="bg-ink-2" />}</div>
          <div className="flex flex-1 flex-col p-4">
            <div className="flex items-start justify-between gap-2"><div><div className="font-black uppercase">{s.name}</div><div className="mono text-[10.5px] text-muted">{s.category} · {s.events.length} fechas</div></div><span className="text-lg font-black">{moneyShort(s.amount)}</span></div>
            <p className="mt-2 text-sm text-muted">{s.activation}</p>
            <div className="mt-3 grid grid-cols-3 gap-px bg-line text-center">
              <div className="bg-ink p-2"><Eye size={13} className="mx-auto text-acc" /><b className="block text-sm">{num(s.reach / 1000)} k</b><span className="mono text-[9px] text-muted">alcance</span></div>
              <div className="bg-ink p-2"><Users size={13} className="mx-auto text-acc" /><b className="block text-sm">{num(s.impressions / 1000)} k</b><span className="mono text-[9px] text-muted">impresiones</span></div>
              <div className="bg-ink p-2"><QrCode size={13} className="mx-auto text-acc" /><b className="block text-sm">{num(s.scans)}</b><span className="mono text-[9px] text-muted">escaneos</span></div>
            </div>
            <div className="mt-auto flex gap-2 pt-4"><Btn size="sm" variant="ghost" onClick={() => setOpen(s.id)}>Ver reporte</Btn><Btn size="sm" icon={<Download size={12} />} onClick={() => exportCsv(s.id)}>Exportar</Btn></div>
          </div>
        </div>
      ))}
      <Modal open={!!sp} onClose={() => setOpen(null)} title={sp ? `Reporte · ${sp.name}` : ''} wide>
        {sp && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[['Inversión', moneyShort(sp.amount)], ['Alcance', num(sp.reach)], ['Impresiones', num(sp.impressions)], ['Costo por mil', money((sp.amount / sp.impressions) * 1000)]].map(([k, v]) => <div key={k} className="border border-line p-3"><div className="eyebrow">{k}</div><div className="text-xl font-black">{v}</div></div>)}</div>
            <div className="grid gap-5 md:grid-cols-2">
              <div><div className="eyebrow mb-2">Público · barrios</div>{byArea().slice(0, 6).map((a) => <div key={a.name} className="flex justify-between border-b border-line py-1 text-sm"><span>{a.name}</span><span className="mono">{num(a.value)}</span></div>)}</div>
              <div><div className="eyebrow mb-2">Público · edades</div>{ageBuckets().map((a) => <div key={a.k} className="flex justify-between border-b border-line py-1 text-sm"><span>{a.k}</span><span className="mono">{num(a.v)}</span></div>)}</div>
            </div>
            <div><div className="eyebrow mb-2">Fotos de la activación</div><div className="grid grid-cols-3 gap-2">{sp.photos.map((p) => <img key={p} src={asset(p)} alt="" className="aspect-video w-full object-cover" />)}</div></div>
            <div className="flex gap-2"><Btn icon={<Download size={13} />} onClick={() => exportCsv(sp.id)}>Exportar CSV</Btn><Btn variant="ghost" icon={<Printer size={13} />} onClick={() => window.print()}>Imprimir / PDF</Btn></div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default function Finanzas() {
  const ev = useCurrentEvent()
  const [tab, setTab] = useState<'presupuesto' | 'marcas' | 'sponsors'>('presupuesto')
  return (
    <div className="space-y-5">
      <ModuleHead title="Finanzas" sub="Presupuesto vs. real, rentabilidad y sponsors" right={<Badge tone="demo">Datos de ejemplo</Badge>} />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'presupuesto', label: 'Presupuesto vs. real' }, { id: 'marcas', label: 'Rentabilidad por marca' }, { id: 'sponsors', label: 'Sponsors' }]} />
      {tab === 'presupuesto' && <Panel title={`${ev.name} · presupuesto vs. real`}><BudgetVsReal /></Panel>}
      {tab === 'marcas' && <Panel title="Rentabilidad por marca · 2023–2026"><ByBrand /></Panel>}
      {tab === 'sponsors' && <Panel title="Panel de sponsors"><Sponsors /></Panel>}
      <p className="mono text-[10.5px] text-muted">TODO PRODUCCIÓN: conciliación con los pagos acreditados y la caja de barra. {BRANDS.length} marcas configuradas.</p>
    </div>
  )
}
