import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Area, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts'
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Check, Crown, Lightbulb, Lock, Megaphone, Pencil, Send, TrendingUp, Unlock } from 'lucide-react'
import { EVENTS } from '../../data/events'
import { brandBySlug } from '../../data/brands'
import { AREAS } from '../../data/audience'
import { adminByRole } from '../../data/admins'
import { ModuleHead, Panel } from '../../components/layout/Backstage'
import { Badge, Btn, Stat, Tabs } from '../../components/ui'
import { AXIS, ChartTip, GRID, HBar } from './charts'
import { abandonedCarts, ageBuckets, byArea, byChannel, funnel, kpis, rrppRanking, salesCurve, segments } from '../../lib/metrics'
import { dayMonth, longDate, money, moneyShort, num, pct } from '../../lib/format'
import { useDemo, useEventTiers } from '../../store/demo'
import { toast } from '../../store/toast'

export function useCurrentEvent() {
  const eventId = useDemo((s) => s.eventId)
  return EVENTS.find((e) => e.id === eventId) ?? EVENTS[0]
}

export function KpiRow() {
  const ev = useCurrentEvent()
  const tiers = useEventTiers(ev.id)
  const sales = useDemo((s) => s.sales)
  const k = kpis(ev, tiers, sales)
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5" data-tour="kpis">
      <Stat label="Entradas vendidas" value={<motion.span key={k.sold} initial={{ opacity: 0.4, y: -6 }} animate={{ opacity: 1, y: 0 }}>{num(k.sold)}</motion.span>} sub={`de ${num(k.capacity)} de aforo`} accent />
      <Stat label="Ingresos por entradas" value={moneyShort(k.revenue)} sub="sin cargo por servicio" />
      <Stat label="% de aforo" value={pct(k.pctCap)} sub={<span className="block h-1 bg-white/10"><span className="block h-1 bg-acc" style={{ width: pct(Math.min(1, k.pctCap)) }} /></span>} />
      <Stat label="Ticket promedio" value={money(k.avg)} sub="por entrada" />
      <div className="col-span-2 lg:col-span-1"><Stat label="Ritmo · últimas 24 h" value={<span className="flex items-center gap-2">+{num(k.last24)}<span className="pulse-dot" /></span>} sub="entradas vendidas" /></div>
    </div>
  )
}

export function CurvePanel({ compact = false }: { compact?: boolean }) {
  const ev = useCurrentEvent()
  const tiers = useEventTiers(ev.id)
  const b = brandBySlug(ev.brand)
  const c = useMemo(() => salesCurve(ev, tiers), [ev, tiers])
  const up = (c.vsPrev ?? 0) >= 0
  return (
    <div className="space-y-4">
      {c.vsPrev !== null && (
        <div className="grid gap-3 md:grid-cols-3">
          <div className={`flex items-start gap-3 border p-4 ${up ? 'border-ok/40 bg-ok/5' : 'border-warn/40 bg-warn/5'}`}>
            {up ? <ArrowUpRight className="shrink-0 text-ok" /> : <ArrowDownRight className="shrink-0 text-warn" />}
            <div><div className="text-lg leading-tight font-black">{b.short} va {Math.abs(Math.round(c.vsPrev * 100))}% {up ? 'arriba' : 'abajo'}</div><div className="text-sm text-muted">a {c.nowD} días del evento, vs. {c.prev?.sub} ({num(c.prevNow)} vendidas a esta altura)</div></div>
          </div>
          <div className="flex items-start gap-3 border border-line p-4">
            <TrendingUp className="shrink-0 text-acc" />
            <div><div className="text-lg leading-tight font-black">{c.soldOutDate ? `Sold out estimado: ${dayMonth(c.soldOutDate)}` : 'Sin sold out a la vista'}</div><div className="text-sm text-muted">{c.soldOutDate ? `${c.soldOutDay} días antes de la fecha, si sigue el ritmo de la edición anterior` : 'Al ritmo actual no se llena: hay margen para empujar'}</div></div>
          </div>
          <div className="flex items-start gap-3 border border-acc/50 bg-[rgba(var(--acc-rgb),.06)] p-4">
            <Lightbulb className="shrink-0 text-acc" />
            <div><div className="text-lg leading-tight font-black">{c.activeTier ? `Abrí la 2ª tanda en ${c.tierDays} días` : 'Todas las tandas en juego'}</div><div className="text-sm text-muted">{c.activeTier ? `Quedan ${c.activeTier.stock - c.activeTier.sold} de ${c.activeTier.name} · ritmo ${num(c.rate)}/día` : 'Revisá precios de la última tanda'}</div></div>
          </div>
        </div>
      )}
      <div className={compact ? 'h-[240px]' : 'h-[320px]'}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={c.points} margin={{ top: 10, right: 12, left: -6, bottom: 0 }}>
            <defs><linearGradient id="gAct" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={b.c} stopOpacity={0.35} /><stop offset="100%" stopColor={b.c} stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid {...GRID} />
            <XAxis dataKey="label" {...AXIS} interval="preserveStartEnd" minTickGap={28} />
            <YAxis {...AXIS} width={44} tickFormatter={(v) => num(v)} />
            <Tooltip content={<ChartTip fmt={(v) => num(v) + ' entradas'} labelFmt={(l) => (l === 'Día D' ? 'Día del evento' : `${String(l).replace('−', '')} días antes`)} />} />
            <ReferenceLine y={c.sellable} stroke="rgba(255,255,255,.25)" strokeDasharray="4 4" label={{ value: `Aforo vendible ${num(c.sellable)}`, fill: '#8EA3B8', fontSize: 10, position: 'insideTopLeft', fontFamily: 'IBM Plex Mono' }} />
            <ReferenceLine x={c.points.find((p) => p.d === c.nowD)?.label} stroke={b.c} strokeOpacity={0.5} label={{ value: 'Hoy', fill: b.c, fontSize: 10, position: 'insideTopRight' }} />
            <Line type="monotone" dataKey="prev" name={`Edición anterior · ${c.prev?.sub ?? ''}`} stroke="#8EA3B8" strokeWidth={2} dot={false} isAnimationActive />
            <Area type="monotone" dataKey="actual" name="Esta edición" stroke={b.c} strokeWidth={2} fill="url(#gAct)" dot={false} />
            <Line type="monotone" dataKey="forecast" name="Pronóstico" stroke={b.c} strokeWidth={2} strokeDasharray="5 5" dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="mono flex flex-wrap gap-4 text-[10.5px] text-muted">
        <span className="flex items-center gap-2"><span className="h-0.5 w-5" style={{ background: b.c }} /> Esta edición</span>
        <span className="flex items-center gap-2"><span className="h-0.5 w-5 border-t-2 border-dashed" style={{ borderColor: b.c }} /> Pronóstico</span>
        <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-muted" /> Edición anterior</span>
      </div>
    </div>
  )
}

function Funnel() {
  const ev = useCurrentEvent()
  const tiers = useEventTiers(ev.id)
  const f = funnel(ev, tiers)
  const max = f.steps[0].v
  return (
    <div className="space-y-3">
      {f.steps.map((s, i) => (
        <div key={s.k}>
          {i > 0 && <div className={`mono my-1 flex items-center gap-1 pl-2 text-[10.5px] ${i === f.worst ? 'text-warn' : 'text-muted'}`}>↓ {pct(s.v / f.steps[i - 1].v)} pasa {i === f.worst && <b className="ml-1 flex items-center gap-1"><AlertTriangle size={12} /> acá se cae más</b>}</div>}
          <HBar label={s.k} value={s.v} max={max} color={i === f.worst ? 'var(--color-warn)' : 'var(--acc)'} right={num(s.v)} delay={i * 0.1} />
        </div>
      ))}
      <p className="mt-3 text-sm text-muted">Idea: {f.worst === 2 ? 'la ficha no convence. Probá subir el preview de sets y la barra de tandas más arriba.' : f.worst === 3 ? 'el pago se cae: revisá cuotas y medios de pago.' : 'mucha visita que no entra a la ficha: mejorá el link de la bio.'}</p>
    </div>
  )
}

function Channels() {
  const ev = useCurrentEvent()
  const sales = useDemo((s) => s.sales)
  const rows = byChannel(ev.id, sales)
  const max = Math.max(...rows.map((r) => r.value))
  return (
    <div className="space-y-3">
      {[...rows].sort((a, b) => b.value - a.value).map((r, i) => <HBar key={r.id} label={<span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: r.color }} />{r.label}</span>} value={r.value} max={max} color={r.color} right={`${num(r.value)} · ${pct(r.share)}`} delay={i * 0.06} />)}
      <p className="mono pt-2 text-[10.5px] text-muted">Medido por UTM en cada link · flyer QR = códigos impresos en la vía pública</p>
    </div>
  )
}

export function RrppRanking({ limit }: { limit?: number }) {
  const ev = useCurrentEvent()
  const sales = useDemo((s) => s.sales)
  const [scope, setScope] = useState<'evento' | 'mes'>('evento')
  const rows = rrppRanking(sales, scope === 'evento' ? ev.id : undefined).slice(0, limit)
  return (
    <div>
      <div className="mb-3 flex gap-1">{(['evento', 'mes'] as const).map((s) => <button key={s} onClick={() => setScope(s)} className={`mono border px-3 py-1.5 text-[10px] tracking-[.12em] uppercase ${scope === s ? 'border-acc text-acc' : 'border-line text-muted'}`}>{s === 'evento' ? 'Esta fecha' : 'Del mes'}</button>)}</div>
      <ol className="space-y-1.5">
        <AnimatePresence>
          {rows.map((r, i) => (
            <motion.li layout key={r.code} className={`grid grid-cols-[28px_1fr_auto] items-center gap-3 border px-3 py-2.5 ${i === 0 ? 'border-acc bg-[rgba(var(--acc-rgb),.07)]' : 'border-line'}`}>
              <span className="mono text-sm font-bold text-muted">{i + 1}</span>
              <span className="min-w-0"><span className="flex items-center gap-2 truncate font-bold">{r.name}{i === 0 && <Badge><Crown size={10} /> {scope === 'mes' ? 'Del mes' : 'Top'}</Badge>}{r.live > 0 && <span className="mono text-[10px] text-ok">+{r.live} en vivo</span>}</span><span className="mono text-[10.5px] text-muted">{r.code} · comisión {pct(r.commission)}</span></span>
              <span className="text-right"><b className="block tabular-nums">{num(r.qty)}</b><span className="mono text-[10.5px] text-muted">{moneyShort(r.commissionArs)}</span></span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </div>
  )
}

/** Mapa estilizado de CABA + GBA con burbujas por barrio (lat/lon proyectadas). */
function AudienceMap() {
  const ev = useCurrentEvent()
  const [all, setAll] = useState(false)
  const data = byArea(all ? undefined : ev.id)
  const local = data.filter((a) => a.zone !== 'Interior')
  const interior = data.filter((a) => a.zone === 'Interior')
  const max = Math.max(...data.map((d) => d.value))
  const [hover, setHover] = useState<string | null>(null)
  // caja: lon −58.70 → −58.22, lat −34.40 → −34.80
  const X = (lon: number) => ((lon + 58.7) / 0.48) * 400
  const Y = (lat: number) => ((-34.4 - lat) / 0.4) * 330
  const caba: [number, number][] = [[-34.535, -58.46], [-34.546, -58.441], [-34.571, -58.4], [-34.583, -58.379], [-34.597, -58.362], [-34.616, -58.351], [-34.636, -58.353], [-34.652, -58.371], [-34.659, -58.399], [-34.665, -58.42], [-34.69, -58.463], [-34.705, -58.462], [-34.654, -58.529], [-34.627, -58.531], [-34.611, -58.531], [-34.585, -58.511], [-34.546, -58.497]]
  const total = data.reduce((a, b) => a + b.value, 0)
  const cabaShare = data.filter((d) => d.zone === 'CABA').reduce((a, b) => a + b.value, 0) / (total || 1)
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="mono text-[10.5px] text-muted">{pct(cabaShare)} CABA · {pct(1 - cabaShare - interior.reduce((a, b) => a + b.value, 0) / (total || 1))} GBA</span>
        <div className="flex gap-1">{[false, true].map((v) => <button key={String(v)} onClick={() => setAll(v)} className={`mono border px-3 py-1.5 text-[10px] tracking-[.12em] uppercase ${all === v ? 'border-acc text-acc' : 'border-line text-muted'}`}>{v ? 'Todo el público' : 'Esta fecha'}</button>)}</div>
      </div>
      <div className="relative">
        <svg viewBox="0 0 400 330" className="w-full" role="img" aria-label="Mapa de público por barrio">
          <path d={`M${X(-58.47)} 0 L400 0 L400 ${Y(-34.6)} L${X(-58.35)} ${Y(-34.62)} L${X(-58.4)} ${Y(-34.57)} L${X(-58.46)} ${Y(-34.53)} L${X(-58.53)} ${Y(-34.47)} L${X(-58.58)} ${Y(-34.42)} Z`} fill="rgba(22,139,255,.06)" />
          <text x="330" y="40" fill="rgba(22,139,255,.4)" fontSize="9" fontFamily="IBM Plex Mono">RÍO DE LA PLATA</text>
          <polygon points={caba.map(([la, lo]) => `${X(lo)},${Y(la)}`).join(' ')} fill="rgba(var(--acc-rgb),.05)" stroke="rgba(var(--acc-rgb),.35)" strokeWidth="1" />
          <text x={X(-58.5)} y={Y(-34.69)} fill="#8EA3B8" fontSize="9" fontFamily="IBM Plex Mono">CABA</text>
          {local.map((a, i) => {
            const r = 3 + Math.sqrt(a.value / max) * 18
            return (
              <g key={a.name} onMouseEnter={() => setHover(a.name)} onMouseLeave={() => setHover(null)} style={{ cursor: 'pointer' }}>
                <motion.circle cx={X(a.lon)} cy={Y(a.lat)} initial={{ r: 0 }} animate={{ r }} transition={{ delay: i * 0.02, type: 'spring' }} fill="rgba(var(--acc-rgb),.28)" stroke="var(--acc)" strokeWidth={hover === a.name ? 2 : 1} />
                {(r > 11 || hover === a.name) && <text x={X(a.lon)} y={Y(a.lat) - r - 3} textAnchor="middle" fill="#F7FBFF" fontSize="8.5" fontFamily="IBM Plex Mono">{a.name}</text>}
                <circle cx={X(a.lon)} cy={Y(a.lat)} r={Math.max(r, 10)} fill="transparent" />
              </g>
            )
          })}
        </svg>
        {hover && <div className="mono pointer-events-none absolute top-2 left-2 border border-line-2 bg-ink-2 px-2.5 py-1.5 text-[11px]">{hover}: <b>{num(data.find((d) => d.name === hover)?.value ?? 0)}</b> entradas</div>}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
        {data.slice(0, 6).map((a) => <div key={a.name} className="flex justify-between border-b border-line py-1"><span>{a.name}</span><span className="mono tabular-nums">{num(a.value)}</span></div>)}
      </div>
      {interior.length > 0 && <p className="mono mt-2 text-[10.5px] text-muted">Fuera del mapa: {interior.map((a) => `${a.name} ${a.value}`).join(' · ')}</p>}
      <p className="mono mt-1 text-[10px] text-muted">{AREAS.length} zonas · público simulado</p>
    </div>
  )
}

function Ages() {
  const ev = useCurrentEvent()
  const rows = ageBuckets(ev.id)
  const max = Math.max(...rows.map((r) => r.v))
  return <div className="space-y-2.5">{rows.map((r, i) => <HBar key={r.k} label={r.k} value={r.v} max={max} color="var(--acc)" right={num(r.v)} delay={i * 0.05} />)}</div>
}

function Carts() {
  const ev = useCurrentEvent()
  const { remindersSent, sendReminder, log, role } = useDemo()
  const carts = abandonedCarts(ev.id)
  return (
    <div>
      <div className="mb-3 flex items-center justify-between"><span className="mono text-[10.5px] text-muted">{carts.length} en las últimas 12 h · {money(carts.reduce((a, c) => a + c.qty * 45000, 0))} en juego</span>
        <Btn size="sm" variant="ghost" onClick={() => { carts.forEach((c) => sendReminder(c.id)); log(role ?? 'direccion', `Se mandaron ${carts.length} recordatorios de carrito abandonado (${ev.name})`); toast(`${carts.length} recordatorios enviados por WhatsApp y mail`, 'ok') }}>Mandar a todos</Btn></div>
      <ul className="divide-y divide-line border-y border-line">
        {carts.map((c) => {
          const sent = remindersSent.includes(c.id)
          return (
            <li key={c.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <span className="min-w-0"><b className="block truncate">{c.name}</b><span className="mono text-[10.5px] text-muted">{c.qty} × {c.tier} · se fue en "{c.step}" · hace {c.minutes < 60 ? `${c.minutes} min` : `${Math.round(c.minutes / 60)} h`}</span></span>
              <button disabled={sent} onClick={() => { sendReminder(c.id); toast(`Recordatorio enviado a ${c.name.split(' ')[0]}`, 'ok') }} className={`mono flex shrink-0 items-center gap-1.5 border px-2.5 py-1.5 text-[10px] tracking-[.1em] uppercase ${sent ? 'border-ok/40 text-ok' : 'border-line hover:border-acc hover:text-acc'}`}>{sent ? <><Check size={12} /> Enviado</> : <><Send size={12} /> Recordar</>}</button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Segments() {
  const nav = useNavigate()
  return (
    <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
      {segments().map((s) => (
        <div key={s.id} className="flex flex-col border border-line p-4">
          <div className="text-[28px] leading-none font-black tabular-nums">{num(s.size)}</div>
          <div className="mt-1 font-bold">{s.name}</div>
          <div className="mt-1 text-sm text-muted">{s.idea}</div>
          <button onClick={() => { toast(`ezpost arma la campaña para "${s.name}"`, 'ok'); nav(`/backstage/ezpost?segmento=${s.id}`) }} className="mono mt-4 flex items-center gap-1.5 self-start text-[10.5px] tracking-[.12em] text-acc uppercase hover:underline"><Megaphone size={13} /> Crear campaña con ezpost</button>
        </div>
      ))}
    </div>
  )
}

export function TierControl() {
  const ev = useCurrentEvent()
  const tiers = useEventTiers(ev.id)
  const { setTierStatus, setTierPrice, role, activity } = useDemo()
  const [edit, setEdit] = useState<string | null>(null)
  const [val, setVal] = useState('')
  const canEdit = role === 'direccion' || role === 'finanzas'
  const tierLog = activity.filter((a) => a.text.includes('precio') || a.text.includes('abrió') || a.text.includes('cerró')).slice(0, 4)
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead><tr className="mono text-left text-[10px] tracking-[.12em] text-muted uppercase"><th className="py-2 font-normal">Tanda</th><th className="font-normal">Precio</th><th className="font-normal">Vendidas</th><th className="font-normal">Estado</th><th /></tr></thead>
          <tbody className="divide-y divide-line">
            {tiers.map((t) => (
              <tr key={t.id}>
                <td className="py-2.5 font-bold">{t.name}</td>
                <td>
                  {edit === t.id ? (
                    <form onSubmit={(e) => { e.preventDefault(); const n = Number(val.replace(/\D/g, '')); if (n > 0) { setTierPrice(ev.id, t.id, n); toast('Precio actualizado en el sitio', 'ok') } setEdit(null) }} className="flex gap-1">
                      <input autoFocus value={val} onChange={(e) => setVal(e.target.value)} className="mono w-24 border border-acc bg-transparent px-2 py-1 outline-none" inputMode="numeric" />
                      <button className="text-ok" aria-label="Guardar"><Check size={15} /></button>
                    </form>
                  ) : (
                    <button disabled={!canEdit} onClick={() => { setEdit(t.id); setVal(String(t.price)) }} className="mono flex items-center gap-1.5 tabular-nums disabled:cursor-default">{money(t.price)}{canEdit && <Pencil size={11} className="text-muted" />}</button>
                  )}
                </td>
                <td className="mono tabular-nums">{num(t.sold)} / {num(t.stock)}</td>
                <td><Badge tone={t.status === 'active' ? 'ok' : t.status === 'soldout' ? 'bad' : 'muted'}>{({ active: 'Abierta', soldout: 'Agotada', next: 'Próxima', closed: 'Cerrada' } as const)[t.status]}</Badge></td>
                <td className="text-right">
                  {t.status !== 'soldout' && (
                    <button disabled={!canEdit} onClick={() => setTierStatus(ev.id, t.id, t.status === 'active' ? 'closed' : 'active')} className="mono inline-flex items-center gap-1.5 border border-line px-2.5 py-1.5 text-[10px] tracking-[.1em] uppercase hover:border-acc disabled:opacity-40">
                      {t.status === 'active' ? <><Lock size={11} /> Cerrar</> : <><Unlock size={11} /> Abrir</>}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!canEdit && <p className="mono mt-2 text-[10.5px] text-muted">Solo Dirección y Finanzas cambian precios y tandas.</p>}
      <div className="mt-4 border-t border-line pt-3">
        <div className="eyebrow mb-2">Registro de cambios</div>
        {tierLog.map((a) => <div key={a.id} className="mono py-0.5 text-[10.5px] text-muted"><span style={{ color: a.who !== 'sistema' && a.who !== 'tribu' ? adminByRole(a.who).color : undefined }}>●</span> {a.text}</div>)}
      </div>
    </div>
  )
}

export default function Ventas() {
  const ev = useCurrentEvent()
  const [tab, setTab] = useState<'ventas' | 'crecimiento' | 'tandas'>('ventas')
  return (
    <div className="space-y-5">
      <ModuleHead title="Ventas y crecimiento" sub={<span className="capitalize">{longDate(new Date(ev.date))} · {ev.venue}</span>} right={<Badge tone="demo">Datos de ejemplo</Badge>} />
      <KpiRow />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'ventas', label: 'Ventas' }, { id: 'crecimiento', label: 'Público y crecimiento' }, { id: 'tandas', label: 'Control de tandas' }]} />
      {tab === 'ventas' && (
        <div className="grid gap-5 xl:grid-cols-3">
          <Panel title="Curva de ventas vs. edición anterior" className="xl:col-span-3" tour="curve"><CurvePanel /></Panel>
          <Panel title="Embudo · últimos 30 días"><Funnel /></Panel>
          <Panel title="Origen de las ventas"><Channels /></Panel>
          <Panel title="Ranking de RRPP en vivo" right={<span className="pulse-dot" />}><RrppRanking /></Panel>
          <Panel title="Carritos abandonados" className="xl:col-span-3"><Carts /></Panel>
        </div>
      )}
      {tab === 'crecimiento' && (
        <div className="grid gap-5 xl:grid-cols-3">
          <Panel title="Mapa de público" className="xl:col-span-2"><AudienceMap /></Panel>
          <Panel title="Edades"><Ages /></Panel>
          <Panel title="Segmentos listos" className="xl:col-span-3"><Segments /></Panel>
        </div>
      )}
      {tab === 'tandas' && <Panel title="Control de tandas"><TierControl /></Panel>}
    </div>
  )
}
