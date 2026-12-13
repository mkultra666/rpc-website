import { Link } from 'react-router'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { ArrowUpRight, Heart, Lock, Play, Sparkles } from 'lucide-react'
import { PARTY_BRANDS, brandBySlug, brandFullName } from '../../data/brands'
import { eventById } from '../../data/events'
import { GALLERY } from '../../data/gallery'
import { RAVER } from '../../data/raver'
import { BrandMark, BrandScope, BrandTexture } from '../../components/brand'
import { EventArt } from '../../components/Flyer'
import { EventPanel } from '../../components/EventPanel'
import { Btn, Reveal, RpcLogo, SectionHead } from '../../components/ui'
import { Countdown, OfflineHint, QR } from '../../components/widgets'
import { bg } from '../../lib/assets'
import { shortDate } from '../../lib/format'
import { upcoming, useDemo } from '../../store/demo'

function Hero() {
  const next = upcoming()[0]
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 120])
  const rot = useTransform(scrollYProgress, [0, 1], [-2, 4])
  return (
    <section ref={ref} className="relative mx-auto grid min-h-[calc(100svh-64px)] max-w-[1600px] items-center gap-10 px-[clamp(14px,4vw,56px)] pt-10 pb-12 lg:grid-cols-[1.05fr_.95fr]">
      <span aria-hidden className="pointer-events-none absolute top-1/2 -left-[3vw] -z-10 -translate-y-1/2 text-[clamp(240px,42vw,680px)] leading-[.62] font-black tracking-[-.13em] text-[rgba(22,139,255,.05)] [-webkit-text-stroke:1px_rgba(83,168,255,.12)]">30</span>
      <div>
        <RpcLogo className="mb-6 drop-shadow-[0_0_20px_rgba(22,139,255,.3)]" />
        <span className="mono text-[11px] tracking-[.22em] text-acc2 uppercase">Buenos Aires · 1996 — 2026</span>
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} className="display mt-4 text-[clamp(56px,10.5vw,150px)]">
          Treinta<br />años <span className="chrome-text block">de pista</span>
        </motion.h1>
        <p className="mt-6 max-w-[52ch] text-[17px] text-[#C2D2E2]">Cinco marcas, cientos de noches y una sola idea: la pista como lugar donde algo pasa. <b className="text-paper">No seguimos la escena. La hacemos.</b></p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Btn to={`/evento/${next.id}`} size="lg" data-tour="hero-cta">Comprá tu entrada</Btn>
          <Btn to="/agenda" variant="ghost" size="lg">Ver la agenda</Btn>
        </div>
        <div className="mono mt-8 flex items-center gap-3 text-[11px] tracking-[.2em] text-muted uppercase">
          <span className="size-3 rounded-full bg-gradient-to-br from-white to-rpc shadow-[0_0_12px_var(--color-rpc)]" /> Est. 1996 / Buenos Aires
        </div>
      </div>
      <motion.div style={{ y, rotate: rot }} className="relative mx-auto w-full max-w-[440px]">
        <Link to={`/evento/${next.id}`} className="block shadow-[0_40px_120px_-30px_rgba(var(--acc-rgb),.5)]" style={{}}>
          <BrandScope brand={next.brand}><EventArt event={next} className="border border-line-2" /></BrandScope>
        </Link>
        <span className="mono absolute -bottom-7 left-0 text-[10px] tracking-[.2em] text-muted uppercase">Próxima fecha · {shortDate(new Date(next.date))}</span>
      </motion.div>
    </section>
  )
}

/** Hero adaptativo: si el raver está logueado y tiene entrada, ve su próxima fecha con el QR a mano. */
function HeroLogged() {
  const wallet = useDemo((s) => s.wallet)
  const t = [...wallet].filter((w) => !w.resale).sort((a, b) => +new Date(eventById(a.eventId)!.date) - +new Date(eventById(b.eventId)!.date))[0]
  if (!t) return <Hero />
  const ev = eventById(t.eventId)!
  const b = brandBySlug(ev.brand)
  return (
    <BrandScope brand={ev.brand} className="relative isolate overflow-hidden border-b border-line">
      <BrandTexture texture={b.texture} />
      <section className="relative mx-auto grid max-w-[1400px] items-center gap-10 px-[clamp(14px,4vw,56px)] py-14 md:grid-cols-[1fr_auto] md:py-20">
        <div>
          <span className="mono text-[11px] tracking-[.22em] text-acc uppercase">Hola, {RAVER.first} · tu próxima fecha</span>
          <h1 className="display mt-4 text-[clamp(48px,9vw,120px)]">{ev.name}</h1>
          <div className="mt-2 text-lg font-bold text-muted uppercase">{ev.sub} · {shortDate(new Date(ev.date))} · {ev.venue}</div>
          <div className="mt-8 max-w-xl"><Countdown target={new Date(ev.date)} /></div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Btn to="/tribu" size="lg">Abrir mi billetera</Btn>
            <Btn to={`/evento/${ev.id}`} variant="ghost" size="lg">Ver timetable</Btn>
          </div>
        </div>
        <Link to="/tribu" className="mx-auto flex flex-col items-center gap-3 border border-line-2 bg-ink/70 p-5 backdrop-blur glow">
          <QR value={t.code} size={180} />
          <div className="mono text-xs tracking-[.14em]">{t.code}</div>
          <div className="text-sm font-bold uppercase">{t.holder} · {t.tierName}</div>
          <OfflineHint />
        </Link>
      </section>
    </BrandScope>
  )
}

function NextBar() {
  const next = upcoming()[0]
  const b = brandBySlug(next.brand)
  return (
    <BrandScope brand={next.brand} className="border-y border-line bg-ink-2/70 backdrop-blur">
      <div className="mx-auto grid max-w-[1600px] items-center gap-4 px-[clamp(14px,4vw,56px)] py-4 md:grid-cols-[auto_1fr_minmax(320px,440px)]">
        <span className="mono flex items-center gap-2 text-[10.5px] tracking-[.18em] text-acc uppercase"><span className="pulse-dot" /> Próxima fecha</span>
        <div>
          <div className="text-xl font-black tracking-tight uppercase">{next.name} <span className="text-muted">· {next.sub}</span></div>
          <div className="mono text-[11px] text-muted">{brandFullName(b)} · {shortDate(new Date(next.date))} · {next.venue}</div>
        </div>
        <Countdown target={new Date(next.date)} />
      </div>
    </BrandScope>
  )
}

function Bento() {
  const spans = ['md:col-span-2 md:row-span-2', 'md:col-span-2', 'md:col-span-1', 'md:col-span-1', 'md:col-span-4']
  return (
    <div className="grid auto-rows-[minmax(200px,auto)] gap-3 md:grid-cols-4">
      {PARTY_BRANDS.map((b, i) => (
        <BrandScope key={b.slug} brand={b.slug} className={spans[i]}>
          <Link to={`/fiesta/${b.slug}`} className="group relative isolate flex h-full min-h-[220px] flex-col justify-between overflow-hidden border border-line p-5 glow-hover">
            <div className="absolute inset-0 -z-10 bg-cover bg-center opacity-30 grayscale transition duration-700 group-hover:scale-105 group-hover:opacity-45 group-hover:grayscale-0" style={{ backgroundImage: bg(b.hero) }} />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/20" />
            <BrandTexture texture={b.texture} className="-z-10 opacity-70" />
            <div className="flex items-start justify-between">
              <BrandMark brand={b} size={i === 0 ? 'lg' : 'md'} />
              <ArrowUpRight className="text-acc transition group-hover:translate-x-1 group-hover:-translate-y-1" />
            </div>
            <div>
              <div className="mono text-[10.5px] tracking-[.18em] text-acc uppercase">{b.kicker}</div>
              {i === 0 && <p className="mt-3 max-w-[44ch] text-sm text-[#C2D2E2]">{b.manifesto}</p>}
            </div>
          </Link>
        </BrandScope>
      ))}
    </div>
  )
}

export default function Home() {
  const raverIn = useDemo((s) => s.raverIn)
  const events = upcoming()
  const pista = GALLERY.filter((g) => g.kind === 'pista')
  return (
    <>
      {raverIn ? <HeroLogged /> : <Hero />}
      <NextBar />

      <div className="marquee border-b border-line py-5" aria-hidden>
        <div>
          {[0, 1].map((k) => (
            <span key={k} className="display pr-8 text-[clamp(28px,5vw,64px)] text-transparent [-webkit-text-stroke:1px_rgba(247,251,255,.35)]">
              {PARTY_BRANDS.map((b) => <span key={b.slug}>{brandFullName(b)} <b className="text-acc [-webkit-text-stroke:0]">·</b> </span>)}
            </span>
          ))}
        </div>
      </div>

      {/* manifiesto sobre foto de pista */}
      <section className="relative isolate flex min-h-[80svh] items-end overflow-hidden px-[clamp(14px,4vw,56px)] py-16">
        <motion.div className="absolute inset-0 -z-10 bg-cover bg-center" style={{ backgroundImage: bg('recap-magic.jpg') }} initial={{ scale: 1.15 }} whileInView={{ scale: 1 }} transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }} viewport={{ once: true }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/10" />
        <div className="mx-auto w-full max-w-[1600px]">
          <Reveal><p className="display max-w-[14ch] text-[clamp(46px,9vw,140px)]">No seguimos la escena. <span className="text-acc">La hacemos.</span></p></Reveal>
          <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-white/20 pt-4">
            <small className="text-[#C2D2E2]">Treinta años construyendo pistas, rituales y recuerdos en Buenos Aires.</small>
            <span className="mono text-[10px] tracking-[.18em] text-muted uppercase">Magic · Groove 2025</span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-14">
        <div className="grid grid-cols-2 gap-px bg-line md:grid-cols-4">
          {[['30', '+', 'Años en la escena'], ['5', '', 'Marcas propias'], ['28', '+', 'Ediciones producidas'], ['1996', '', 'Desde Buenos Aires']].map(([n, p, l], i) => (
            <Reveal key={l} delay={i * 0.06} className="bg-ink p-6">
              <b className="block text-[clamp(44px,6vw,80px)] leading-none font-black tracking-[-.05em]">{n}<em className="text-acc not-italic">{p}</em></b>
              <span className="eyebrow mt-2 block">{l}</span>
            </Reveal>
          ))}
        </div>
      </div>

      {/* primera vez */}
      <section className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] pt-4">
        <Link to="/primera-vez" className="group relative isolate grid items-center gap-6 overflow-hidden border border-[rgba(157,255,0,.45)] p-6 md:grid-cols-[1fr_auto] md:p-10">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_0%_100%,rgba(157,255,0,.16),transparent_55%)]" />
          <div>
            <span className="mono flex items-center gap-2 text-[11px] tracking-[.2em] text-lime uppercase"><Heart size={13} /> ¿Sos nuevo/a?</span>
            <div className="display mt-3 text-[clamp(34px,5.4vw,68px)]">¿Nunca viniste?<br /><span className="text-lime">¿Qué es el psytrance?</span></div>
            <p className="mt-4 max-w-[52ch] text-[#C2D2E2]">Todos tuvimos una primera noche. Te contamos qué es, cómo es una fiesta, qué traer y cuál es la tuya, en 3 preguntas.</p>
          </div>
          <span className="mono flex items-center gap-2 bg-lime px-6 py-4 text-xs font-semibold tracking-[.14em] text-ink uppercase transition group-hover:gap-4">Empezá por acá <ArrowUpRight size={16} /></span>
        </Link>
      </section>

      <section className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-14">
        <SectionHead n="01" title="Lo que viene" eyebrow={`${events.length} fechas · ene — abr 2027`} />
        <div className="space-y-4">
          {events.slice(0, 3).map((e, i) => <EventPanel key={e.id} event={e} index={i} />)}
        </div>
        <div className="mt-6"><Btn to="/agenda" variant="ghost">Ver toda la agenda →</Btn></div>
      </section>

      <section className="mx-auto max-w-[1600px] px-[clamp(14px,4vw,56px)] py-14">
        <SectionHead n="02" title="Las fiestas" eyebrow="Cinco marcas · cinco mundos" />
        <Bento />
      </section>

      {/* banda de archivo */}
      <section className="relative isolate overflow-hidden px-[clamp(14px,4vw,56px)] py-20">
        <div className="absolute inset-0 -z-10 bg-cover bg-center opacity-40" style={{ backgroundImage: bg('notas_magic15-2000pista.jpg') }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink via-ink/80 to-ink" />
        <div className="mx-auto max-w-[1600px]">
          <span className="eyebrow text-acc2!">Archivo · 1996 — 2026</span>
          <h2 className="display mt-3 mb-8 text-[clamp(38px,6vw,80px)]">Tres décadas<br />de pista</h2>
          <div className="grid grid-cols-3 gap-2 md:grid-cols-5">
            {pista.concat(GALLERY.filter((g) => g.kind === 'flyer').slice(0, 5)).slice(0, 10).map((g, i) => (
              <Reveal key={g.src} delay={i * 0.04}>
                <Link to="/archivo" className="group block aspect-square overflow-hidden border border-line">
                  <div className="h-full w-full bg-cover bg-center grayscale transition duration-700 group-hover:scale-110 group-hover:grayscale-0" style={{ backgroundImage: bg(g.src) }} />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-[clamp(14px,4vw,56px)] py-14">
        <SectionHead n="03" title="Escuchar y mirar" eyebrow="Sets · archivo · historia" />
        <div className="grid gap-3 md:grid-cols-3">
          {[
            { to: '/sets', img: 'javi.jpg', k: 'Sets', t: 'Lo que suena\nen la pista', m: 'Sets completos de nuestros artistas, reproduciéndose acá mismo.', play: true },
            { to: '/archivo', img: 'INFECTED 2026.png', k: 'Archivo visual', t: 'Fotos\ny gráfica', m: 'Pistas, backstages y los flyers de cada edición, en grande.' },
            { to: '/historia', img: 'Backstage; Javier Bussola & Darren Shambhala @ Magic (BQ).jpg', k: '30 años', t: 'De dónde\nvenimos', m: 'De la primera Magic en Niceto al formato Open to Close.' },
          ].map((g, i) => (
            <Reveal key={g.to} delay={i * 0.08}>
              <Link to={g.to} className="group relative isolate flex min-h-[380px] flex-col justify-end overflow-hidden border border-line p-6 glow-hover">
                <div className="absolute inset-0 -z-10 bg-cover bg-center transition duration-700 group-hover:scale-105" style={{ backgroundImage: bg(g.img) }} />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
                {g.play && <span className="absolute top-5 left-5 grid size-12 place-items-center rounded-full bg-acc text-ink"><Play size={18} fill="currentColor" /></span>}
                <ArrowUpRight className="absolute top-5 right-5 text-acc" />
                <span className="eyebrow text-acc!">{g.k}</span>
                <h3 className="display mt-2 text-4xl whitespace-pre-line">{g.t}</h3>
                <span className="mt-3 text-sm text-[#C2D2E2]">{g.m}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* la tribu */}
      <section className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-14">
        <div className="relative isolate grid overflow-hidden border border-line-2 md:grid-cols-[1.2fr_1fr]">
          <BrandTexture texture="chrome" />
          <div className="relative p-7 md:p-12">
            <span className="mono flex items-center gap-2 text-[11px] tracking-[.2em] text-acc2 uppercase"><Sparkles size={14} /> La tribu</span>
            <h2 className="display mt-4 text-[clamp(38px,6vw,76px)]">Tu pasaporte<br />raver</h2>
            <p className="mt-5 max-w-[46ch] text-[#C2D2E2]">Un sello por cada noche. Preventa secreta 24 h antes, entradas nominales que funcionan sin conexión, sets inéditos para los que estuvieron y tu entrada gratis si traés tres amigos.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Btn to="/tribu" size="lg">Entrar a la tribu</Btn>
              <Btn to="/reventa" variant="ghost" size="lg">Reventa oficial</Btn>
            </div>
          </div>
          <div className="relative grid grid-cols-3 content-center gap-3 p-7">
            {PARTY_BRANDS.concat(PARTY_BRANDS.slice(0, 1)).map((b, i) => (
              <BrandScope key={i} brand={b.slug}>
                <motion.div initial={{ scale: 0.6, rotate: -20, opacity: 0 }} whileInView={{ scale: 1, rotate: (i % 2 ? 6 : -6), opacity: i === 5 ? 0.35 : 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1, type: 'spring' }}
                  className="grid aspect-square place-items-center rounded-full border-2 border-dashed border-acc p-3 text-center">
                  {i === 5 ? <Lock className="text-muted" /> : <span className="text-[10px] leading-tight font-black text-acc uppercase">{b.short}<br /><span className="mono text-[8px] tracking-widest">sellado</span></span>}
                </motion.div>
              </BrandScope>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-14">
        <SectionHead n="04" title="Accesos" eyebrow="Todo en un lugar" />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[['Mi entrada', '/tribu'], ['Reventa oficial', '/reventa'], ['Gift cards', '/gift'], ['Merch drop', '/merch'], ['Sets', '/sets'], ['Accesos y RRPP', '/accesos'], ['Booking y prensa', '/accesos'], ['Treinta años', '/historia']].map(([l, to]) => (
            <Link key={l} to={to} className="flex items-center justify-between border border-line px-5 py-5 font-bold uppercase glow-hover">{l}<ArrowUpRight size={16} className="text-acc" /></Link>
          ))}
        </div>
      </section>
    </>
  )
}
