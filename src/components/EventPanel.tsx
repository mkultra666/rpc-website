import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, ChevronDown, MapPin, MessageCircle, Ticket } from 'lucide-react'
import type { RpcEvent, Tier } from '../data/events'
import { brandBySlug, brandFullName } from '../data/brands'
import { BrandScope, BrandTexture } from './brand'
import { EventArt } from './Flyer'
import { Badge } from './ui'
import { money, shortDate, longDate, num } from '../lib/format'
import { activeTier, fromPrice, useEventTiers } from '../store/demo'

/** Estado comercial corto de una fecha, para badges. */
export function saleBadge(tiers: Tier[]): { text: string; tone: 'acc' | 'warn' | 'bad' } {
  const t = activeTier(tiers)
  if (!t) return { text: 'Agotado', tone: 'bad' }
  const left = t.stock - t.sold
  if (left <= 50) return { text: `Últimas ${left} a ${money(t.price)}`, tone: 'warn' }
  return { text: t.name.replace(' · ', ' '), tone: 'acc' }
}

/** Panel horizontal: flyer a la izquierda, info a la derecha. Se despliega con todos los precios de la fecha
 * y un botón de compra por entrada; abajo, el link a la página (o landing) del evento. */
export function EventPanel({ event, index = 0, defaultOpen = false }: { event: RpcEvent; index?: number; defaultOpen?: boolean }) {
  const b = brandBySlug(event.brand)
  const tiers = useEventTiers(event.id)
  const badge = saleBadge(tiers)
  const d = new Date(event.date)
  const from = fromPrice(tiers)
  const [open, setOpen] = useState(defaultOpen)
  const panelId = `precios-${event.id}`
  return (
    <BrandScope brand={event.brand}>
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.7, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
        className={`border bg-ink-2/70 transition ${open ? 'border-acc glow' : 'border-line glow-hover'}`}>
        <div className="group relative isolate grid overflow-hidden sm:grid-cols-[minmax(0,260px)_1fr] md:grid-cols-[minmax(0,320px)_1fr]">
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={panelId} aria-label={`Precios y entradas de ${event.name}`} className="block overflow-hidden"><EventArt event={event} className="transition duration-700 group-hover:scale-[1.02]" /></button>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={panelId} className="relative flex flex-col gap-4 p-5 text-left md:p-7">
            <BrandTexture texture={b.texture} className="opacity-50" />
            <div className="relative flex flex-wrap items-center gap-2">
              <span className="mono text-[11px] text-acc">{brandFullName(b)}</span>
              <Badge tone={badge.tone}>{badge.text}</Badge>
            </div>
            <div className="relative">
              <div className="display text-[clamp(30px,4.4vw,58px)]">{event.name}</div>
              <div className="mt-1 text-sm font-bold tracking-wide text-muted">{event.sub}</div>
            </div>
            <div className="relative grid grid-cols-2 gap-px bg-line text-sm sm:max-w-md">
              <div className="bg-ink-2 p-3"><div className="eyebrow mb-1">Fecha</div><div className="font-bold first-letter:uppercase">{event.dayLabel ? `${event.dayLabel} ${shortDate(d).split(' ').pop()}` : shortDate(d)}</div><div className="mono text-[11px] text-muted">{event.hours}</div></div>
              <div className="bg-ink-2 p-3"><div className="eyebrow mb-1">Dónde</div><div className="font-bold">{event.venue}</div><div className="mono truncate text-[11px] text-muted">{event.addr}</div></div>
            </div>
            <div className="relative mt-auto flex items-end justify-between gap-3">
              <div>
                <div className="eyebrow">Desde</div>
                <div className="text-2xl font-semibold">{from === Infinity ? '—' : money(from)}</div>
              </div>
              <span className="label clip-cut flex items-center gap-2 bg-acc px-4 py-3 text-[10.5px]! font-bold text-ink">
                <Ticket size={14} /> {open ? 'Ocultar precios' : 'Precios y entradas'} <ChevronDown size={15} className={`transition ${open ? 'rotate-180' : ''}`} />
              </span>
            </div>
          </button>
        </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div id={panelId} key="p" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
              <PriceList event={event} tiers={tiers} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </BrandScope>
  )
}

/** Todas las entradas de la fecha con su precio y su botón de compra. */
function PriceList({ event, tiers }: { event: RpcEvent; tiers: Tier[] }) {
  const ext = event.ticketsUrl
  const nav = useNavigate()
  // lleva al bloque de RRPP de la página (en "Comprá tus tickets"); si no hay, va a esa página
  const goRrpp = () => {
    const el = document.getElementById('rrpp')
    if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    else nav('/tickets', { state: { rrpp: true } })
  }
  const rows = tiers.filter((t) => t.status !== 'closed')
  return (
    <div className="border-t border-line p-5 md:p-7">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <span className="eyebrow">Entradas</span>
        <span className="mono text-[10.5px] text-muted">{ext ? <>Comprá en {event.ticketsVendor ?? 'la ticketera'} o con un <button type="button" onClick={goRrpp} className="text-acc underline underline-offset-2">RRPP oficial</button>, sin service charge</> : 'Sin service charge comprando en la app de RPC'}</span>
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {rows.map((t) => {
          const gone = t.status === 'soldout'
          const next = t.status === 'next'
          const left = t.stock - t.sold
          return (
            <li key={t.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_7rem_auto]">
              <div className="col-span-2 min-w-0 sm:col-span-1">
                <div className={`font-bold ${gone ? 'text-muted line-through' : ''}`}>{t.name}</div>
                <div className="mono mt-0.5 text-[10.5px] text-muted">{gone ? 'Agotada' : next ? `Próxima · ${t.desc}` : !ext && left <= 60 ? <span className="text-warn">Quedan {num(left)}</span> : t.desc}</div>
              </div>
              <div className={`text-lg font-black sm:text-right ${gone ? 'text-muted line-through' : ''}`}>{money(t.price)}</div>
              {gone || next
                ? <span className="label w-[136px] border border-line px-3 py-2.5 text-center text-[10px]! text-muted">{gone ? 'Agotada' : 'Próximamente'}</span>
                : ext
                  ? (
                    <div className="flex gap-1.5">
                      <a href={ext} target="_blank" rel="noopener noreferrer" aria-label={`Comprar ${t.name} en ${event.ticketsVendor ?? 'la ticketera'}`} className="label clip-cut flex items-center justify-center gap-1 bg-acc px-3 py-2.5 text-[10px]! font-bold whitespace-nowrap text-ink hover:brightness-110">{event.ticketsVendor ?? 'Comprar'} <ArrowUpRight size={13} /></a>
                      <button type="button" onClick={goRrpp} aria-label={`Comprar ${t.name} con un RRPP oficial, sin service charge`} className="label flex items-center justify-center gap-1 border border-acc px-3 py-2.5 text-[10px]! font-bold whitespace-nowrap text-acc hover:bg-acc hover:text-ink"><MessageCircle size={13} /> RRPP</button>
                    </div>
                  )
                  : <Link to={`/checkout/${event.id}?tier=${t.id}&qty=1`} className="label clip-cut flex w-[136px] items-center justify-center gap-1.5 bg-acc px-3 py-2.5 text-[10px]! font-bold text-ink hover:brightness-110"><Ticket size={13} /> Comprar</Link>}
            </li>
          )
        })}
        {event.addOns?.map((a) => (
          <li key={a.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[minmax(0,1fr)_7rem_auto] text-muted">
            <div className="col-span-2 min-w-0 sm:col-span-1"><div className="font-bold text-paper/80">{a.name}</div>{a.desc && <div className="mono mt-0.5 text-[10.5px]">{a.desc}</div>}</div>
            <div className="font-bold sm:text-right">{money(a.price)}</div>
            {ext ? <a href={ext} target="_blank" rel="noopener noreferrer" className="label flex w-[136px] items-center justify-center gap-1.5 border border-line-2 px-3 py-2.5 text-[10px]! hover:border-acc hover:text-paper">Agregar <ArrowUpRight size={13} /></a> : <span className="hidden sm:block" />}
          </li>
        ))}
      </ul>
      <Link to={`/evento/${event.id}`} className="group mt-5 flex items-center justify-between gap-3 border border-line-2 px-4 py-3.5 hover:border-acc">
        <span><span className="eyebrow block">{event.real ? 'Landing del evento' : 'Página de la fecha'}</span><span className="mt-1 block font-bold">Lineup, cómo llegar, info útil{event.real ? ' y RRPP' : ' y Set Times'}</span></span>
        <ArrowRight size={18} className="shrink-0 text-acc transition group-hover:translate-x-1" />
      </Link>
    </div>
  )
}

/** Tarjeta compacta (grillas y carruseles). */
export function EventStub({ event }: { event: RpcEvent }) {
  const tiers = useEventTiers(event.id)
  const badge = saleBadge(tiers)
  const b = brandBySlug(event.brand)
  return (
    <BrandScope brand={event.brand}>
      <Link to={`/evento/${event.id}`} className="group block border border-line bg-ink-2/60 glow-hover">
        <EventArt event={event} />
        <div className="space-y-2 p-4">
          <div className="mono text-[10px] text-acc">{b.short} · {shortDate(new Date(event.date))}</div>
          <div className="text-xl leading-none font-semibold tracking-tight">{event.name}</div>
          <Badge tone={badge.tone}>{badge.text}</Badge>
        </div>
      </Link>
    </BrandScope>
  )
}

/** Barra de tandas en vivo: agotadas tachadas, activas con stock, la siguiente visible. */
export function TierList({ eventId, selected, onSelect, compact = false }: { eventId: string; selected?: string; onSelect?: (id: string) => void; compact?: boolean }) {
  const tiers = useEventTiers(eventId)
  return (
    <div className="space-y-2" role={onSelect ? 'radiogroup' : undefined} aria-label="Tandas">
      {tiers.filter((t) => t.status !== 'closed').map((t) => {
        const left = t.stock - t.sold
        const gone = t.status === 'soldout'
        const next = t.status === 'next'
        const sel = selected === t.id
        const pct = t.sold / t.stock
        return (
          <button key={t.id} type="button" disabled={!onSelect || gone || next} role={onSelect ? 'radio' : undefined} aria-checked={onSelect ? sel : undefined} onClick={() => onSelect?.(t.id)}
            className={`relative w-full overflow-hidden border text-left transition ${sel ? 'border-acc bg-[rgba(var(--acc-rgb),.08)] glow' : 'border-line bg-white/[.02]'} ${onSelect && !gone && !next ? 'hover:border-acc' : ''} ${gone || next ? 'cursor-default' : ''}`}>
            {!gone && !next && <motion.div className="absolute inset-y-0 left-0 bg-[rgba(var(--acc-rgb),.07)]" initial={false} animate={{ width: `${pct * 100}%` }} transition={{ duration: 0.8 }} />}
            <div className={`relative flex items-center justify-between gap-3 ${compact ? 'p-3' : 'p-4'}`}>
              <div className="min-w-0">
                <div className={`font-bold ${gone ? 'text-muted line-through' : ''} ${t.kind === 'boiler' ? 'text-acc' : ''}`}>{t.name}</div>
                <div className="mono mt-0.5 text-[10.5px] text-muted">
                  {gone ? 'Agotada' : next ? `Próxima · ${t.desc}` : left <= 60 ? <span className="text-warn">Quedan {num(left)} a {money(t.price)}</span> : t.desc}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className={`text-lg font-semibold ${gone ? 'text-muted line-through' : next ? 'text-muted' : ''}`}>{money(t.price)}</span>
                <span className="hidden sm:inline-flex">{gone ? <Badge tone="bad">Agotada</Badge> : next ? <Badge tone="muted">Próxima</Badge> : <Badge tone={left <= 60 ? 'warn' : 'ok'}>{left <= 60 ? `Quedan ${left}` : 'Activa'}</Badge>}</span>
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}

export function VenueLine({ event }: { event: RpcEvent }) {
  return (
    <div className="flex items-start gap-2 text-sm">
      <MapPin size={16} className="mt-0.5 shrink-0 text-acc" />
      <div><b>{event.venue}</b> · {event.addr}<div className="mono text-[11px] text-muted first-letter:uppercase">{longDate(new Date(event.date))} · {event.hours}</div></div>
    </div>
  )
}
