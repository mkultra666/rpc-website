import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { BRANDS, PARTY_BRANDS, type BrandSlug } from '../../data/brands'
import { EventPanel } from '../../components/EventPanel'
import { SectionHead } from '../../components/ui'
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
  const pick = (f: BrandSlug | 'all') => { setFilter(f); setParams(f === 'all' ? {} : { marca: f }, { replace: true }) }

  return (
    <div className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-14">
      <SectionHead n="01" title="Comprá tus tickets" eyebrow={`${events.length} ${events.length === 1 ? 'fecha a la venta' : 'fechas a la venta'}`} />
      <IgBanner className="mb-8" text="Seguinos: ahí anunciamos cada fecha, las preventas y los cambios de tanda." />
      <div className="no-scrollbar -mx-[clamp(14px,4vw,56px)] mb-8 flex gap-2 overflow-x-auto px-[clamp(14px,4vw,56px)]" role="group" aria-label="Filtrar por fiesta">
        {[{ slug: 'all' as const, label: 'Todas', c: '#F7FBFF' }, ...[...PARTY_BRANDS, BRANDS[5]].filter((b) => upcoming().some((e) => e.brand === b.slug)).map((b) => ({ slug: b.slug, label: b.short, c: b.c }))].map((f) => (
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
    </div>
  )
}
