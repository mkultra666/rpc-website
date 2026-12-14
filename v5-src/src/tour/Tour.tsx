import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, LogIn, Play, X } from 'lucide-react'
import { useDemo } from '../store/demo'
import { POOLS, PRIZES, prizeCode } from '../data/live'
import { RAVER } from '../data/raver'

/**
 * MODO PRESENTACIÓN — recorrido guiado para mostrarle la demo a los socios.
 * Cada paso navega, prepara el estado (login, evento, rol) y resalta un bloque.
 */
interface Step {
  to: string
  title: string
  text: string
  focus?: string
  prep?: () => void
  /** paso de login: el tour espera que la persona toque el botón y avanza solo */
  waitFor?: () => boolean
}

const S = () => useDemo.getState()

export const STEPS: Step[] = [
  { to: '/', title: 'La pista', text: 'Treinta años de pista. Así llega el público desde Instagram: el flyer, la cuenta regresiva y un botón para comprar.', focus: 'hero-cta' },
  { to: '/primera-vez', title: '¿Primera vez?', text: 'Para el que nunca vino: qué es el psytrance, cómo es una noche y qué fiesta es para vos, en tres preguntas.' },
  { to: '/evento/tr-ene27', title: 'La ficha', text: 'Tandas en vivo: quedan pocas, el número baja solo y cada compra aparece acá. Lineup con preview del set.', focus: 'tiers' },
  { to: '/checkout/tr-ene27?tier=gral-1&qty=2', title: 'La compra', text: 'Dos pasos. Entradas nominales, cero cargo por servicio y el QR de cada amigo por WhatsApp.' },
  { to: '/tribu', title: 'Entrá a la tribu', text: 'Así entra el raver: sin contraseña, con link al mail, Google o código por WhatsApp. Tocá "Entrar como raver demo".', focus: 'raver-demo', prep: () => S().logoutRaver(), waitFor: () => S().raverIn },
  { to: '/tribu', title: 'La billetera', text: 'El QR vive en el celu y funciona sin señal. Nada de capturas ni reventas truchas.', focus: 'wallet', prep: () => { if (!S().raverIn) S().loginRaver() } },
  { to: '/tribu/pasaporte', title: 'El pasaporte', text: 'Un sello por noche, logros y niveles. Tocá "Escanear sello demo" en Get Out of the City.', focus: 'unlock-stamp', prep: () => { if (!S().raverIn) S().loginRaver() } },
  { to: '/backstage', title: 'Entrá al backstage', text: 'El panel interno de los cuatro socios. Cada rol ve lo suyo. Tocá "Dirección", que ve todo.', focus: 'login-direccion', prep: () => S().logoutAdmin(), waitFor: () => S().role !== null },
  { to: '/backstage', title: 'El backstage', text: 'Cuatro roles, los mismos datos. Alertas, las seis fechas y la actividad del equipo en vivo.', focus: 'alerts', prep: () => { if (!S().role) S().loginAdmin('direccion'); S().setEvent('magic-feb27') } },
  { to: '/backstage/ventas', title: 'Ventas', text: 'Magic contra la edición anterior, pronóstico de sold out y cuándo abrir la 2ª tanda. Todo se mueve en vivo.', focus: 'curve', prep: () => { S().loginAdmin('direccion'); S().setEvent('magic-feb27') } },
  { to: '/backstage/ezpost', title: 'ezpost', text: 'Tocá "Generar campaña": flyer, historia, copy, reel y WhatsApp con el manual de marca, en segundos.', focus: 'ezpost-generate', prep: () => { S().loginAdmin('direccion'); S().setEvent('temple-mar27') } },
  { to: '/backstage/produccion', title: 'Producción', text: 'Cada fecha es un proyecto de −60 a −1. Lo atrasado se marca en rojo y se avisa por WhatsApp.', focus: 'kanban', prep: () => { S().loginAdmin('direccion'); S().setEvent('magic-feb27') } },
  { to: '/backstage/puerta', title: 'La puerta', text: 'La noche: escaneá y la pantalla se pone verde, amarilla o roja. Funciona sin conexión.', focus: 'door', prep: () => { S().loginAdmin('direccion'); S().setEvent('tr-ene27') } },
  { to: '/backstage/envivo', title: 'Sorteo en vivo', text: 'En plena fiesta, un premio al celu de los que ya entraron. Tocá "Sortear y avisar": una cerveza entre los 25 más fieles. Mirá el celu de Martina.', focus: 'raffle-go', prep: () => { if (!S().role) S().loginAdmin('direccion'); S().setEvent('tr-ene27') } },
  { to: '/tribu', title: 'Le llegó a Martina', text: 'Le vibra el celu, toca el aviso y el premio está en su billetera con un QR para la barra. Con RPC instalada como app, le llega aunque tenga el celu en el bolsillo.', focus: 'prizes', prep: ensurePrize },
]

/** Si en el paso anterior no se sorteó nada, el tour deja un premio de ejemplo. */
function ensurePrize() {
  if (!S().raverIn) S().loginRaver()
  if (S().inbox.some((p) => p.kind === 'premio')) return
  const pr = PRIZES[0]
  const body = pr.body.replace('{n}', '25')
  S().sendLive(
    { kind: 'sorteo', eventId: 'tr-ene27', title: `${pr.emoji} ${pr.item}`, audience: POOLS[0].label, reach: 1, winners: [RAVER.name] },
    { kind: 'premio', eventId: 'tr-ene27', title: pr.title, body, prize: { item: pr.item, emoji: pr.emoji, where: pr.where, code: prizeCode() } },
  )
}

/** Arranca el tour desde cero: sin sesión de raver ni de backstage. */
export function startTour() {
  S().logoutRaver()
  S().logoutAdmin()
  S().setTour(0)
}

const INVITE_KEY = 'rpc-os-tour-invite'

export function TourButton() {
  const { tour } = useDemo()
  const [invite, setInvite] = useState(() => !localStorage.getItem(INVITE_KEY))
  const close = () => { localStorage.setItem(INVITE_KEY, '1'); setInvite(false) }
  if (tour !== null) return null
  return (
    <>
      <AnimatePresence>
        {invite && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={{ delay: 1.2 }}
            className="fixed right-4 bottom-[126px] z-[91] w-[min(340px,calc(100vw-32px))] border border-acc bg-ink-2/95 p-5 shadow-[0_20px_80px_-10px_rgba(0,0,0,.9)] backdrop-blur-xl" role="dialog" aria-label="Invitación al recorrido">
            <button onClick={close} aria-label="Cerrar" className="absolute top-3 right-3 text-muted hover:text-paper"><X size={16} /></button>
            <span className="mono text-[10px] tracking-[.18em] text-acc uppercase">RPC OS · demo</span>
            <div className="mt-1 text-xl leading-tight font-black uppercase">¿Primera vez acá?</div>
            <p className="mt-2 text-sm text-[#C2D2E2]">Hacé el recorrido guiado: el sitio público, la cuenta del raver y el backstage de los socios, en {STEPS.length} pasos.</p>
            <div className="mt-4 flex items-center gap-3">
              <button onClick={() => { close(); startTour() }} className="mono flex items-center gap-2 bg-acc px-4 py-2.5 text-[10.5px] font-semibold tracking-[.14em] text-ink uppercase"><Play size={12} fill="currentColor" /> Empezar el tour</button>
              <button onClick={close} className="mono text-[10.5px] tracking-[.14em] text-muted uppercase hover:text-paper">Ahora no</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.05 }} onClick={() => { close(); startTour() }}
        className="mono fixed right-4 bottom-[74px] z-[90] flex items-center gap-2 rounded-full border border-line-2 bg-ink-2/90 px-4 py-2.5 text-[10.5px] font-semibold tracking-[.16em] uppercase shadow-xl backdrop-blur-xl hover:border-acc"
        aria-label="Empezar el tour de la demo">
        <Play size={12} fill="currentColor" className="text-acc" /> Tour guiado
      </motion.button>
    </>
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
                {step.waitFor && <p className="mono mt-2 flex items-center gap-1.5 text-[10.5px] tracking-[.12em] text-acc uppercase"><LogIn size={12} /> Tocá el botón resaltado y seguimos solos</p>}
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
