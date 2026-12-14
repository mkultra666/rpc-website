import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ChevronLeft, ChevronRight, LogIn, Play, X } from 'lucide-react'
import { useDemo } from '../store/demo'
import type { Step } from './steps'

/**
 * MODO PRESENTACIÓN — recorrido guiado. Los pasos están en ./steps.ts.
 */
const S = () => useDemo.getState()

/** Arranca el tour desde cero: sin sesión de raver ni del equipo. */
export function startTour() {
  S().logoutRaver()
  S().logoutAdmin()
  S().setTour(0)
}

export function TourButton({ steps, storageKey, staff = false }: { steps: Step[]; storageKey: string; staff?: boolean }) {
  const { tour } = useDemo()
  const [invite, setInvite] = useState(() => !localStorage.getItem(storageKey))
  const close = () => { localStorage.setItem(storageKey, '1'); setInvite(false) }
  if (tour !== null) return null
  return (
    <>
      <AnimatePresence>
        {invite && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={{ delay: 1.2 }}
            className="fixed right-4 bottom-[136px] sm:bottom-[76px] z-[91] w-[min(340px,calc(100vw-32px))] rounded-2xl border border-line-2 bg-ink-2/95 p-5 shadow-[0_20px_80px_-10px_rgba(0,0,0,.9)] backdrop-blur-xl" role="dialog" aria-label="Invitación al recorrido">
            <button onClick={close} aria-label="Cerrar" className="absolute top-3 right-3 text-muted hover:text-paper"><X size={16} /></button>
            <span className="text-[12px] text-muted">{staff ? 'App del equipo · demo' : 'RPC · demo'}</span>
            <div className="mt-1 text-xl leading-tight font-semibold">Hacé el tour</div>
            <p className="mt-2 text-sm text-muted">{staff ? 'La app interna de Javi, Caro, Isa y Jimmy' : 'Lo que ve la gente: portada, compra, cuenta y premios en la fiesta'}, en {steps.length} pasos.</p>
            <div className="mt-4 flex items-center gap-4">
              <button onClick={() => { close(); startTour() }} className="flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-[14px] font-medium text-ink"><Play size={12} fill="currentColor" /> Empezar el tour</button>
              <button onClick={close} className="text-[13px] text-muted hover:text-paper">Ahora no</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.05 }} onClick={() => { close(); startTour() }}
        className="fixed right-4 bottom-20 z-[90] flex sm:bottom-4 items-center gap-2 rounded-full border border-line-2 bg-ink-2/90 px-4 py-2.5 text-[13px] font-medium shadow-xl backdrop-blur-xl hover:bg-ink-2"
        aria-label="Empezar el tour de la demo">
        <Play size={11} fill="currentColor" /> Tour
      </motion.button>
    </>
  )
}

export function TourOverlay({ steps: STEPS }: { steps: Step[] }) {
  const { tour, setTour } = useDemo()
  const nav = useNavigate()
  const step = tour !== null ? STEPS[tour] : null

  useEffect(() => {
    if (!step) return
    step.prep?.()
    nav(step.to)
    let el: Element | null = null
    const t = setTimeout(() => {
      if (!step.focus) return
      el = document.querySelector(`[data-tour="${step.focus}"]`)
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('tour-focus') }
    }, 700)
    return () => { clearTimeout(t); el?.classList.remove('tour-focus') }
  }, [tour])

  // pasos de login: cuando la persona toca el botón, el tour sigue solo
  const raverIn = useDemo((s) => s.raverIn)
  const role = useDemo((s) => s.role)
  useEffect(() => {
    if (tour === null || !step?.waitFor || !step.waitFor()) return
    const t = setTimeout(() => setTour(Math.min(STEPS.length - 1, tour + 1)), 900)
    return () => clearTimeout(t)
  }, [raverIn, role, tour])

  useEffect(() => {
    if (tour === null) return
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,select')) return
      if (e.key === 'ArrowRight') setTour(Math.min(STEPS.length - 1, tour + 1))
      if (e.key === 'ArrowLeft') setTour(Math.max(0, tour - 1))
      if (e.key === 'Escape') setTour(null)
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [tour, setTour])

  return (
    <AnimatePresence>
      {step && tour !== null && (
        <motion.div key="tour" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
          className="fixed bottom-3 left-1/2 z-[350] w-[min(520px,calc(100vw-20px))] -translate-x-1/2 overflow-hidden rounded-2xl border border-line-2 bg-ink-2/95 shadow-[0_20px_80px_-10px_rgba(0,0,0,.9)] backdrop-blur-xl" role="dialog" aria-label="Tour de la demo">
          <div className="h-0.5 bg-white/10"><motion.div className="h-full bg-paper" animate={{ width: `${((tour + 1) / STEPS.length) * 100}%` }} /></div>
          <div className="p-4 sm:p-5">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[12px] text-muted">Tour · {tour + 1} de {STEPS.length}</span>
              <button onClick={() => setTour(null)} aria-label="Cerrar tour" className="text-muted hover:text-paper"><X size={16} /></button>
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={tour} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                <div className="text-xl font-semibold tracking-tight">{step.title}</div>
                <p className="mt-1 text-[14px] leading-relaxed text-muted">{step.text}</p>
                {step.waitFor && <p className="mt-2 flex items-center gap-1.5 text-[13px] text-paper"><LogIn size={13} /> Tocá el botón resaltado y seguimos solos</p>}
                {step.link && <a href={step.link.href} onClick={() => setTour(null)} className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-line-2 px-3.5 py-2 text-[13px] hover:bg-white/5">{step.link.label} <ArrowUpRight size={14} /></a>}
              </motion.div>
            </AnimatePresence>
            <div className="mt-4 flex items-center justify-between gap-2">
              <button disabled={tour === 0} onClick={() => setTour(tour - 1)} className="flex items-center gap-1 text-[13px] text-muted hover:text-paper disabled:opacity-30"><ChevronLeft size={14} /> Atrás</button>
              <div className="hidden gap-1 sm:flex">{STEPS.map((_, i) => <button key={i} onClick={() => setTour(i)} aria-label={`Paso ${i + 1}`} className={`h-1.5 rounded-full transition-all ${i === tour ? 'w-5 bg-paper' : 'w-1.5 bg-white/20'}`} />)}</div>
              {tour < STEPS.length - 1
                ? <button onClick={() => setTour(tour + 1)} className="flex items-center gap-1 rounded-full bg-paper px-4 py-2 text-[13px] font-medium text-ink">Siguiente <ChevronRight size={14} /></button>
                : <button onClick={() => { setTour(null); nav(STEPS[0].to) }} className="rounded-full bg-paper px-4 py-2 text-[13px] font-medium text-ink">Terminar</button>}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
