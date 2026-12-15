import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { brandBySlug } from '../../data/brands'
import type { RpcEvent } from '../../data/events'
import { BrandScope } from '../../components/brand'
import { HeroSlider } from '../../components/EventHero'
import { HERO_SLIDES } from '../../data/realEvents'
import { AppSection } from './LaApp'
import { asset } from '../../lib/assets'
import { money } from '../../lib/format'
import { fromPrice, upcoming, useEventTiers } from '../../store/demo'
import { IgBanner } from '../../components/Instagram'

const MES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']
const easeOut = [0.16, 1, 0.3, 1] as const

// ---------- 2. cinta con todas las fechas ----------

/** La barra verde de fechas. REGLA: toda fecha nueva va acá, en la agenda y en la venta: se carga en data/events.ts y entra sola. */
function Ticker({ events }: { events: RpcEvent[] }) {
  const items = events.map((e) => {
    const d = new Date(e.date)
    return `${e.name} · ${e.dayLabel ?? d.getDate()} ${MES[d.getMonth()]} · ${e.venue}`
  })
  const row = [...items, ...items, ...items]
  return (
    <div className="marquee -rotate-1 border-y border-ink bg-orange py-3 text-ink" aria-label="Próximas fechas">
      <div>{[0, 1].map((k) => <span key={k} className="flex">{row.map((t, i) => <span key={k + '-' + i} className="label px-6 text-[12px]! font-bold">{t} <span className="pl-6">✦</span></span>)}</span>)}</div>
    </div>
  )
}

// ---------- 3. las próximas fechas con su flyer ----------

function DateCard({ event, i }: { event: RpcEvent; i: number }) {
  const tiers = useEventTiers(event.id)
  const d = new Date(event.date)
  const from = fromPrice(tiers)
  const b = brandBySlug(event.brand)
  return (
    <BrandScope brand={event.brand}>
      <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.8, delay: i * 0.08, ease: easeOut }}>
        <Link to={`/evento/${event.id}`} className="group block border border-line bg-ink-2/70 glow-hover">
          <div className="relative overflow-hidden">
            <img src={asset(event.art!)} alt={`Flyer de ${event.name}`} loading="lazy" className="block aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
            <div className="absolute top-3 left-3 bg-ink/85 px-3 py-2 text-center backdrop-blur">
              <div className="text-2xl leading-none font-black">{d.getDate()}</div>
              <div className="label mt-1 text-[9px]! text-acc">{MES[d.getMonth()]}</div>
            </div>
          </div>
          <div className="flex items-end justify-between gap-3 p-4">
            <div className="min-w-0">
              <div className="label text-[9.5px]! text-acc">{b.short}</div>
              <div className="mt-1 line-clamp-2 text-xl leading-tight font-black uppercase tracking-tight">{event.name}</div>
              <div className="mono mt-1 truncate text-[11px] text-muted">{event.sub} · {event.venue}</div>
            </div>
            <div className="shrink-0 text-right">
              <div className="eyebrow text-[9px]!">Desde</div>
              <div className="font-black">{from === Infinity ? '—' : money(from)}</div>
            </div>
          </div>
        </Link>
      </motion.div>
    </BrandScope>
  )
}

// ---------- landing ----------

export default function Home() {
  const all = upcoming()
  return (
    <div>
      <HeroSlider events={HERO_SLIDES} />
      <Ticker events={all} />

      <section className="mx-auto mt-24 max-w-[1400px] px-[clamp(16px,4vw,56px)]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-[clamp(40px,6vw,84px)]">Lo que viene</h2>
          <Link to="/agenda" className="label flex items-center gap-1.5 text-muted hover:text-paper">Agenda completa <ArrowRight size={13} /></Link>
        </div>
        <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${all.length <= 2 ? 'mx-auto max-w-[900px]' : all.length === 5 ? 'lg:grid-cols-3 xl:grid-cols-5' : all.length % 3 === 0 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
          {all.map((e, i) => <DateCard key={e.id} event={e} i={i} />)}
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-[1400px] px-[clamp(16px,4vw,56px)]"><IgBanner /></section>

      <AppSection />

      <section className="mx-auto mb-20 max-w-[1400px] px-[clamp(16px,4vw,56px)]">
        <Link to="/primera-vez" className="group flex items-center justify-between gap-4 border-t border-line pt-6 text-sm text-muted hover:text-paper">
          <span>¿Nunca viniste a una fiesta de RPC? Te contamos cómo es una noche.</span>
          <ArrowRight size={16} className="shrink-0 transition group-hover:translate-x-1" />
        </Link>
      </section>
    </div>
  )
}
