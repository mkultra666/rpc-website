import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { EventPanel } from '../../components/EventPanel'
import { SectionHead } from '../../components/ui'
import { upcoming } from '../../store/demo'
import { RrppBlock } from '../../components/Rrpp'

export default function Agenda() {
  const loc = useLocation()
  useEffect(() => {
    if ((loc.state as { rrpp?: boolean } | null)?.rrpp) setTimeout(() => document.getElementById('rrpp')?.scrollIntoView({ block: 'start' }), 300)
  }, [loc.state])
  const events = upcoming()

  return (
    <div className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-14">
      <SectionHead n="01" title="Comprá tus tickets" eyebrow={`${events.length} ${events.length === 1 ? 'fecha a la venta' : 'fechas a la venta'}`} />
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {events.map((e, i) => (
            <motion.div key={e.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }}>
              <EventPanel event={e} index={i} />
            </motion.div>
          ))}
        </AnimatePresence>
        {!events.length && <p className="border border-line p-8 text-muted">No hay fechas a la venta en este momento. Seguinos en Instagram y enterate primero.</p>}
      </div>

      <section id="rrpp" className="rrpp-block mt-20">
        <SectionHead n="02" title="Comprá con un RRPP" eyebrow="Sin service charge" />
        <p className="mb-6 max-w-[56ch] text-[#C2D2E2]">Escribile por WhatsApp a cualquiera de nuestros RRPP oficiales y te ahorrás el service charge. Solo estos son los RRPP oficiales de Rave Parties Corp.</p>
        <RrppBlock />
      </section>
    </div>
  )
}
