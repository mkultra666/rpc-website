import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react'
import { useDemo } from '../store/demo'

/**
 * MODO PRESENTACIÓN — recorrido guiado para mostrarle la demo a los socios.
 * Cada paso navega, prepara el estado (login, evento, rol) y resalta un bloque.
 */
interface Step { to: string; title: string; text: string; focus?: string; prep?: () => void }

const S = () => useDemo.getState()

export const STEPS: Step[] = [
  { to: '/', title: 'La pista', text: 'Treinta años de pista. Así llega el público desde Instagram: el flyer, la cuenta regresiva y un botón para comprar.', focus: 'hero-cta', prep: () => S().logoutRaver() },
  { to: '/primera-vez', title: '¿Primera vez?', text: 'Para el que nunca vino: qué es el psytrance, cómo es una noche y qué fiesta es para vos, en tres preguntas.' },
  { to: '/evento/tr-ene27', title: 'La ficha', text: 'Tandas en vivo: quedan pocas, el número baja solo y cada compra aparece acá. Lineup con preview del set.', focus: 'tiers' },
  { to: '/checkout/tr-ene27?tier=gral-1&qty=2', title: 'La compra', text: 'Dos pasos. Entradas nominales, cero cargo por servicio y el QR de cada amigo por WhatsApp.' },
  { to: '/tribu', title: 'La billetera', text: 'El QR vive en el celu y funciona sin señal. Nada de capturas ni reventas truchas.', focus: 'wallet', prep: () => S().loginRaver() },
  { to: '/tribu/pasaporte', title: 'El pasaporte', text: 'Un sello por noche, logros y niveles. Tocá "Escanear sello demo" en Get Out of the City.', focus: 'unlock-stamp', prep: () => S().loginRaver() },
  { to: '/backstage', title: 'El backstage', text: 'Cuatro roles, los mismos datos. Dirección ve todo; cada socio ve lo suyo.', focus: 'alerts', prep: () => { S().loginAdmin('direccion'); S().setEvent('magic-feb27') } },
  { to: '/backstage/ventas', title: 'Ventas', text: 'Magic contra la edición anterior, pronóstico de sold out y cuándo abrir la 2ª tanda. Todo se mueve en vivo.', focus: 'curve', prep: () => { S().loginAdmin('direccion'); S().setEvent('magic-feb27') } },
  { to: '/backstage/ezpost', title: 'ezpost', text: 'Tocá "Generar campaña": flyer, historia, copy, reel y WhatsApp con el manual de marca, en segundos.', focus: 'ezpost-generate', prep: () => { S().loginAdmin('direccion'); S().setEvent('temple-mar27') } },
  { to: '/backstage/produccion', title: 'Producción', text: 'Cada fecha es un proyecto de −60 a −1. Lo atrasado se marca en rojo y se avisa por WhatsApp.', focus: 'kanban', prep: () => { S().loginAdmin('direccion'); S().setEvent('magic-feb27') } },
  { to: '/backstage/puerta', title: 'La puerta', text: 'La noche: escaneá y la pantalla se pone verde, amarilla o roja. Funciona sin conexión.', focus: 'door', prep: () => { S().loginAdmin('direccion'); S().setEvent('tr-ene27') } },
]

export function TourButton() {
  const { tour, setTour } = useDemo()
  if (tour !== null) return null
  return (
    <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.05 }} onClick={() => setTour(0)}
      className="mono fixed right-4 bottom-[74px] z-[90] flex items-center gap-2 rounded-full border border-line-2 bg-ink-2/90 px-4 py-2.5 text-[10.5px] font-semibold tracking-[.16em] uppercase shadow-xl backdrop-blur-xl hover:border-acc"
      aria-label="Empezar el tour de la demo">
      <Play size={12} fill="currentColor" className="text-acc" /> Tour
    </motion.button>
  )
}

export function TourOverlay() {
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
          className="fixed bottom-[70px] left-1/2 z-[350] w-[min(560px,calc(100vw-20px))] -translate-x-1/2 border border-acc bg-ink-2/95 shadow-[0_20px_80px_-10px_rgba(0,0,0,.9)] backdrop-blur-xl" role="dialog" aria-label="Tour de la demo">
          <div className="h-1 bg-white/10"><motion.div className="h-full bg-acc" animate={{ width: `${((tour + 1) / STEPS.length) * 100}%` }} /></div>
          <div className="p-4 sm:p-5">
            <div className="mb-1 flex items-center justify-between">
              <span className="mono text-[10px] tracking-[.18em] text-acc uppercase">Tour · {tour + 1} / {STEPS.length}</span>
              <button onClick={() => setTour(null)} aria-label="Cerrar tour" className="text-muted hover:text-paper"><X size={16} /></button>
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={tour} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                <div className="text-2xl font-black tracking-tight uppercase">{step.title}</div>
                <p className="mt-1 text-sm text-[#C2D2E2]">{step.text}</p>
              </motion.div>
            </AnimatePresence>
            <div className="mt-4 flex items-center justify-between gap-2">
              <button disabled={tour === 0} onClick={() => setTour(tour - 1)} className="mono flex items-center gap-1 text-[10.5px] tracking-[.14em] text-muted uppercase hover:text-paper disabled:opacity-30"><ChevronLeft size={14} /> Atrás</button>
              <div className="hidden gap-1 sm:flex">{STEPS.map((_, i) => <button key={i} onClick={() => setTour(i)} aria-label={`Paso ${i + 1}`} className={`h-1.5 rounded-full transition-all ${i === tour ? 'w-5 bg-acc' : 'w-1.5 bg-white/25'}`} />)}</div>
              {tour < STEPS.length - 1
                ? <button onClick={() => setTour(tour + 1)} className="mono flex items-center gap-1 bg-acc px-4 py-2 text-[10.5px] font-semibold tracking-[.14em] text-ink uppercase">Siguiente <ChevronRight size={14} /></button>
                : <button onClick={() => { setTour(null); nav('/') }} className="mono bg-acc px-4 py-2 text-[10.5px] font-semibold tracking-[.14em] text-ink uppercase">Terminar</button>}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
