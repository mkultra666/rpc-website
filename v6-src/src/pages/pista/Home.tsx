import { Link } from 'react-router'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { PARTY_BRANDS, brandBySlug, brandFullName } from '../../data/brands'
import { ARTISTS, type RpcEvent } from '../../data/events'
import { BrandScope } from '../../components/brand'
import { Btn } from '../../components/ui'
import { useCountdown } from '../../components/widgets'
import { asset } from '../../lib/assets'
import { longDate, money, num } from '../../lib/format'
import { activeTier, fromPrice, nextEvent, upcoming, useEventTiers } from '../../store/demo'

const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

function Falta({ date }: { date: Date }) {
  const c = useCountdown(date)
  return <span className="tabular-nums">Faltan {c.d} {c.d === 1 ? 'día' : 'días'}, {c.h} h {String(c.m).padStart(2, '0')} min</span>
}

/** La portada siempre es la próxima fecha, con su flyer. */
function NextDate({ event }: { event: RpcEvent }) {
  const tiers = useEventTiers(event.id)
  const b = brandBySlug(event.brand)
  const d = new Date(event.date)
  const t = activeTier(tiers)
  const left = t ? t.stock - t.sold : 0
  const from = fromPrice(tiers)
  return (
    <BrandScope brand={event.brand}>
      <section className="mx-auto grid max-w-[1200px] items-center gap-8 px-[clamp(16px,4vw,40px)] pt-8 pb-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-14 md:pt-14">
        <Link to={`/evento/${event.id}`} className="block overflow-hidden rounded-2xl border border-line bg-ink-2" aria-label={`Ver ${event.name}`}>
          <img src={asset(event.art!)} alt={`Flyer de ${event.name}`} className="block aspect-[4/5] w-full object-cover" />
        </Link>
        <div data-tour="hero-cta">
          <div className="flex items-center gap-2 text-[13px] text-muted">
            <span className="size-1.5 rounded-full bg-acc" /> Próxima fecha · {brandFullName(b)}
          </div>
          <h1 className="display mt-4 text-[clamp(40px,6.4vw,76px)]">{event.name}</h1>
          <p className="mt-2 text-lg text-muted">{event.sub}</p>

          <dl className="mt-8 divide-y divide-line border-y border-line text-[15px]">
            <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Cuándo</dt><dd className="text-right first-letter:uppercase">{longDate(d).replace(/ de \d{4}$/, '')} · {event.hours}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Dónde</dt><dd className="text-right">{event.venue} · {event.addr}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Lineup</dt><dd className="text-right">{event.lineup.map((a) => ARTISTS[a]?.name).join(' · ')}</dd></div>
          </dl>

          <p className="mt-5 text-sm text-muted"><Falta date={d} />{t && left <= 60 && <> · <span className="text-warn">quedan {num(left)} {t.name}</span></>}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Btn to={`/evento/${event.id}`} size="lg">Comprar entradas{from !== Infinity && <span className="font-normal opacity-60">desde {money(from)}</span>}</Btn>
            <Btn to={`/evento/${event.id}`} size="lg" variant="ghost">Ver la fecha</Btn>
          </div>
        </div>
      </section>
    </BrandScope>
  )
}

function DateRow({ event }: { event: RpcEvent }) {
  const tiers = useEventTiers(event.id)
  const d = new Date(event.date)
  const from = fromPrice(tiers)
  return (
    <Link to={`/evento/${event.id}`} className="group grid grid-cols-[56px_64px_1fr_auto] items-center gap-4 py-4 sm:grid-cols-[64px_80px_1fr_auto] sm:gap-6">
      <div className="text-center leading-none"><div className="text-2xl font-semibold tabular-nums">{d.getDate()}</div><div className="mt-1 text-[12px] text-muted">{MES[d.getMonth()]}</div></div>
      <img src={asset(event.art!)} alt="" className="aspect-square w-full rounded-lg object-cover" loading="lazy" />
      <div className="min-w-0">
        <div className="truncate text-[17px] font-medium">{event.name}</div>
        <div className="truncate text-sm text-muted">{event.sub} · {event.venue}</div>
      </div>
      <div className="flex items-center gap-3 text-sm text-muted">
        <span className="hidden sm:inline">{from === Infinity ? 'Agotado' : `desde ${money(from)}`}</span>
        <ArrowUpRight size={18} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-paper" />
      </div>
    </Link>
  )
}

export default function Home() {
  const next = nextEvent()
  const rest = upcoming().filter((e) => e.id !== next.id)
  return (
    <div>
      <NextDate event={next} />

      <section className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,40px)] py-10">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="display text-[clamp(24px,3vw,32px)]">Más fechas</h2>
          <Link to="/agenda" className="flex items-center gap-1 text-sm text-muted hover:text-paper">Agenda completa <ArrowRight size={14} /></Link>
        </div>
        <div className="divide-y divide-line border-y border-line">
          {rest.map((e) => <DateRow key={e.id} event={e} />)}
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,40px)] py-10">
        <h2 className="display mb-6 text-[clamp(24px,3vw,32px)]">Las fiestas</h2>
        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
          {PARTY_BRANDS.map((b) => (
            <Link key={b.slug} to={`/fiesta/${b.slug}`} className="group flex min-h-[150px] flex-col justify-between bg-ink p-5 transition hover:bg-ink-2">
              <span className="text-[17px] font-medium leading-tight">{brandFullName(b)}</span>
              <span className="flex items-end justify-between gap-2 text-[13px] text-muted">{b.kicker}<ArrowUpRight size={16} className="shrink-0 opacity-0 transition group-hover:opacity-100" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,40px)] pt-6">
        <Link to="/primera-vez" className="flex items-center justify-between gap-4 border-t border-line pt-6 text-sm text-muted hover:text-paper">
          <span>¿Nunca viniste a una fiesta de RPC? Te contamos cómo es una noche.</span>
          <ArrowRight size={16} className="shrink-0" />
        </Link>
      </section>
    </div>
  )
}
