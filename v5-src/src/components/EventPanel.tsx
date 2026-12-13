import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowUpRight, MapPin } from 'lucide-react'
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

/** Panel horizontal: flyer a la izquierda, info y precios a la derecha (formato preferido de la V4). */
export function EventPanel({ event, index = 0 }: { event: RpcEvent; index?: number }) {
  const b = brandBySlug(event.brand)
  const tiers = useEventTiers(event.id)
  const badge = saleBadge(tiers)
  const d = new Date(event.date)
  const from = fromPrice(tiers)
  return (
    <BrandScope brand={event.brand}>
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.7, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}>
        <Link to={`/evento/${event.id}`} className="group relative isolate grid overflow-hidden border border-line bg-ink-2/70 glow-hover sm:grid-cols-[minmax(0,260px)_1fr] md:grid-cols-[minmax(0,320px)_1fr]">
          <EventArt event={event} className="transition duration-700 group-hover:scale-[1.02]" />
          <div className="relative flex flex-col gap-4 p-5 md:p-7">
            <BrandTexture texture={b.texture} className="opacity-50" />
            <div className="relative flex flex-wrap items-center gap-2">
              <span className="mono text-[11px] tracking-[.18em] text-acc uppercase">{brandFullName(b)}</span>
              <Badge tone={badge.tone}>{badge.text}</Badge>
            </div>
            <div className="relative">
              <div className="display text-[clamp(30px,4.4vw,58px)]">{event.name}</div>
              <div className="mt-1 text-sm font-bold tracking-wide text-muted uppercase">{event.sub}</div>
            </div>
            <div className="relative grid grid-cols-2 gap-px bg-line text-sm sm:max-w-md">
              <div className="bg-ink-2 p-3"><div className="eyebrow mb-1">Fecha</div><div className="font-bold capitalize">{shortDate(d)}</div><div className="mono text-[11px] text-muted">{event.hours}</div></div>
              <div className="bg-ink-2 p-3"><div className="eyebrow mb-1">Dónde</div><div className="font-bold">{event.venue}</div><div className="mono truncate text-[11px] text-muted">{event.addr}</div></div>
            </div>
            <div className="relative mt-auto flex items-end justify-between gap-3">
              <div>
                <div className="eyebrow">Desde</div>
                <div className="text-2xl font-black">{from === Infinity ? '—' : money(from)}</div>
              </div>
              <span className="mono flex items-center gap-1 text-[11px] tracking-[.16em] text-acc uppercase transition group-hover:translate-x-1">Ver fecha <ArrowUpRight size={15} /></span>
            </div>
          </div>
        </Link>
      </motion.div>
    </BrandScope>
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
          <div className="mono text-[10px] tracking-[.18em] text-acc uppercase">{b.short} · {shortDate(new Date(event.date))}</div>
          <div className="text-xl leading-none font-black tracking-tight uppercase">{event.name}</div>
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
                <div className={`font-bold uppercase ${gone ? 'text-muted line-through' : ''} ${t.kind === 'boiler' ? 'text-acc' : ''}`}>{t.name}</div>
                <div className="mono mt-0.5 text-[10.5px] text-muted">
                  {gone ? 'Agotada' : next ? `Próxima · ${t.desc}` : left <= 60 ? <span className="text-warn">Quedan {num(left)} a {money(t.price)}</span> : t.desc}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className={`text-lg font-black ${gone ? 'text-muted line-through' : next ? 'text-muted' : ''}`}>{money(t.price)}</span>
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
      <div><b>{event.venue}</b> · {event.addr}<div className="mono text-[11px] text-muted capitalize">{longDate(new Date(event.date))} · {event.hours}</div></div>
    </div>
  )
}
