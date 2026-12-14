import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { asset } from '../lib/assets'

const easeOut = [0.16, 1, 0.3, 1] as const

/** El video pesa: se carga recién cuando aparece en pantalla. */
function PistaVideo() {
  const ref = useRef<HTMLVideoElement>(null)
  const [src, setSrc] = useState<string | undefined>()
  useEffect(() => {
    const v = ref.current
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSrc(asset('web/javi-pista.mp4')); v.play().catch(() => {}) } else v.pause()
    }, { threshold: 0.2 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  useEffect(() => { if (src) ref.current?.play().catch(() => {}) }, [src])
  return <video ref={ref} src={src} poster={asset('javicumple26-800x380jpg.jpg')} muted loop playsInline preload="none" className="absolute inset-0 h-full w-full object-cover" />
}

/** Bloque "+30 años en la escena" con el video de la pista de fondo. Vive en la página de Historia, sin números. */
export function PistaBlock() {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <PistaVideo />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/20" />
      <div className="relative mx-auto flex min-h-[70svh] max-w-[1400px] flex-col justify-center px-[clamp(16px,4vw,56px)] py-20">
        <span className="eyebrow text-acc2!">La pista</span>
        <motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: easeOut }}
          className="display mt-5 max-w-[14ch] text-[clamp(44px,7.5vw,112px)]">+30 años <span className="chrome-text">en la escena.</span></motion.h2>
        <p className="mt-6 max-w-[52ch] text-[#C2D2E2]">Más de treinta años armando pistas, rituales y recuerdos. De la primera Magic en Niceto Club en el 2000 a Infected Mushroom en Groove. Y en 2027, vamos por más.</p>
      </div>
    </section>
  )
}
