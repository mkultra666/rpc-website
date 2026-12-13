import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, ArrowLeft, ArrowRight, Copy, FileText, Folder, Hotel, MessageCircle, Phone, Plane, Plus, Sparkles, ThumbsDown, ThumbsUp, Lightbulb, Download, ChevronLeft, ChevronRight } from 'lucide-react'
import { ARTISTS, EVENTS } from '../../data/events'
import { PAST_EVENTS, pastById } from '../../data/pastEvents'
import { BRANDS, brandBySlug, type BrandSlug } from '../../data/brands'
import { ADMINS, adminByRole, type Role } from '../../data/admins'
import { BOOKINGS, STAFF, VAULT, type Task, type TaskStatus } from '../../data/production'
import { ModuleHead, Panel } from '../../components/layout/Backstage'
import { Badge, Btn, Modal, Tabs } from '../../components/ui'
import { useCurrentEvent } from './Ventas'
import { asset } from '../../lib/assets'
import { DAY, monthName, shortDate, waLink, money } from '../../lib/format'
import { useDemo } from '../../store/demo'
import { toast } from '../../store/toast'

const COLS: { id: TaskStatus; label: string }[] = [{ id: 'pendiente', label: 'Pendiente' }, { id: 'en-curso', label: 'En curso' }, { id: 'hecho', label: 'Hecho' }]
const NEXT: Record<TaskStatus, TaskStatus | null> = { pendiente: 'en-curso', 'en-curso': 'hecho', hecho: null }
const PREV: Record<TaskStatus, TaskStatus | null> = { pendiente: null, 'en-curso': 'pendiente', hecho: 'en-curso' }

const isLate = (t: Task) => t.status !== 'hecho' && new Date(t.due).getTime() < Date.now()

function Avatar({ role, size = 22 }: { role: Role; size?: number }) {
  const a = adminByRole(role)
  return <span title={a.name} className="grid shrink-0 place-items-center rounded-full font-black text-ink" style={{ background: a.color, width: size, height: size, fontSize: size * 0.4 }}>{a.initials}</span>
}

function TaskCard({ t }: { t: Task }) {
  const { setTask, pingTask } = useDemo()
  const late = isLate(t)
  const owner = adminByRole(t.owner)
  return (
    <motion.div layout layoutId={t.id}>
    <div draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}
      className={`cursor-grab border bg-ink-2 p-3 active:cursor-grabbing ${late ? 'border-bad/60 shadow-[inset_3px_0_0_var(--color-bad)]' : 'border-line'}`}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm leading-snug font-bold">{t.title}</span>
        <Avatar role={t.owner} />
      </div>
      <div className="mono mt-2 flex flex-wrap items-center gap-x-2 text-[10px] text-muted">
        <span>{t.area}</span><span>·</span>
        <span className={late ? 'font-bold text-bad' : ''}>{late ? 'Atrasada · ' : 'Vence '}{shortDate(new Date(t.due))}</span>
        <span>· −{t.offset} d</span>
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex gap-1">
          {PREV[t.status] && <button onClick={() => setTask(t.id, PREV[t.status]!)} className="border border-line p-1 text-muted hover:text-paper" aria-label="Mover atrás"><ArrowLeft size={12} /></button>}
          {NEXT[t.status] && <button onClick={() => { setTask(t.id, NEXT[t.status]!); if (NEXT[t.status] === 'hecho') toast(`Hecho: ${t.title}`, 'ok') }} className="border border-line p-1 text-muted hover:text-paper" aria-label="Mover adelante"><ArrowRight size={12} /></button>}
        </div>
        {late && (
          <a href={waLink(`Hola ${owner.name.split(' ')[0]}, la tarea "${t.title}" está atrasada (vencía ${shortDate(new Date(t.due))}). ¿La vemos?`, owner.phone)} target="_blank" rel="noopener noreferrer" onClick={() => pingTask(t.id)}
            className="mono flex items-center gap-1 text-[10px] tracking-[.08em] text-bad uppercase hover:underline"><MessageCircle size={11} /> Avisar por WhatsApp</a>
        )}
      </div>
    </div>
    </motion.div>
  )
}

function Kanban({ tasks }: { tasks: Task[] }) {
  const setTask = useDemo((s) => s.setTask)
  const [over, setOver] = useState<TaskStatus | null>(null)
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {COLS.map((c) => {
        const list = tasks.filter((t) => t.status === c.id)
        return (
          <div key={c.id} onDragOver={(e) => { e.preventDefault(); setOver(c.id) }} onDragLeave={() => setOver(null)}
            onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData('text/plain'); if (id) setTask(id, c.id); setOver(null) }}
            className={`min-h-[200px] border p-2.5 transition ${over === c.id ? 'border-acc bg-[rgba(var(--acc-rgb),.05)]' : 'border-line bg-surface/40'}`}>
            <div className="mb-2.5 flex items-center justify-between px-1"><span className="eyebrow text-paper!">{c.label}</span><span className="mono text-xs text-muted">{list.length}</span></div>
            <div className="space-y-2"><AnimatePresence>{list.map((t) => <TaskCard key={t.id} t={t} />)}</AnimatePresence></div>
          </div>
        )
      })}
    </div>
  )
}

function Timeline({ tasks, date }: { tasks: Task[]; date: string }) {
  const end = new Date(date).getTime()
  const start = end - 62 * DAY
  const pos = (ts: number) => Math.max(0, Math.min(100, ((ts - start) / (end - start)) * 100))
  const today = pos(Date.now())
  return (
    <div className="overflow-x-auto">
      <div className="relative min-w-[720px]">
        <div className="mono mb-2 ml-[220px] flex justify-between text-[10px] text-muted">{[-60, -45, -30, -15, 0].map((d) => <span key={d}>{d === 0 ? 'Día D' : `${d} d`}</span>)}</div>
        <div className="relative">
          <div className="absolute top-0 bottom-0 z-10 w-px bg-acc" style={{ left: `calc(220px + (100% - 220px) * ${today / 100})` }}><span className="mono absolute -top-5 -translate-x-1/2 bg-acc px-1 text-[9px] text-ink">HOY</span></div>
          {tasks.map((t, i) => {
            const due = new Date(t.due).getTime()
            const s = pos(due - 6 * DAY)
            const e = pos(due)
            const late = isLate(t)
            const color = t.status === 'hecho' ? 'var(--color-ok)' : late ? 'var(--color-bad)' : t.status === 'en-curso' ? 'var(--acc)' : 'rgba(160,196,235,.35)'
            return (
              <div key={t.id} className="grid grid-cols-[220px_1fr] items-center border-b border-line py-1.5 text-sm">
                <span className="flex items-center gap-2 truncate pr-3"><Avatar role={t.owner} size={18} /><span className="truncate">{t.title}</span></span>
                <div className="relative h-5">
                  <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: i * 0.03 }} className="absolute top-1 h-3 origin-left rounded-r-[4px]" style={{ left: `${s}%`, width: `${Math.max(1.5, e - s)}%`, background: color }} />
                </div>
              </div>
            )
          })}
        </div>
        <div className="mono mt-3 flex flex-wrap gap-4 text-[10.5px] text-muted">
          {[['var(--color-ok)', 'Hecho'], ['var(--acc)', 'En curso'], ['var(--color-bad)', 'Atrasada'], ['rgba(160,196,235,.35)', 'Pendiente']].map(([c, l]) => <span key={l} className="flex items-center gap-1.5"><span className="h-2 w-4" style={{ background: c }} />{l}</span>)}
        </div>
      </div>
    </div>
  )
}

function CloneModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cloneEvent } = useDemo()
  const [brand, setBrand] = useState<BrandSlug>('magic')
  const [from, setFrom] = useState('past-magic-25')
  const [date, setDate] = useState('2027-06-05')
  const [phase, setPhase] = useState<'form' | 'cloning' | 'done'>('form')
  const options = PAST_EVENTS.filter((p) => p.brand === brand)
  const src = pastById(from)
  const steps = ['Checklist de 14 tareas', 'Presupuesto por rubro', 'Tandas y precios', 'Staff de la noche', 'Plantilla de ezpost']
  const go = () => {
    setPhase('cloning')
    setTimeout(() => { cloneEvent(from, `${date}T23:59:00-03:00`); setPhase('done') }, 2400)
  }
  const close = () => { onClose(); setTimeout(() => setPhase('form'), 300) }
  return (
    <Modal open={open} onClose={close} title="Nueva fecha desde plantilla">
      {phase === 'form' && (
        <div className="space-y-4">
          <div className="grid grid-cols-5 gap-1">{BRANDS.filter((b) => b.slug !== 'rpc').map((b) => <button key={b.slug} onClick={() => { setBrand(b.slug); setFrom(PAST_EVENTS.find((p) => p.brand === b.slug)?.id ?? '') }} className={`mono border px-1 py-2 text-[9.5px] uppercase ${brand === b.slug ? 'text-ink' : 'border-line text-muted'}`} style={brand === b.slug ? { background: b.c, borderColor: b.c } : undefined}>{b.short}</button>)}</div>
          <label className="block"><span className="eyebrow">Clonar desde</span>
            <select value={from} onChange={(e) => setFrom(e.target.value)} className="mt-2 w-full border border-line bg-ink-2 px-3 py-2.5 outline-none">{options.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.sub} · {new Date(p.date).getFullYear()}</option>)}</select>
          </label>
          <label className="block"><span className="eyebrow">Fecha nueva</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-2 w-full border border-line bg-ink-2 px-3 py-2.5 outline-none [color-scheme:dark]" /></label>
          {src && <p className="text-sm text-muted">Se copian checklist, presupuesto ({money(Object.values(src.costs).reduce((a, b) => a + b, 0))}), tandas y staff de {src.name} {new Date(src.date).getFullYear()}.</p>}
          <Btn className="w-full" icon={<Copy size={14} />} onClick={go} disabled={!from}>Clonar</Btn>
        </div>
      )}
      {phase !== 'form' && (
        <div className="py-2">
          <div className="relative mx-auto mb-6 h-28 w-40">
            {[0, 1, 2].map((i) => (
              <motion.div key={i} className="absolute inset-0 border border-acc bg-ink-2 p-3" initial={{ x: 0, y: 0, rotate: 0, opacity: i ? 0 : 1 }} animate={phase === 'cloning' ? { x: i * 14, y: i * -10, rotate: i * 4, opacity: 1 } : { x: 28, y: -20, rotate: 8, opacity: i === 2 ? 1 : 0.4 }} transition={{ delay: i * 0.35, duration: 0.6 }}>
                <div className="mono text-[9px] text-acc uppercase">{brandBySlug(brand).short}</div><div className="mt-1 h-1.5 w-3/4 bg-white/20" /><div className="mt-1 h-1.5 w-1/2 bg-white/10" />
              </motion.div>
            ))}
          </div>
          <ul className="space-y-1.5">{steps.map((s, i) => <motion.li key={s} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.4 }} className="flex items-center gap-2 text-sm"><span className="text-ok">✓</span>{s}</motion.li>)}</ul>
          {phase === 'done' && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 border border-ok/40 bg-ok/5 p-4 text-sm"><b>Listo.</b> La fecha quedó como borrador en el calendario maestro, con su checklist en Pendiente.<Btn className="mt-3 w-full" onClick={close}>Ver en el calendario</Btn></motion.div>}
        </div>
      )}
    </Modal>
  )
}

function Calendar() {
  const { drafts, tasks } = useDemo()
  const [m, setM] = useState(() => { const d = new Date(drafts.length ? drafts[drafts.length - 1].date : EVENTS[0].date); return d.getFullYear() * 12 + d.getMonth() })
  const year = Math.floor(m / 12), month = m % 12
  const first = new Date(year, month, 1)
  const days = new Date(year, month + 1, 0).getDate()
  const offset = (first.getDay() + 6) % 7
  const items = [
    ...EVENTS.map((e) => ({ id: e.id, d: new Date(e.date), name: e.name, brand: e.brand, draft: false })),
    ...drafts.map((d) => ({ id: d.id, d: new Date(d.date), name: d.name, brand: d.brand, draft: true })),
  ]
  const dueByDay = (day: number) => tasks.filter((t) => { const d = new Date(t.due); return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day && t.status !== 'hecho' }).length
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button onClick={() => setM((x) => x - 1)} className="border border-line p-2 hover:border-acc" aria-label="Mes anterior"><ChevronLeft size={16} /></button>
        <div className="text-lg font-black uppercase">{monthName(month)} {year}</div>
        <button onClick={() => setM((x) => x + 1)} className="border border-line p-2 hover:border-acc" aria-label="Mes siguiente"><ChevronRight size={16} /></button>
      </div>
      <div className="grid grid-cols-7 gap-px bg-line">
        {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => <div key={d} className="mono bg-ink-2 py-1.5 text-center text-[10px] text-muted uppercase">{d}</div>)}
        {Array.from({ length: offset }).map((_, i) => <div key={'o' + i} className="min-h-[84px] bg-ink/60" />)}
        {Array.from({ length: days }).map((_, i) => {
          const day = i + 1
          const evs = items.filter((x) => x.d.getFullYear() === year && x.d.getMonth() === month && x.d.getDate() === day)
          const due = dueByDay(day)
          return (
            <div key={day} className="min-h-[84px] bg-ink p-1.5">
              <div className="mono flex justify-between text-[10px] text-muted"><span>{day}</span>{due > 0 && <span title={`${due} tareas vencen`} className="text-warn">● {due}</span>}</div>
              {evs.map((x) => { const b = brandBySlug(x.brand); return <div key={x.id} className={`mt-1 truncate px-1.5 py-1 text-[10.5px] leading-tight font-bold ${x.draft ? 'border border-dashed' : 'text-ink'}`} style={x.draft ? { borderColor: b.c, color: b.c } : { background: b.c }}>{x.name}{x.draft ? ' · borrador' : ''}</div> })}
            </div>
          )
        })}
      </div>
      <div className="mono mt-3 flex flex-wrap gap-3 text-[10.5px] text-muted">{BRANDS.map((b) => <span key={b.slug} className="flex items-center gap-1.5"><span className="size-2.5" style={{ background: b.c }} />{b.short}</span>)}<span className="text-warn">● tareas que vencen</span></div>
    </div>
  )
}

function Booking() {
  const ev = useCurrentEvent()
  const [all, setAll] = useState(false)
  const [doc, setDoc] = useState<(typeof BOOKINGS)[number] | null>(null)
  const list = BOOKINGS.filter((b) => all || b.eventId === ev.id)
  const tone = (s: string) => (s === 'firmado' || s === 'pagado' ? 'ok' : s === 'borrador' || s === 'pendiente' ? 'bad' : 'warn') as 'ok' | 'bad' | 'warn'
  return (
    <div>
      <div className="mb-3 flex gap-1">{[false, true].map((v) => <button key={String(v)} onClick={() => setAll(v)} className={`mono border px-3 py-1.5 text-[10px] tracking-[.12em] uppercase ${all === v ? 'border-acc text-acc' : 'border-line text-muted'}`}>{v ? 'Todas las fechas' : 'Fecha activa'}</button>)}</div>
      <div className="grid gap-3 lg:grid-cols-2">
        {list.map((b) => {
          const a = ARTISTS[b.artistId]
          const e = EVENTS.find((x) => x.id === b.eventId)!
          return (
            <div key={b.artistId + b.eventId} className="border border-line p-4">
              <div className="flex items-start justify-between gap-3">
                <div><div className="text-xl font-black uppercase">{a.name}</div><div className="mono text-[10.5px] text-muted">{e.name} · {a.origin}{!a.real ? ' · ficticio' : ''}</div></div>
                <div className="text-right"><div className="text-lg font-black">{b.fee}</div><div className="mono text-[10px] text-muted">≈ {money(b.feeArs)}</div></div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2"><Badge tone={tone(b.contract)}>Contrato {b.contract}</Badge><Badge tone={tone(b.payment)}>Pago {b.payment}</Badge></div>
              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div><div className="eyebrow mb-1">Rider técnico</div><ul className="text-muted">{b.rider.map((r) => <li key={r}>· {r}</li>)}</ul></div>
                <div><div className="eyebrow mb-1">Hospitalidad</div><ul className="text-muted">{b.hospitality.map((r) => <li key={r}>· {r}</li>)}</ul></div>
              </div>
              <div className="mono mt-3 space-y-1 border-t border-line pt-3 text-[11px]"><div className="flex items-center gap-2"><Plane size={12} className="text-acc" />{b.flight}</div><div className="flex items-center gap-2"><Hotel size={12} className="text-acc" />{b.hotel}</div></div>
              <button onClick={() => setDoc(b)} className="mono mt-3 flex items-center gap-1.5 text-[10.5px] tracking-[.12em] text-acc uppercase hover:underline"><FileText size={13} /> Ver contrato (PDF)</button>
            </div>
          )
        })}
        {!list.length && <p className="text-sm text-muted">No hay bookings cargados para esta fecha.</p>}
      </div>
      <Modal open={!!doc} onClose={() => setDoc(null)} title="Contrato de actuación" wide>
        {doc && (
          <div className="bg-white p-8 font-serif text-[13px] leading-relaxed text-neutral-800">
            <div className="mb-6 flex items-center justify-between border-b border-neutral-300 pb-4"><b className="text-lg">RAVE PARTIES CORP</b><span className="text-xs text-neutral-500">Borrador de ejemplo · RPC OS</span></div>
            <p><b>Entre</b> Rave Parties Corp ("la Productora") y <b>{ARTISTS[doc.artistId].name}</b> ("el Artista") se acuerda la actuación en <b>{EVENTS.find((e) => e.id === doc.eventId)!.name}</b>, el {shortDate(new Date(EVENTS.find((e) => e.id === doc.eventId)!.date))}, en {EVENTS.find((e) => e.id === doc.eventId)!.venue}.</p>
            <p className="mt-3"><b>1. Honorarios.</b> {doc.fee}, 50 % a la firma y 50 % el día del evento.</p>
            <p className="mt-3"><b>2. Rider.</b> La Productora provee: {doc.rider.join(', ')}.</p>
            <p className="mt-3"><b>3. Hospitalidad.</b> {doc.hospitality.join(', ')}.</p>
            <p className="mt-3"><b>4. Traslados.</b> {doc.flight}. Alojamiento: {doc.hotel}.</p>
            <p className="mt-3"><b>5. Exclusividad.</b> El Artista no actuará en CABA 30 días antes ni 15 días después.</p>
            <div className="mt-10 grid grid-cols-2 gap-10 text-xs text-neutral-500"><div className="border-t border-neutral-400 pt-2">Por la Productora</div><div className="border-t border-neutral-400 pt-2">El Artista</div></div>
            <div className="mt-6 text-center"><Btn size="sm" onClick={() => toast('Contrato descargado (simulado)', 'ok')} icon={<Download size={13} />}>Descargar PDF</Btn></div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function Staff() {
  const areas = [...new Set(STAFF.map((s) => s.area))]
  const toH = (t: string) => { const [h, m] = t.split(':').map(Number); return (h < 12 ? h + 24 : h) + m / 60 }
  const s0 = 16, s1 = 32
  return (
    <div className="space-y-5">
      <div className="overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="mono mb-1 ml-[180px] flex justify-between text-[10px] text-muted">{['16', '20', '00', '04', '08'].map((h) => <span key={h}>{h}:00</span>)}</div>
          {STAFF.map((s) => (
            <div key={s.name} className="grid grid-cols-[180px_1fr] items-center border-b border-line py-1.5 text-sm">
              <span className="truncate pr-2"><b>{s.name}</b> <span className="mono text-[10px] text-muted">{s.area}</span></span>
              <div className="relative h-4"><div className="absolute top-0.5 h-3 rounded-r-[4px] bg-acc/70" style={{ left: `${((toH(s.from) - s0) / (s1 - s0)) * 100}%`, width: `${((toH(s.to) - toH(s.from)) / (s1 - s0)) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {areas.map((a) => (
          <div key={a} className="border border-line p-3">
            <div className="eyebrow mb-2 text-paper!">{a}</div>
            {STAFF.filter((s) => s.area === a).map((s) => <div key={s.name} className="flex items-center justify-between py-1 text-sm"><span>{s.name}<span className="mono block text-[10px] text-muted">{s.from}–{s.to}</span></span><a href={`tel:${s.phone.replace(/\D/g, '')}`} className="text-acc" aria-label={`Llamar a ${s.name}`}><Phone size={14} /></a></div>)}
          </div>
        ))}
      </div>
      <p className="mono text-[10.5px] text-muted">Nombres y teléfonos de ejemplo.</p>
    </div>
  )
}

function Logbook() {
  const { logbook, addLog, role } = useDemo()
  const [kind, setKind] = useState<'bien' | 'mal' | 'idea'>('bien')
  const [text, setText] = useState('')
  const [pastId, setPastId] = useState('past-temple-ace')
  const icon = { bien: <ThumbsUp size={14} className="text-ok" />, mal: <ThumbsDown size={14} className="text-bad" />, idea: <Lightbulb size={14} className="text-warn" /> }
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        {[...new Set(logbook.map((l) => l.eventId))].map((id) => {
          const p = pastById(id)
          return (
            <div key={id}>
              <div className="mb-2 font-black uppercase">{p ? `${p.name} · ${p.sub} · ${new Date(p.date).getFullYear()}` : id}</div>
              <ul className="space-y-1.5">{logbook.filter((l) => l.eventId === id).map((l, i) => <li key={i} className="flex items-start gap-2.5 border border-line px-3 py-2 text-sm">{icon[l.kind]}<span className="flex-1">{l.text}</span><Avatar role={l.by} size={18} /></li>)}</ul>
            </div>
          )
        })}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; addLog({ eventId: pastId, kind, text: text.trim(), by: role ?? 'produccion' }); setText(''); toast('Anotado en la bitácora', 'ok') }} className="h-fit space-y-3 border border-line p-4">
        <div className="eyebrow text-paper!">Nueva nota</div>
        <select value={pastId} onChange={(e) => setPastId(e.target.value)} className="w-full border border-line bg-ink-2 px-3 py-2 text-sm outline-none">{PAST_EVENTS.slice().reverse().map((p) => <option key={p.id} value={p.id}>{p.name} · {new Date(p.date).getFullYear()}</option>)}</select>
        <div className="grid grid-cols-3 gap-1">{(['bien', 'mal', 'idea'] as const).map((k) => <button type="button" key={k} onClick={() => setKind(k)} className={`mono flex items-center justify-center gap-1.5 border py-2 text-[10px] uppercase ${kind === k ? 'border-acc text-paper' : 'border-line text-muted'}`}>{icon[k]}{k === 'bien' ? 'Salió bien' : k === 'mal' ? 'Salió mal' : 'Idea'}</button>)}</div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Qué pasó y qué hacemos la próxima" className="w-full border border-line bg-transparent px-3 py-2 text-sm outline-none focus:border-acc" />
        <Btn type="submit" className="w-full" icon={<Plus size={13} />}>Agregar</Btn>
      </form>
    </div>
  )
}

function Vault() {
  const [brand, setBrand] = useState<BrandSlug>('rpc')
  const files = VAULT[brand]
  return (
    <div className="grid gap-4 md:grid-cols-[200px_1fr]">
      <div className="space-y-1">
        {BRANDS.map((b) => <button key={b.slug} onClick={() => setBrand(b.slug)} className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${brand === b.slug ? 'bg-white/8 font-bold' : 'text-muted hover:bg-white/5'}`}><Folder size={15} style={{ color: b.c }} />{b.short}<span className="mono ml-auto text-[10px] text-muted">{VAULT[b.slug].length}</span></button>)}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {files.map((f) => (
          <a key={f.name} href={f.asset ? asset(f.asset) : undefined} target="_blank" rel="noopener noreferrer" onClick={(e) => { if (!f.asset) { e.preventDefault(); toast(`${f.name} · archivo de ejemplo`, 'info') } }} className="group border border-line hover:border-acc">
            <div className="grid aspect-[4/3] place-items-center overflow-hidden bg-ink-2 p-3">
              {f.asset ? <img src={asset(f.asset)} alt="" className="max-h-full object-contain transition group-hover:scale-105" loading="lazy" /> : <FileText size={34} className="text-muted" />}
            </div>
            <div className="p-2.5"><div className="truncate text-xs font-bold">{f.name}</div><div className="mono text-[10px] text-muted uppercase">{f.type} · {f.size}</div></div>
          </a>
        ))}
      </div>
    </div>
  )
}

export default function Produccion() {
  const ev = useCurrentEvent()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') ?? 'checklist') as 'checklist' | 'calendario' | 'booking' | 'staff' | 'bitacora' | 'boveda'
  const setTab = (t: string) => setParams({ tab: t }, { replace: true })
  const [view, setView] = useState<'kanban' | 'timeline'>('kanban')
  const [owner, setOwner] = useState<Role | 'all'>('all')
  const [clone, setClone] = useState(false)
  const allTasks = useDemo((s) => s.tasks)
  const tasks = useMemo(() => allTasks.filter((t) => t.eventId === ev.id && (owner === 'all' || t.owner === owner)), [allTasks, ev.id, owner])
  const done = tasks.filter((t) => t.status === 'hecho').length
  const late = tasks.filter(isLate).length
  return (
    <div className="space-y-5">
      <ModuleHead title="Producción" sub="Cada fecha es un proyecto: de −60 a −1 días" right={<Btn icon={<Sparkles size={14} />} onClick={() => setClone(true)} data-tour="clone">Nueva fecha desde plantilla</Btn>} />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'checklist', label: 'Checklist' }, { id: 'calendario', label: 'Calendario maestro' }, { id: 'booking', label: 'Booking' }, { id: 'staff', label: 'Staff' }, { id: 'bitacora', label: 'Bitácora' }, { id: 'boveda', label: 'Bóveda' }]} />
      {tab === 'checklist' && (
        <Panel title={`Checklist · ${done}/${tasks.length} hechas`} right={late > 0 ? <Badge tone="bad"><AlertTriangle size={10} /> {late} atrasadas</Badge> : <Badge tone="ok">Al día</Badge>} tour="kanban">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1">{(['kanban', 'timeline'] as const).map((v) => <button key={v} onClick={() => setView(v)} className={`mono border px-3 py-1.5 text-[10px] tracking-[.12em] uppercase ${view === v ? 'border-acc text-acc' : 'border-line text-muted'}`}>{v === 'kanban' ? 'Kanban' : 'Línea de tiempo'}</button>)}</div>
            <div className="flex items-center gap-1">
              <button onClick={() => setOwner('all')} className={`mono border px-2.5 py-1.5 text-[10px] uppercase ${owner === 'all' ? 'border-acc text-acc' : 'border-line text-muted'}`}>Todos</button>
              {ADMINS.map((a) => <button key={a.role} onClick={() => setOwner(a.role)} title={a.name} className={`rounded-full p-0.5 ${owner === a.role ? 'ring-2 ring-acc' : 'opacity-60 hover:opacity-100'}`}><Avatar role={a.role} size={26} /></button>)}
            </div>
          </div>
          {view === 'kanban' ? <Kanban tasks={tasks} /> : <Timeline tasks={tasks} date={ev.date} />}
          <p className="mono mt-3 text-[10.5px] text-muted">Arrastrá las tarjetas entre columnas (o usá las flechas en el celu).</p>
        </Panel>
      )}
      {tab === 'calendario' && <Panel title="Calendario maestro · 5 marcas"><Calendar /></Panel>}
      {tab === 'booking' && <Panel title="Booking de artistas"><Booking /></Panel>}
      {tab === 'staff' && <Panel title="Staff de la noche"><Staff /></Panel>}
      {tab === 'bitacora' && <Panel title="Bitácora · qué salió bien y qué mal"><Logbook /></Panel>}
      {tab === 'boveda' && <Panel title="Bóveda de archivos"><Vault /></Panel>}
      <CloneModal open={clone} onClose={() => { setClone(false); setTab('calendario') }} />
    </div>
  )
}
