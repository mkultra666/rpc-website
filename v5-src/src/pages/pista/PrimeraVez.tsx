import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, ChevronDown, Droplets, Heart, Moon, Music, Play, Pause, RotateCcw, Shirt, Sparkles, Sun, Users, IdCard, Smartphone, Ear } from 'lucide-react'
import { PARTY_BRANDS, brandBySlug, brandFullName, type BrandSlug } from '../../data/brands'
import { EVENTS } from '../../data/events'
import { BrandMark, BrandScope, BrandTexture } from '../../components/brand'
import { EventArt } from '../../components/Flyer'
import { Btn, Reveal, SectionHead } from '../../components/ui'
import { Wave } from '../../components/widgets'
import { bg } from '../../lib/assets'
import { shortDate } from '../../lib/format'

/**
 * ¿PRIMERA VEZ? — la puerta de entrada para quien nunca vino a una fiesta de RPC
 * o no sabe bien qué es el psytrance. Tono cercano, cero snobismo.
 */

const STYLES: { brand: BrandSlug; name: string; bpm: string; feel: string; like: string }[] = [
  { brand: 'magic', name: 'Progressive psy', bpm: '132–138 BPM', feel: 'Hipnótico, profundo, con groove. Te va llevando sin apuro.', like: 'Si te gusta el house o el techno melódico, arrancá por acá.' },
  { brand: 'temple', name: 'Full on', bpm: '142–148 BPM', feel: 'Melodías que suben, energía arriba, euforia colectiva.', like: 'Si te gusta que la música te levante los brazos solos.' },
  { brand: 'temple', name: 'Night psy', bpm: '145–150 BPM', feel: 'Más oscuro y misterioso. Es el sonido de las 4 de la mañana.', like: 'Si te gusta lo raro, lo hipnótico, lo que no suena en la radio.' },
  { brand: 'trance', name: 'Hard / tech trance', bpm: '145–155 BPM', feel: 'Pegado, intenso, con bombo al frente y mucho rebote.', like: 'Si venís del techno duro o del hard dance.' },
]

const NIGHT = [
  { t: '23:59', icon: Moon, title: 'Abren las puertas', d: 'Llegar temprano es la mejor jugada: no hay fila, la pista está fresca y el warm-up arma el clima.' },
  { t: '01:30', icon: Music, title: 'La pista se llena', d: 'Entran los artistas de la noche. Es buen momento para ubicarte, ir a la barra y encontrar a tu gente.' },
  { t: '03:30', icon: Sparkles, title: 'El pico', d: 'Headliner, luces, todos juntos. Acá pasa lo que te van a contar al otro día.' },
  { t: '06:00', icon: Sun, title: 'El amanecer', d: 'El cierre. Más melódico, más abrazos. Los que se quedan hasta el final saben por qué.' },
]

const BRING = [
  { icon: IdCard, t: 'DNI físico', d: 'Es obligatorio. La entrada es nominal y es +18.' },
  { icon: Smartphone, t: 'Tu QR en el celu', d: 'Funciona sin señal. Igual, llevalo con batería.' },
  { icon: Shirt, t: 'Ropa cómoda', d: 'Vas a bailar horas. Zapatillas, nada que moleste.' },
  { icon: Ear, t: 'Tapones', d: 'Cuidá tus oídos: se escucha mejor y salís entero.' },
  { icon: Droplets, t: 'Agua', d: 'Hay punto de hidratación gratis. Usalo seguido.' },
  { icon: Users, t: 'Un punto de encuentro', d: 'Arreglá con tu grupo dónde verse si se pierden.' },
]

const GLOSSARY: [string, string][] = [
  ['BPM', 'Golpes por minuto. Cuanto más alto, más rápido el tema.'],
  ['Warm-up', 'El primer set de la noche. Arma el clima antes del pico.'],
  ['Open to Close', 'Un solo artista de la apertura al cierre, sin nadie más. Ocho horas.'],
  ['B2B', 'Back to back: dos DJs tocando juntos, alternando temas.'],
  ['All Access', 'Entrada que te deja moverte por todas las áreas.'],
  ['Stage Boiler', 'Experiencia premium al lado de la cabina, con barra propia.'],
  ['Timetable', 'El horario de cada artista. Se publica 48 h antes.'],
  ['Tanda', 'Cada etapa de precios. Cuanto antes comprás, más barata.'],
]

const FAQ: [string, string][] = [
  ['¿Puedo ir solo/a?', 'Sí, y pasa mucho. La pista es un lugar muy amable: la gente baila, comparte y te va a hacer lugar. Si querés, escribinos y te contamos más.'],
  ['¿Tengo que saber de música?', 'Para nada. No hace falta conocer a ningún artista. La idea es dejarte llevar.'],
  ['¿Qué me pongo?', 'Lo que te haga sentir cómodo/a para bailar horas. No hay código de vestimenta.'],
  ['¿Es seguro?', 'Tenemos seguridad, médicos en el lugar, punto de hidratación gratis y staff atento toda la noche. Si te sentís mal o ves a alguien mal, avisá a cualquier persona con credencial RPC.'],
  ['¿A qué hora conviene ir?', 'Temprano. Hay menos fila, a veces la entrada es más barata y vivís la noche entera.'],
  ['¿Qué pasa si no puedo ir?', 'Revendés tu entrada en la reventa oficial al mismo precio. El QR se pasa a nombre del comprador.'],
]

/** Mini test: 3 preguntas → qué fiesta es para vos */
const QUIZ: { q: string; a: { l: string; pts: Partial<Record<BrandSlug, number>> }[] }[] = [
  {
    q: '¿Qué escuchás normalmente?',
    a: [
      { l: 'House, techno melódico, indie', pts: { magic: 2, jb: 1 } },
      { l: 'Techno duro, hard dance', pts: { trance: 3 } },
      { l: 'Algo de electrónica, nada fijo', pts: { magic: 1, gooc: 2 } },
      { l: 'Ya escucho psy', pts: { temple: 3 } },
    ],
  },
  {
    q: '¿Cómo te imaginás la noche ideal?',
    a: [
      { l: 'Al aire libre, viendo el amanecer', pts: { gooc: 3 } },
      { l: 'Un viaje largo con una sola historia', pts: { jb: 3 } },
      { l: 'Euforia, brazos arriba, todos saltando', pts: { temple: 2, trance: 1 } },
      { l: 'Profunda, hipnótica, sin apuro', pts: { magic: 3 } },
    ],
  },
  {
    q: '¿Cuánta energía traés?',
    a: [
      { l: 'Tranqui, quiero disfrutar', pts: { magic: 2, gooc: 1 } },
      { l: 'Bastante', pts: { temple: 2, jb: 1 } },
      { l: 'A full, sin frenos', pts: { trance: 3 } },
    ],
  },
]

function Quiz() {
  const [step, setStep] = useState(0)
  const [score, setScore] = useState<Partial<Record<BrandSlug, number>>>({})
  const done = step >= QUIZ.length
  const winner = (Object.entries(score).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0]?.[0] ?? 'magic') as BrandSlug
  const b = brandBySlug(winner)
  const next = EVENTS.find((e) => e.brand === winner)
  const reset = () => { setStep(0); setScore({}) }
  return (
    <div className="relative isolate overflow-hidden border border-line-2 bg-ink-2/70">
      <AnimatePresence mode="wait">
        {!done ? (
          <motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="p-6 md:p-10">
            <div className="mb-6 flex gap-1.5">{QUIZ.map((_, i) => <span key={i} className={`h-1 flex-1 ${i <= step ? 'bg-acc' : 'bg-white/10'}`} />)}</div>
            <span className="eyebrow">Pregunta {step + 1} de {QUIZ.length}</span>
            <div className="display mt-3 mb-6 text-[clamp(28px,4vw,48px)]">{QUIZ[step].q}</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {QUIZ[step].a.map((a) => (
                <button key={a.l} onClick={() => { setScore((s) => { const n = { ...s }; for (const [k, v] of Object.entries(a.pts)) n[k as BrandSlug] = (n[k as BrandSlug] ?? 0) + (v ?? 0); return n }); setStep((x) => x + 1) }}
                  className="group flex items-center justify-between border border-line px-5 py-4 text-left font-bold transition hover:border-acc hover:bg-[rgba(var(--acc-rgb),.06)]">
                  {a.l}<ArrowRight size={16} className="text-acc opacity-0 transition group-hover:opacity-100" />
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <BrandScope key="res" brand={winner}>
            <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="relative isolate grid gap-6 p-6 md:grid-cols-[1fr_260px] md:p-10">
              <BrandTexture texture={b.texture} className="-z-10" />
              <div>
                <span className="eyebrow text-acc!">Tu fiesta es</span>
                <div className="mt-4"><BrandMark brand={b} size="lg" /></div>
                <div className="display mt-4 text-[clamp(36px,6vw,72px)]">{b.name}{b.name2 && <> <span className="text-acc">{b.name2}</span></>}</div>
                <p className="mt-4 max-w-[52ch] text-[#C2D2E2]">{b.manifesto}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {next && <Btn to={`/evento/${next.id}`}>Ver la próxima · {shortDate(new Date(next.date))}</Btn>}
                  <Btn to={`/fiesta/${b.slug}`} variant="ghost">Conocer la fiesta</Btn>
                  <button onClick={reset} className="mono flex items-center gap-1.5 text-[10.5px] tracking-[.14em] text-muted uppercase hover:text-paper"><RotateCcw size={13} /> Hacerlo de nuevo</button>
                </div>
              </div>
              {next && <EventArt event={next} className="border border-line-2" />}
            </motion.div>
          </BrandScope>
        )}
      </AnimatePresence>
    </div>
  )
}

function StyleCard({ s, i }: { s: (typeof STYLES)[number]; i: number }) {
  const [on, setOn] = useState(false)
  const b = brandBySlug(s.brand)
  return (
    <BrandScope brand={s.brand}>
      <Reveal delay={i * 0.06} className="relative isolate flex h-full flex-col overflow-hidden border border-line p-5 glow-hover">
        <BrandTexture texture={b.texture} className="-z-10 opacity-40" />
        <span className="mono text-[10.5px] tracking-[.16em] text-acc uppercase">{s.bpm} · {b.short}</span>
        <div className="mt-2 text-2xl font-black uppercase">{s.name}</div>
        <p className="mt-3 text-sm text-[#C2D2E2]">{s.feel}</p>
        <p className="mt-2 text-sm text-muted">{s.like}</p>
        <div className="mt-auto flex items-center gap-3 pt-5">
          <button onClick={() => setOn((x) => !x)} className="grid size-10 shrink-0 place-items-center rounded-full bg-acc text-ink" aria-label={on ? 'Pausar' : `Escuchar ${s.name}`}>{on ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="translate-x-px" />}</button>
          <Wave playing={on} bars={22} className="h-7 flex-1" />
        </div>
      </Reveal>
    </BrandScope>
  )
}

export default function PrimeraVez() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div>
      {/* hero */}
      <section className="relative isolate overflow-hidden px-[clamp(14px,4vw,56px)] pt-16 pb-14 md:pt-24">
        <div className="absolute inset-0 -z-20 bg-cover bg-center opacity-30" style={{ backgroundImage: bg('recap-magic.jpg') }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/40 via-ink/80 to-ink" />
        <div className="mx-auto max-w-[1200px]">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mono inline-flex items-center gap-2 border border-acc2/50 px-3 py-1.5 text-[11px] tracking-[.2em] text-acc2 uppercase"><Heart size={13} /> Bienvenido/a</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} className="display mt-6 text-[clamp(48px,10vw,140px)]">
            ¿Primera<br />vez? <span className="chrome-text">Tranqui.</span>
          </motion.h1>
          <p className="mt-6 max-w-[54ch] text-lg text-[#C2D2E2]">¿Nunca viniste a una fiesta nuestra? ¿No sabés bien qué es el psytrance? Está perfecto. Todos tuvimos una primera noche. Acá te contamos todo, sin vueltas y sin snobismo.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Btn size="lg" onClick={() => document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth' })}>¿Qué fiesta es para mí?</Btn>
            <Btn size="lg" variant="ghost" onClick={() => document.getElementById('psy')?.scrollIntoView({ behavior: 'smooth' })}>¿Qué es el psytrance?</Btn>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] space-y-24 px-[clamp(14px,4vw,56px)] py-14">
        {/* qué es */}
        <section id="psy">
          <SectionHead n="01" title="¿Qué es el psytrance?" eyebrow="En criollo" />
          <div className="grid gap-8 md:grid-cols-[1.1fr_1fr]">
            <Reveal>
              <p className="text-[clamp(20px,2.4vw,30px)] leading-snug font-bold">Es música electrónica hecha para bailar mucho tiempo seguido. Tiene un bombo constante, capas que se repiten y melodías que van creciendo hasta que explotan.</p>
              <p className="mt-5 text-[#C2D2E2]">Nació en Goa (India) a fines de los 80 y hoy se baila en todo el mundo. No es para escuchar sentado: es para entregarse a la pista. Por eso las fiestas son largas, las noches terminan con el sol y la gente vuelve.</p>
            </Reveal>
            <Reveal delay={0.1} className="grid grid-cols-2 gap-px self-start bg-line">
              {[['Duración', '6 a 16 horas'], ['Velocidad', '130–155 BPM'], ['Origen', 'Goa · fines de los 80'], ['En RPC', 'Desde 1996']].map(([k, v]) => <div key={k} className="bg-ink p-5"><div className="eyebrow mb-2">{k}</div><div className="text-lg font-black uppercase">{v}</div></div>)}
            </Reveal>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{STYLES.map((s, i) => <StyleCard key={s.name} s={s} i={i} />)}</div>
        </section>

        {/* quiz */}
        <section id="quiz">
          <SectionHead n="02" title="¿Qué fiesta es para vos?" eyebrow="3 preguntas · 20 segundos" />
          <Quiz />
        </section>

        {/* cómo es una noche */}
        <section>
          <SectionHead n="03" title="Cómo es una noche" eyebrow="De la puerta al amanecer" />
          <div className="relative grid gap-4 md:grid-cols-4">
            <div className="absolute top-7 right-0 left-0 hidden h-px bg-gradient-to-r from-acc via-[var(--acc2)] to-warn md:block" />
            {NIGHT.map((n, i) => (
              <Reveal key={n.t} delay={i * 0.1} className="relative">
                <div className="relative z-10 mb-4 grid size-14 place-items-center rounded-full border border-acc bg-ink text-acc"><n.icon size={22} /></div>
                <div className="mono text-sm text-acc">{n.t}</div>
                <div className="mt-1 text-xl font-black uppercase">{n.title}</div>
                <p className="mt-2 text-sm text-[#C2D2E2]">{n.d}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* qué traer */}
        <section>
          <SectionHead n="04" title="Qué traer" eyebrow="Checklist" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {BRING.map((x, i) => (
              <Reveal key={x.t} delay={i * 0.05} className="flex gap-4 border border-line p-5">
                <x.icon className="shrink-0 text-acc" />
                <div><div className="font-black uppercase">{x.t}</div><div className="text-sm text-muted">{x.d}</div></div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* cuidarse */}
        <section className="relative isolate overflow-hidden border border-lime/40 p-6 md:p-10">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_0%_0%,rgba(157,255,0,.12),transparent_60%)]" />
          <span className="mono flex items-center gap-2 text-[11px] tracking-[.2em] text-lime uppercase"><Heart size={13} /> Cuidate y cuidá al de al lado</span>
          <div className="display mt-4 text-[clamp(32px,5vw,60px)]">La pista es de todos</div>
          <ul className="mt-6 grid gap-3 text-[#C2D2E2] md:grid-cols-2">
            {['Tomá agua seguido, aunque no tengas sed. Hay hidratación gratis.', 'Hacé pausas: el chill out está para eso.', 'Si te sentís mal, avisá a cualquier persona con credencial RPC. Hay médicos toda la noche.', 'Respeto siempre. Acoso cero: lo sacamos de la fiesta.', 'Volvé acompañado/a o avisá cuando llegás.', 'Si ves a alguien mal, no lo dejes solo/a.'].map((t) => <li key={t} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-lime" />{t}</li>)}
          </ul>
        </section>

        {/* glosario */}
        <section>
          <SectionHead n="05" title="Glosario raver" eyebrow="Para no perderte" />
          <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
            {GLOSSARY.map(([k, v]) => <div key={k} className="bg-ink p-5"><div className="text-lg font-black text-acc uppercase">{k}</div><div className="mt-1 text-sm text-[#C2D2E2]">{v}</div></div>)}
          </div>
        </section>

        {/* faq */}
        <section>
          <SectionHead n="06" title="Preguntas de primera vez" eyebrow="Las que todos hacemos" />
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map(([q, a], i) => (
              <div key={q}>
                <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 py-5 text-left text-lg font-bold">
                  {q}<ChevronDown className={`shrink-0 text-acc transition ${open === i ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {open === i && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden pb-5 text-[#C2D2E2]">{a}</motion.p>}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </section>

        {/* cierre */}
        <section className="text-center">
          <div className="display text-[clamp(40px,7vw,96px)]">Te esperamos<br /><span className="text-acc">en la pista.</span></div>
          <p className="mx-auto mt-4 max-w-[46ch] text-[#C2D2E2]">Tu primera entrada te suma el primer sello del pasaporte. Desde ahí, cada noche cuenta.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Btn to="/agenda" size="lg">Ver la agenda</Btn>
            <Btn to="/sets" variant="ghost" size="lg">Escuchar sets primero</Btn>
          </div>
          <div className="mt-12 flex flex-wrap justify-center gap-2">
            {PARTY_BRANDS.map((b) => <BrandScope key={b.slug} brand={b.slug}><Link to={`/fiesta/${b.slug}`} className="mono block border border-line px-3 py-2 text-[10.5px] tracking-[.14em] text-acc uppercase hover:border-acc">{brandFullName(b)}</Link></BrandScope>)}
          </div>
        </section>
      </div>
    </div>
  )
}
