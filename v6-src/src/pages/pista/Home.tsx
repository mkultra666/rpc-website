import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, ArrowUpRight, BellRing, MapPin, Ticket, WifiOff } from 'lucide-react'
import { PARTY_BRANDS, brandBySlug, brandFullName } from '../../data/brands'
import type { RpcEvent } from '../../data/events'
import { BrandMark, BrandScope } from '../../components/brand'
import { Btn } from '../../components/ui'
import { Countdown, Phone } from '../../components/widgets'
import { asset, rootFile } from '../../lib/assets'
import { longDate, money, num } from '../../lib/format'
import { activeTier, fromPrice, nextEvent, upcoming, useEventTiers } from '../../store/demo'

const MES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']
const easeOut = [0.16, 1, 0.3, 1] as const

// ---------- 1. hero: Rave Parties Corp + la próxima fecha ----------

/** Cabeza del alien en alta (LOGO RPC.png tiene el alien a la izquierda y aire a la derecha). */
function Alien({ className = '' }: { className?: string }) {
  return (
    <div className={`relative aspect-[420/580] overflow-hidden ${className}`} aria-hidden>
      <img src={asset("LOGO RPC.png")} alt="" className="absolute" style={{ top: "-13.8%", left: "-38.1%", width: "293.8%", maxWidth: "none" }} />
    </div>
  )
}

function NextCard({ event }: { event: RpcEvent }) {
  const tiers = useEventTiers(event.id)
  const b = brandBySlug(event.brand)
  const d = new Date(event.date)
  const t = activeTier(tiers)
  const left = t ? t.stock - t.sold : 0
  const from = fromPrice(tiers)
  return (
    <BrandScope brand={event.brand}>
      <div className="relative" data-tour="hero-cta">
        <div className="absolute -inset-6 -z-10 bg-[rgba(var(--acc-rgb),.28)] blur-3xl" />
        <div className="border border-line-2 bg-ink-2/85 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <span className="label flex items-center gap-2 text-[10px]! text-acc"><span className="pulse-dot" /> Próxima fecha</span>
            <span className="label text-[9.5px]! text-muted">{b.short}</span>
          </div>
          <Link to={`/evento/${event.id}`} className="group block overflow-hidden" aria-label={`Ver ${event.name}`}>
            <img src={asset(event.art!)} alt={`Flyer de ${event.name}`} className="block aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
          </Link>
          <div className="space-y-4 p-4">
            <div>
              <div className="text-2xl leading-none font-black uppercase tracking-tight">{event.name}</div>
              <div className="mono mt-1.5 text-[11px] text-muted first-letter:uppercase">{longDate(d).replace(/ de \d{4}$/, '')} · {event.hours} · {event.venue}</div>
            </div>
            <Countdown target={d} small />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Btn to={`/evento/${event.id}`} icon={<Ticket size={14} />}>Comprar entradas</Btn>
              <span className="mono text-[11px] text-muted">{from !== Infinity && <>desde <b className="text-paper">{money(from)}</b></>}{t && left <= 60 && <><br /><span className="text-warn">quedan {num(left)} {t.name}</span></>}</span>
            </div>
          </div>
        </div>
      </div>
    </BrandScope>
  )
}

function Hero({ event }: { event: RpcEvent }) {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 90])
  return (
    <section ref={ref} className="relative isolate overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_25%_40%,rgba(22,139,255,.22),transparent_55%)]" />
      <div className="mx-auto grid min-h-[calc(100svh-64px)] max-w-[1400px] items-center gap-12 px-[clamp(16px,4vw,56px)] py-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,.65fr)] lg:gap-14">
        <div>
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="eyebrow block text-acc2!">Since 1996 · Buenos Aires</motion.span>
          <div className="mt-5 flex items-center gap-[clamp(14px,2.4vw,36px)]">
            <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1, ease: easeOut }} style={{ y }} className="shrink-0">
              <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}>
                <Alien className="w-[clamp(76px,11vw,180px)] drop-shadow-[0_0_50px_rgba(22,139,255,.65)]" />
              </motion.div>
            </motion.div>
            <motion.h1 initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: 0.15, ease: easeOut }}
              className="display text-[clamp(44px,7vw,116px)] [text-shadow:0_0_60px_rgba(22,139,255,.3)]">
              Rave<br />Parties<br /><span className="chrome-text">Corp</span>
            </motion.h1>
          </div>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7, ease: easeOut }} className="mt-7 text-[clamp(20px,2.1vw,28px)] font-black uppercase tracking-tight">
            No seguimos la escena. <span className="text-acc">La hacemos.</span>
          </motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }} className="mt-4 max-w-[52ch] text-[#C2D2E2]">
            Treinta años haciendo fiestas de música electrónica en Buenos Aires. Cinco fiestas, la misma pista: Psychedelic Temple, Magic, Get Out of the City, Javier Bússola Open to Close y Trance Resistance.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="mt-8 flex flex-wrap gap-3">
            <Btn to="/agenda" size="lg">Ver la agenda</Btn>
            <Btn to="/historia" size="lg" variant="ghost">30 años</Btn>
          </motion.div>
        </div>

        <motion.div className="mx-auto w-full max-w-[360px]" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.25, ease: easeOut }}>
          <NextCard event={event} />
        </motion.div>
      </div>
    </section>
  )
}

// ---------- 2. cinta con todas las fechas ----------

function Ticker({ events }: { events: RpcEvent[] }) {
  const items = events.map((e) => { const d = new Date(e.date); return `${e.name} · ${d.getDate()} ${MES[d.getMonth()]} · ${e.venue}` })
  const row = [...items, ...items, ...items]
  return (
    <div className="marquee -rotate-1 border-y border-ink bg-lime py-3 text-ink" aria-label="Próximas fechas">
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
              <div className="mt-1 truncate text-xl leading-tight font-black uppercase tracking-tight">{event.name}</div>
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

// ---------- 4. la pista en video ----------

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

function Pista() {
  const stats: [string, string][] = [['1996', 'Desde'], ['30', 'Años'], ['5', 'Fiestas'], ['+28', 'Ediciones']]
  return (
    <section className="relative isolate my-24 overflow-hidden border-y border-line">
      <PistaVideo />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/20" />
      <div className="relative mx-auto flex min-h-[70svh] max-w-[1400px] flex-col justify-center px-[clamp(16px,4vw,56px)] py-20">
        <span className="eyebrow text-acc2!">La pista</span>
        <motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: easeOut }}
          className="display mt-5 max-w-[14ch] text-[clamp(44px,7.5vw,112px)]">Treinta años <span className="chrome-text">de pista.</span></motion.h2>
        <p className="mt-6 max-w-[52ch] text-[#C2D2E2]">Treinta años armando pistas, rituales y recuerdos. De la primera Magic en Niceto Club en el 2000 a Infected Mushroom en Groove.</p>
        <div className="mt-10 grid max-w-3xl grid-cols-2 gap-px bg-line sm:grid-cols-4">
          {stats.map(([v, l]) => <div key={l} className="bg-ink/80 p-5 backdrop-blur"><div className="text-[clamp(32px,4vw,52px)] leading-none font-black">{v}</div><div className="eyebrow mt-2">{l}</div></div>)}
        </div>
        <div className="mt-8"><Btn to="/historia" variant="ghost">La historia</Btn></div>
      </div>
    </section>
  )
}

// ---------- 5. las cinco fiestas ----------

function Fiestas() {
  return (
    <section className="mx-auto max-w-[1400px] px-[clamp(16px,4vw,56px)]">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 className="display text-[clamp(40px,6vw,84px)]">Cinco fiestas</h2>
        <Link to="/fiestas" className="label flex items-center gap-1.5 text-muted hover:text-paper">Conocelas <ArrowRight size={13} /></Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {PARTY_BRANDS.map((b, i) => (
          <BrandScope key={b.slug} brand={b.slug}>
            <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06, duration: 0.7, ease: easeOut }}>
              <Link to={`/fiesta/${b.slug}`} className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden border border-line bg-ink-2/70 p-5 glow-hover">
                <div className="absolute inset-0 -z-0 opacity-0 transition duration-500 group-hover:opacity-100" style={{ background: 'radial-gradient(circle at 50% 0%, rgba(var(--acc-rgb),.25), transparent 70%)' }} />
                <div className="relative flex h-16 items-center"><BrandMark brand={b} size="md" /></div>
                <div className="relative">
                  <div className="text-lg leading-tight font-black uppercase tracking-tight">{brandFullName(b)}</div>
                  <div className="mono mt-1 text-[11px] text-acc">{b.kicker}</div>
                  <ArrowUpRight size={18} className="mt-4 text-muted transition group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-acc" />
                </div>
              </Link>
            </motion.div>
          </BrandScope>
        ))}
      </div>
    </section>
  )
}

// ---------- 6. la app ----------

function AppTeaser() {
  return (
    <section className="mx-auto my-28 grid max-w-[1400px] items-center gap-12 px-[clamp(16px,4vw,56px)] lg:grid-cols-[1fr_auto]">
      <div>
        <span className="eyebrow text-acc2!">Estás bailando y te llega…</span>
        <h2 className="display mt-4 max-w-[13ch] text-[clamp(40px,6vw,84px)]">¡Esa noti que <span className="chrome-text">te la sube!</span></h2>
        <p className="mt-5 max-w-[48ch] text-lg text-[#C2D2E2]">Llega por notificación al celu, en plena fiesta. Con la app de RPC instalada, aunque lo tengas en el bolsillo.</p>
        <ul className="mt-8 max-w-xl space-y-4">
          {[
            [BellRing, 'Sorteos en plena fiesta', 'Una cerveza, un helado, un upgrade al Boiler. Te llega por notificación y lo canjeás con un QR.'],
            [Ticket, 'Tus entradas, siempre a mano', 'El QR vive en la app y funciona aunque en la pista no haya señal.'],
            [MapPin, 'Quién toca ahora', 'Los set times el día de la fecha y una notificación 10 minutos antes de los que no te querés perder.'],
          ].map(([I, t, d]) => {
            const Icon = I as typeof BellRing
            return (
              <li key={t as string} className="flex gap-4 border-t border-line pt-4">
                <Icon size={20} className="mt-0.5 shrink-0 text-acc" />
                <div><b className="block text-lg uppercase tracking-tight">{t as string}</b><span className="text-sm text-muted">{d as string}</span></div>
              </li>
            )
          })}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3"><Btn to="/tribu">Abrí tu cuenta</Btn><span className="mono flex items-center gap-2 text-[11px] text-muted"><WifiOff size={13} /> Se instala desde el navegador</span></div>
      </div>
      <motion.div initial={{ opacity: 0, y: 40, rotate: 3 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: easeOut }}>
        <Phone className="shadow-[0_40px_120px_-20px_rgba(22,139,255,.45)]">
          <div className="absolute inset-0 flex flex-col bg-[radial-gradient(circle_at_50%_0%,#0f4585_0%,#061426_45%,#02040A_80%)] px-2.5 pt-12">
            <div className="text-center">
              <div className="text-[11px] text-white/70">Sábado 22 de agosto</div>
              <div className="text-[52px] leading-none font-semibold tracking-tight tabular-nums">03:12</div>
            </div>
            <div className="mt-6 space-y-2">
              {[
                ['¡Te ganaste una cerveza!', 'Saliste sorteado/a entre los 25 fieles de RPC que están en la pista. Mostrá el QR en la barra 🍺', 'ahora'],
                ['⏰ En 10 minutos: NAX', 'Closing set en el main. Acercate.', 'hace 8 min'],
              ].map(([t, d, w], i) => (
                <motion.div key={t} initial={{ opacity: 0, y: -24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.6 + i * 0.5, type: 'spring', damping: 18 }}
                  className="flex gap-2.5 rounded-[14px] bg-white/12 p-2.5 backdrop-blur-xl">
                  <img src={rootFile('icons/icon-192.png')} alt="" className="size-8 shrink-0 rounded-[8px]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2"><b className="text-[11px]">RPC</b><span className="text-[10px] text-white/50">{w}</span></div>
                    <div className="text-[12.5px] leading-snug font-bold">{t}</div>
                    <div className="text-[12px] leading-snug text-white/75">{d}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </Phone>
      </motion.div>
    </section>
  )
}

// ---------- landing ----------

export default function Home() {
  const next = nextEvent()
  const all = upcoming()
  const rest = all.filter((e) => e.id !== next.id)
  return (
    <div>
      <Hero event={next} />
      <Ticker events={all} />

      <section className="mx-auto mt-24 max-w-[1400px] px-[clamp(16px,4vw,56px)]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-[clamp(40px,6vw,84px)]">Lo que viene</h2>
          <Link to="/agenda" className="label flex items-center gap-1.5 text-muted hover:text-paper">Agenda completa <ArrowRight size={13} /></Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((e, i) => <DateCard key={e.id} event={e} i={i} />)}
        </div>
      </section>

      <Pista />
      <Fiestas />
      <AppTeaser />

      <section className="mx-auto mb-20 max-w-[1400px] px-[clamp(16px,4vw,56px)]">
        <Link to="/primera-vez" className="group flex items-center justify-between gap-4 border-t border-line pt-6 text-sm text-muted hover:text-paper">
          <span>¿Nunca viniste a una fiesta de RPC? Te contamos cómo es una noche.</span>
          <ArrowRight size={16} className="shrink-0 transition group-hover:translate-x-1" />
        </Link>
      </section>
    </div>
  )
}
