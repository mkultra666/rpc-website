import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { AlertTriangle, ArrowRight, CalendarClock, CheckCircle2, Megaphone, MessageCircle, Sparkles, Wallet } from 'lucide-react'
import { EVENTS } from '../../data/events'
import { brandBySlug } from '../../data/brands'
import { adminByRole, type Role } from '../../data/admins'
import { BUDGETS } from '../../data/finance'
import { Panel } from '../../components/layout/Backstage'
import { BrandScope } from '../../components/brand'
import { Badge, Bar } from '../../components/ui'
import { CurvePanel, KpiRow, RrppRanking } from './Ventas'
import { revenueOf, soldOf, useDemo } from '../../store/demo'
import { daysBetween, moneyShort, num, pct, shortDate, timeAgo } from '../../lib/format'
import { toast } from '../../store/toast'

const GREET: Record<Role, string> = {
  direccion: 'Todo el tablero, todas las fechas.',
  produccion: 'Lo que hay que resolver esta semana.',
  comunicacion: 'Lo que sale hoy y lo que espera tu aprobación.',
  finanzas: 'La plata de cada fecha, al día.',
}

function Pipeline() {
  const tiers = useDemo((s) => s.tiers)
  const { setEvent } = useDemo()
  return (
    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {EVENTS.map((e, i) => {
        const t = tiers[e.id]
        const sold = soldOf(t)
        const b = brandBySlug(e.brand)
        return (
          <BrandScope key={e.id} brand={e.brand}>
            <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} onClick={() => { setEvent(e.id); toast(`Evento activo: ${e.name}`) }} className="w-full border border-line p-4 text-left glow-hover">
              <div className="mb-2 flex items-center justify-between"><span className="mono text-[10px] tracking-[.14em] text-acc uppercase">{b.short} · {shortDate(new Date(e.date))}</span><span className="mono text-[10px] text-muted">faltan {daysBetween(new Date(), new Date(e.date))} d</span></div>
              <div className="text-lg leading-tight font-black uppercase">{e.name}</div>
              <div className="mt-3 mb-1.5 flex justify-between text-sm"><span className="tabular-nums">{num(sold)} / {num(e.capacity)}</span><span className="mono text-xs text-muted">{moneyShort(revenueOf(t))}</span></div>
              <Bar value={sold / e.capacity} />
            </motion.button>
          </BrandScope>
        )
      })}
    </div>
  )
}

function Alerts({ role }: { role: Role }) {
  const { tasks, pingTask, campaigns, pieces, tiers } = useDemo()
  const now = Date.now()
  const overdue = tasks.filter((t) => t.status !== 'hecho' && new Date(t.due).getTime() < now && EVENTS.some((e) => e.id === t.eventId))
  const mine = role === 'direccion' ? overdue : overdue.filter((t) => t.owner === role)
  const pendingPieces = campaigns.length * 6 - Object.values(pieces).filter((p) => p !== 'borrador').length
  const hot = EVENTS.flatMap((e) => tiers[e.id].filter((t) => t.status === 'active' && t.sold / t.stock >= 0.8).map((t) => ({ e, t })))
  return (
    <ul className="space-y-2">
      {mine.slice(0, 5).map((t) => (
        <li key={t.id} className="flex items-center justify-between gap-3 border border-bad/40 bg-bad/5 px-3 py-2.5 text-sm">
          <span className="flex min-w-0 items-center gap-2"><AlertTriangle size={15} className="shrink-0 text-bad" /><span className="truncate"><b>{t.title}</b> · {EVENTS.find((e) => e.id === t.eventId)?.name} · {adminByRole(t.owner).name.split(' ')[0]}</span></span>
          <button onClick={() => { pingTask(t.id); toast(`Aviso por WhatsApp a ${adminByRole(t.owner).name}`, 'ok') }} className="mono flex shrink-0 items-center gap-1 text-[10px] tracking-[.1em] text-acc uppercase"><MessageCircle size={12} /> Avisar</button>
        </li>
      ))}
      {(role === 'direccion' || role === 'comunicacion') && hot.slice(0, 2).map(({ e, t }) => (
        <li key={e.id + t.id} className="flex items-center justify-between gap-3 border border-warn/40 bg-warn/5 px-3 py-2.5 text-sm">
          <span className="flex items-center gap-2"><Sparkles size={15} className="text-warn" /><span><b>{e.name}</b>: {t.name} al {pct(t.sold / t.stock)}. ezpost sugiere "Últimas entradas".</span></span>
          <Link to="/backstage/ezpost" className="mono shrink-0 text-[10px] tracking-[.1em] text-acc uppercase">Ver</Link>
        </li>
      ))}
      {(role === 'comunicacion' || role === 'direccion') && pendingPieces > 0 && (
        <li className="flex items-center justify-between gap-3 border border-line px-3 py-2.5 text-sm"><span className="flex items-center gap-2"><Megaphone size={15} className="text-acc" />{pendingPieces} piezas de ezpost esperan aprobación</span><Link to="/backstage/ezpost" className="mono text-[10px] tracking-[.1em] text-acc uppercase">Aprobar</Link></li>
      )}
      {!mine.length && role === 'produccion' && <li className="flex items-center gap-2 border border-ok/40 bg-ok/5 px-3 py-2.5 text-sm"><CheckCircle2 size={15} className="text-ok" /> Nada atrasado. Bien ahí.</li>}
    </ul>
  )
}

function WeekTasks() {
  const { tasks, eventId } = useDemo()
  const now = Date.now()
  const week = tasks.filter((t) => t.eventId === eventId && t.status !== 'hecho' && new Date(t.due).getTime() - now < 14 * 86400000).slice(0, 6)
  return (
    <ul className="divide-y divide-line">
      {week.map((t) => {
        const late = new Date(t.due).getTime() < now
        return <li key={t.id} className="flex items-center justify-between gap-3 py-2 text-sm"><span><b>{t.title}</b><span className="mono block text-[10px] text-muted">{t.area} · {adminByRole(t.owner).name}</span></span><Badge tone={late ? 'bad' : 'warn'}>{late ? 'Atrasada' : `vence ${shortDate(new Date(t.due))}`}</Badge></li>
      })}
      {!week.length && <li className="py-3 text-sm text-muted">Nada en las próximas dos semanas para esta fecha.</li>}
    </ul>
  )
}

function Money() {
  const tiers = useDemo((s) => s.tiers)
  return (
    <ul className="divide-y divide-line">
      {BUDGETS.map((b) => {
        const ev = EVENTS.find((e) => e.id === b.eventId)!
        const cost = Object.values(b.costs).reduce((a, c) => a + c.budget, 0)
        const income = revenueOf(tiers[ev.id]) + b.bar.budget + b.sponsors.budget
        const res = income - cost
        return <li key={b.eventId} className="flex items-center justify-between gap-3 py-2.5 text-sm"><span><b>{ev.name}</b><span className="mono block text-[10px] text-muted">costos {moneyShort(cost)} · ingresos proyectados {moneyShort(income)}</span></span><span className={`font-black tabular-nums ${res >= 0 ? 'text-ok' : 'text-bad'}`}>{moneyShort(res)}</span></li>
      })}
    </ul>
  )
}

export function ActivityFeed({ limit = 12 }: { limit?: number }) {
  const activity = useDemo((s) => s.activity)
  return (
    <ul className="space-y-2.5">
      {activity.slice(0, limit).map((a) => {
        const c = a.who === 'sistema' ? '#8EA3B8' : a.who === 'tribu' ? '#9DFF00' : adminByRole(a.who).color
        return (
          <motion.li layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} key={a.id} className="flex gap-3 text-sm">
            <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: c }} />
            <span className="flex-1">{a.text}<span className="mono block text-[10px] text-muted">{timeAgo(a.ts)} · {a.who === 'sistema' ? 'Sistema' : a.who === 'tribu' ? 'Sitio público' : adminByRole(a.who).name}</span></span>
          </motion.li>
        )
      })}
    </ul>
  )
}

export default function Inicio() {
  const role = useDemo((s) => s.role)!
  const me = adminByRole(role)
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="mono text-[10.5px] tracking-[.16em] uppercase" style={{ color: me.color }}>{me.title}</span>
          <h1 className="text-[clamp(28px,4vw,48px)] leading-none font-black tracking-tight uppercase">Hola, {me.name.split(' ')[0]}</h1>
          <p className="mt-1 text-sm text-muted">{GREET[role]}</p>
        </div>
        <Badge tone="demo">Demo · datos de ejemplo</Badge>
      </div>

      {(role === 'direccion' || role === 'finanzas' || role === 'comunicacion') && <KpiRow />}

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Alertas y pendientes" className="xl:col-span-2" tour="alerts"><Alerts role={role} /></Panel>
        <Panel title="Actividad del equipo" right={<Link to="/backstage/actividad" className="mono text-[10px] text-acc uppercase">Ver todo</Link>} className="xl:row-span-2"><ActivityFeed limit={10} /></Panel>
        {role === 'direccion' && <Panel title="Las seis fechas" className="xl:col-span-2"><Pipeline /></Panel>}
        {role === 'produccion' && <Panel title="Próximas dos semanas · fecha activa" className="xl:col-span-2" right={<Link to="/backstage/produccion" className="mono flex items-center gap-1 text-[10px] text-acc uppercase">Producción <ArrowRight size={11} /></Link>}><WeekTasks /></Panel>}
        {role === 'finanzas' && <Panel title="Resultado proyectado por fecha" className="xl:col-span-2" right={<Wallet size={14} className="text-acc" />}><Money /></Panel>}
        {role === 'comunicacion' && <Panel title="Curva de la fecha activa" className="xl:col-span-2"><CurvePanel compact /></Panel>}
        {(role === 'direccion' || role === 'comunicacion') && <Panel title="RRPP" className="xl:col-span-2"><RrppRanking limit={4} /></Panel>}
        {role === 'produccion' && <Panel title="La noche" className="xl:col-span-2"><div className="flex flex-wrap gap-3"><Link to="/backstage/puerta" className="flex items-center gap-2 border border-line px-4 py-3 font-bold uppercase hover:border-acc"><CalendarClock size={16} /> Abrir puerta</Link><Link to="/backstage/pantalla" className="flex items-center gap-2 border border-line px-4 py-3 font-bold uppercase hover:border-acc">Pantalla del venue</Link></div></Panel>}
      </div>
    </div>
  )
}

export function Actividad() {
  const { activity } = useDemo()
  return (
    <div className="space-y-5">
      <div><h1 className="text-[clamp(26px,3.4vw,40px)] leading-none font-black tracking-tight uppercase">Registro de actividad</h1><p className="mt-1 text-sm text-muted">Quién hizo qué y cuándo. {activity.length} movimientos.</p></div>
      <Panel><ActivityFeed limit={80} /></Panel>
    </div>
  )
}
