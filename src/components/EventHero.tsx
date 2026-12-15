import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, CalendarDays, ChevronLeft, ChevronRight, MapPin, Ticket } from 'lucide-react'
import { Btn } from './ui'
import { asset } from '../lib/assets'
import { eventFile, type RealEvent } from '../data/realEvents'
import './event-hero.css'

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))

/** Variables de color de una fecha (salen de su flyer), para el hero y la landing. */
export function eventTheme(e: RealEvent): CSSProperties {
  const t = e.theme
  const rgb = (h: string) => hex(h).join(' ')
  return {
    '--ev': t.accent, '--ev-rgb': rgb(t.accent), '--ev-rgb-c': hex(t.accent).join(','), '--ev-soft': t.soft,
    '--ev-bg': t.bg, '--ev-panel': t.panel, '--ev-panel2': t.panel2, '--ev-card': t.card,
    '--ev-deep-rgb': rgb(t.deep), '--ev-hero-rgb': rgb(t.hero), '--ev-shade-rgb': rgb(t.shade),
  } as CSSProperties
}

/** El hero de una fecha real. Mismo armado y proporción para todas: en la portada lleva a su landing, en la landing compra. */
export function EventHero({ event: e, landing = false, priority = true }: { event: RealEvent; landing?: boolean; priority?: boolean }) {
  const f = (n: string) => asset(n.includes('/') ? n : eventFile(e, n))
  const h = e.hero
  return (
    <section className={`ev-hero ${h.align === 'right' ? 'is-right' : ''} ${h.center ? 'is-centered' : ''} ${h.portrait ? 'has-portrait' : 'is-photo'}`} style={eventTheme(e)} aria-labelledby={`t-${e.id}`}>
      <div className="ev-stage" style={{ '--bg-pos': h.bgPosition ?? 'center', '--bg-pos-m': h.bgPositionMobile ?? h.bgPosition ?? 'center' } as CSSProperties}>
        <img className="ev-landscape" src={f(h.bg)} alt="" fetchPriority={priority ? 'high' : 'auto'} />
        <div className="ev-shade" />
        <div className="ev-copy">
          {h.brandMark && (
            <div className="ev-brandmarks">
              <img className="ev-brandmark" src={f(h.brandMark.src)} alt={h.brandMark.alt} width={h.brandMark.w} height={h.brandMark.h} />
              {h.brandMark2 && <img className="ev-brandmark2" src={f(h.brandMark2.src)} alt={h.brandMark2.alt} width={h.brandMark2.w} height={h.brandMark2.h} />}
            </div>
          )}
          {h.edition && <div className="ev-edition">{h.edition[0]} <span>{h.edition[1]}</span></div>}
          {h.preMark && <img className="ev-premark" src={f(h.preMark.src)} alt={h.preMark.alt} width={h.preMark.w} height={h.preMark.h} />}
          <h1 id={`t-${e.id}`}><img src={f(h.mark.src)} alt={h.mark.alt} width={h.mark.w} height={h.mark.h} /></h1>
          {h.markSub?.text && <p className="ev-international">{h.markSub.text}</p>}
          {h.markSub?.img && <img className="ev-marksub" src={f(h.markSub.img.src)} alt={h.markSub.img.alt} width={h.markSub.img.w} height={h.markSub.img.h} />}
          {h.center && h.extraMarks && <div className="ev-extra-marks">{h.extraMarks.map((m) => <img key={m.src} src={f(m.src)} alt={m.alt} width={m.w} height={m.h} />)}</div>}
          <div className="ev-artist-name">
            <span className="ev-confirmed"><i /><span>{h.tag}</span></span>
            {h.artistLogo && (
              <div className="ev-artist-logo">
                <img src={f(h.artistLogo.src)} alt={h.artistLogo.alt} width={h.artistLogo.w} height={h.artistLogo.h} />
                {h.artistLogo.flag && <span className="ev-artist-flag" role="img" aria-label={h.artistLogo.flag[1]}>{h.artistLogo.flag[0]}</span>}
              </div>
            )}
            {!h.center && h.extraMarks && <div className="ev-extra-marks">{h.extraMarks.map((m) => <img key={m.src} src={f(m.src)} alt={m.alt} width={m.w} height={m.h} />)}</div>}
          </div>
        </div>
        {h.portrait && <img className="ev-portrait" src={f(h.portrait.src)} alt={h.portrait.alt} width={h.portrait.w} height={h.portrait.h} fetchPriority={priority ? 'high' : 'auto'} />}
        <div className="ev-bottom-shade" />
        {h.more && <span className="ev-more">{h.more}</span>}
        <div className="ev-details" data-tour={priority ? 'hero-cta' : undefined}>
          <div className="ev-date"><CalendarDays size={20} /><div><span>{h.dateCaption}</span><strong>{h.dateBig[0]} <b>{h.dateBig[1]}</b></strong></div></div>
          <div className="ev-venue"><MapPin size={20} /><div><strong>{e.venue}</strong><span>{h.venueLine}</span></div></div>
          {landing
            ? <Btn size="lg" href={e.ticketsUrl} icon={<Ticket size={17} />}>Comprar entradas</Btn>
            : <Btn size="lg" to={`/evento/${e.id}`} icon={<ArrowUpRight size={17} />}>Ver landing del evento</Btn>}
        </div>
      </div>
    </section>
  )
}

/** Portada: las fechas reales pasan como slides (solas cada 7 s, con puntos, flechas y deslizando). */
export function HeroSlider({ events }: { events: RealEvent[] }) {
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const [paused, setPaused] = useState(false)
  const [moved, setMoved] = useState(false)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const reduce = useRef(typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  const n = events.length
  const go = useCallback((to: number, d = to > i ? 1 : -1) => { setDir(d); setMoved(true); setI(((to % n) + n) % n) }, [i, n])
  useEffect(() => {
    if (n < 2 || paused || reduce.current) return
    const t = window.setTimeout(() => go(i + 1, 1), 7000)
    return () => window.clearTimeout(t)
  }, [i, paused, n, go])
  const e = events[i]
  if (!e) return null
  return (
    <div className="ev-slider"
      // deslizar el dedo cambia de fecha, sin arrastrar nada de costado
      onTouchStart={(ev) => { touch.current = { x: ev.touches[0].clientX, y: ev.touches[0].clientY } }}
      onTouchEnd={(ev) => {
        const t = touch.current; touch.current = null
        if (!t || n < 2) return
        const dx = ev.changedTouches[0].clientX - t.x, dy = ev.changedTouches[0].clientY - t.y
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? i + 1 : i - 1, dx < 0 ? 1 : -1)
      }}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)}
      role="region" aria-roledescription="carrusel" aria-label="Próximas fechas">
      <AnimatePresence initial={false} custom={dir} mode="popLayout">
        <motion.div key={e.id} custom={dir} className="ev-slide"
          variants={reduce.current ? { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } } : {
            // la nueva fecha entra con un barrido que tapa a la anterior; la anterior se oscurece y se aleja
            enter: (d: number) => ({ clipPath: d > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)', zIndex: 2 }),
            center: { clipPath: 'inset(0 0 0 0%)', zIndex: 2, scale: 1, filter: 'brightness(1)', transition: { duration: 1.15, ease: [0.77, 0, 0.18, 1] } },
            exit: (d: number) => ({ zIndex: 1, scale: 0.94, x: d * -80, filter: 'brightness(0.35)', transition: { duration: 1.15, ease: [0.77, 0, 0.18, 1] } }),
          }}
          initial="enter" animate="center" exit="exit"
          aria-roledescription="slide" aria-label={`${i + 1} de ${n}: ${e.name}`}>
          <EventHero event={e} priority={i === 0} />
          {moved && !reduce.current && <span className={`ev-wipe-edge ${dir < 0 ? 'is-back' : ''}`} aria-hidden />}
        </motion.div>
      </AnimatePresence>
      {n > 1 && (
        <div className="ev-slider-nav" style={eventTheme(e)}>
          <button onClick={() => go(i - 1, -1)} aria-label="Fecha anterior"><ChevronLeft size={18} /></button>
          <div className="ev-slider-dots">
            {events.map((x, k) => <button key={x.id} onClick={() => go(k)} aria-label={`Ver ${x.name}`} aria-current={k === i} className={k === i ? 'is-on' : ''}><span style={k === i && !paused && !reduce.current ? { animationDuration: '7s' } : undefined} /></button>)}
          </div>
          <button onClick={() => go(i + 1, 1)} aria-label="Fecha siguiente"><ChevronRight size={18} /></button>
        </div>
      )}
    </div>
  )
}
