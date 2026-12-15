import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { BRANDS, PARTY_BRANDS, brandBySlug, type BrandSlug } from '../../data/brands'
import { PAST_EVENTS } from '../../data/pastEvents'
import { EventPanel } from '../../components/EventPanel'
import { BrandScope } from '../../components/brand'
import { SectionHead } from '../../components/ui'
import { asset } from '../../lib/assets'
import { shortDate, num } from '../../lib/format'
import { upcoming } from '../../store/demo'
import { IgBanner } from '../../components/Instagram'
import { RrppBlock } from '../../components/Rrpp'

export default function Agenda() {
  const loc = useLocation()
  useEffect(() => {
    if ((loc.state as { rrpp?: boolean } | null)?.rrpp) setTimeout(() => document.getElementById('rrpp')?.scrollIntoView({ block: 'start' }), 300)
  }, [loc.state])
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState<BrandSlug | 'all'>((params.get('marca') as BrandSlug) || 'all')
  const events = upcoming().filter((e) => filter === 'all' || e.brand === filter)
  const past = [...PAST_EVENTS].reverse().filter((e) => filter === 'all' || e.brand === filter)
  const pick = (f: BrandSlug | 'all') => { setFilter(f); setParams(f === 'all' ? {} : { marca: f }, { replace: true }) }

  return (
    <div className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-14">
      <SectionHead n="01" title="Comprá tus tickets" eyebrow={`${events.length} ${events.length === 1 ? 'fecha a la venta' : 'fechas a la venta'}`} />
      <IgBanner className="mb-8" text="Seguinos: ahí anunciamos cada fecha, las preventas y los cambios de tanda." />
      <div className="no-scrollbar -mx-[clamp(14px,4vw,56px)] mb-8 flex gap-2 overflow-x-auto px-[clamp(14px,4vw,56px)]" role="group" aria-label="Filtrar por fiesta">
        {[{ slug: 'all' as const, label: 'Todas', c: '#F7FBFF' }, ...PARTY_BRANDS.map((b) => ({ slug: b.slug, label: b.short, c: b.c })), { slug: 'rpc' as const, label: 'Especiales', c: BRANDS[5].c }].map((f) => (
          <button key={f.slug} onClick={() => pick(f.slug)} aria-pressed={filter === f.slug}
            className={`mono flex shrink-0 items-center gap-2 border px-4 py-2.5 text-[10.5px] transition ${filter === f.slug ? 'text-ink' : 'border-line-2 text-muted hover:text-paper'}`}
            style={filter === f.slug ? { background: f.c, borderColor: f.c } : undefined}>
            <span className="size-2 rounded-full" style={{ background: f.c }} />{f.label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {events.map((e, i) => (
            <motion.div key={e.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
              <EventPanel event={e} index={i} />
            </motion.div>
          ))}
        </AnimatePresence>
        {!events.length && <p className="border border-line p-8 text-muted">No hay fechas anunciadas de esta fiesta todavía. Seguila desde su página y te avisamos primero.</p>}
      </div>

      <section id="rrpp" className="rrpp-block mt-20">
        <SectionHead n="02" title="Comprá con un RRPP" eyebrow="Sin service charge" />
        <p className="mb-6 max-w-[56ch] text-[#C2D2E2]">Escribile por WhatsApp a cualquiera de nuestros RRPP oficiales y te ahorrás el service charge. Solo estos son los RRPP oficiales de Rave Parties Corp.</p>
        <RrppBlock />
      </section>

      <div className="mt-20">
        <SectionHead n="03" title="Ya pasaron" eyebrow="Recap · van al archivo" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {past.map((p) => {
            const b = brandBySlug(p.brand)
            return (
              <BrandScope key={p.id} brand={p.brand}>
                <Link to={`/fiesta/${p.brand}`} className="group block border border-line glow-hover">
                  <div className="relative aspect-[4/5] overflow-hidden bg-ink-2">
                    {p.art ? <img src={asset(p.art)} alt={`Flyer de ${p.name}`} className="h-full w-full object-contain opacity-70 grayscale transition group-hover:opacity-100 group-hover:grayscale-0" loading="lazy" />
                      : <div className="grid h-full place-items-center p-4 text-center"><span className="display text-2xl text-acc">{p.name}</span></div>}
                  </div>
                  <div className="p-3">
                    <div className="mono text-[10px] text-acc">{b.short} · {shortDate(new Date(p.date))} {new Date(p.date).getFullYear()}</div>
                    <div className="mt-1 text-sm font-semibold">{p.name}</div>
                    <div className="mono mt-1 text-[10px] text-muted">{num(p.attendance)} en la pista · {p.venue}</div>
                  </div>
                </Link>
              </BrandScope>
            )
          })}
        </div>
      </div>
    </div>
  )
}
