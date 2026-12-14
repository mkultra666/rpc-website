import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Lock, Play } from 'lucide-react'
import { SETS, YT_CHANNELS, scEmbed, type DjSet } from '../../data/sets'
import { GALLERY } from '../../data/gallery'
import { brandBySlug } from '../../data/brands'
import { BrandScope } from '../../components/brand'
import { Btn, SectionHead } from '../../components/ui'
import { Wave } from '../../components/widgets'
import { Lightbox, useLightbox } from '../../components/Lightbox'
import { asset, bg } from '../../lib/assets'
import { PistaBlock } from '../../components/PistaBlock'

const Wrap = ({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) => <div className={`mx-auto px-[clamp(14px,4vw,56px)] py-14 ${wide ? 'max-w-[1600px]' : 'max-w-[1400px]'}`}>{children}</div>

// ---------- SETS ----------

export function Sets({ embedded = false }: { embedded?: boolean }) {
  const pub = SETS.filter((s) => !s.exclusiveFor)
  const [cur, setCur] = useState<DjSet>(pub[0])
  const [playing, setPlaying] = useState(false)
  const b = brandBySlug(cur.brand)
  return (
    <Wrap>
      {!embedded && <SectionHead n="01" title="Sets" eyebrow="SoundCloud · YouTube · archivo" />}
      <p className="mb-8 max-w-[56ch] text-[#C2D2E2]">Lo que suena en nuestras pistas, de principio a fin. Los sets se reproducen acá mismo: tocá play y seguí navegando.</p>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <BrandScope brand={cur.brand} className="relative isolate min-h-[420px] overflow-hidden border border-line-2">
          <motion.div key={cur.id} className="absolute inset-0 -z-10 bg-cover bg-center" style={{ backgroundImage: bg(cur.art) }} initial={{ scale: 1.1, opacity: 0 }} animate={{ scale: 1, opacity: 0.4 }} transition={{ duration: 1 }} />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/20" />
          <div className="flex h-full flex-col justify-end p-6">
            <span className="mono text-[11px] text-acc">{cur.artist} · {b.short} · {cur.year}</span>
            <h2 className="display mt-2 text-[clamp(32px,5vw,64px)]">{cur.title}</h2>
            {cur.kind === 'sc' && cur.url ? (
              <iframe key={cur.id} title={cur.title} className="mt-6 h-[300px] w-full border-0" allow="autoplay" loading="lazy" src={scEmbed(cur.url)} />
            ) : (
              <div className="mt-6 flex items-center gap-4 border border-line bg-ink/60 p-4 backdrop-blur">
                <button onClick={() => setPlaying((p) => !p)} className="grid size-14 shrink-0 place-items-center rounded-full bg-acc text-ink" aria-label={playing ? 'Pausar' : 'Reproducir'}>{playing ? '❚❚' : <Play fill="currentColor" />}</button>
                <div className="flex-1"><Wave playing={playing} bars={48} className="h-10" /><div className="mono mt-1 flex justify-between text-[10px] text-muted"><span>Reproductor de la demo</span><span>{cur.duration}</span></div></div>
              </div>
            )}
          </div>
        </BrandScope>
        <div className="thin-scroll max-h-[620px] space-y-2 overflow-y-auto">
          {pub.map((s) => (
            <BrandScope key={s.id} brand={s.brand}>
              <button onClick={() => { setCur(s); setPlaying(false) }} aria-pressed={cur.id === s.id} className={`flex w-full items-center gap-3 border p-2.5 text-left transition ${cur.id === s.id ? 'border-acc bg-[rgba(var(--acc-rgb),.08)]' : 'border-line hover:border-line-2'}`}>
                <img src={asset(s.art)} alt="" className="size-16 object-cover" />
                <div className="min-w-0 flex-1"><div className="mono text-[10px] text-acc">{s.artist}</div><div className="truncate text-sm font-bold">{s.title}</div><div className="mono text-[10px] text-muted">{s.kind === 'sc' ? 'SoundCloud' : 'Archivo RPC'} · {s.duration}</div></div>
              </button>
            </BrandScope>
          ))}
          <div className="flex items-center justify-between border border-dashed border-line p-3 text-sm text-muted"><span className="flex items-center gap-2"><Lock size={14} /> 2 sets inéditos para los que estuvieron</span><a href="#/tribu" className="text-acc">La tribu →</a></div>
        </div>
      </div>
      {!embedded && <div className="mt-16">
        <SectionHead n="02" title="Canales" eyebrow="Todo el material en video" />
        <div className="grid gap-2 md:grid-cols-3">{YT_CHANNELS.map((c) => <a key={c.url} href={c.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between border border-line px-5 py-5 font-bold glow-hover">{c.label}<ArrowUpRight size={16} className="text-acc" /></a>)}</div>
      </div>}
    </Wrap>
  )
}

// ---------- ARCHIVO VISUAL ----------

export function Archivo({ embedded = false }: { embedded?: boolean }) {
  const [f, setF] = useState<'all' | 'pista' | 'flyer'>('all')
  const items = GALLERY.filter((g) => f === 'all' || g.kind === f)
  const lb = useLightbox(items.map((g) => ({ src: g.src, cap: `${g.cap} · ${g.yr}` })))
  return (
    <Wrap wide>
      {!embedded && <SectionHead n="01" title="Archivo visual" eyebrow={`${items.length} imágenes`} />}
      <p className="mb-6 max-w-[60ch] text-[#C2D2E2]">Pistas, backstages y gráfica de nuestras fiestas. Tocá cualquier imagen para verla en grande; se navega con las flechas del teclado o deslizando.</p>
      <div className="mb-6 flex flex-wrap gap-2">
        {([['all', 'Todo'], ['pista', 'Pista y backstage'], ['flyer', 'Gráfica y flyers']] as const).map(([k, l]) => (
          <button key={k} onClick={() => setF(k)} aria-pressed={f === k} className={`mono border px-4 py-2.5 text-[10.5px] ${f === k ? 'border-acc bg-acc text-ink' : 'border-line-2 text-muted hover:text-paper'}`}>{l}</button>
        ))}
      </div>
      <motion.div layout className="columns-2 gap-3 md:columns-3 lg:columns-4 [&>*]:mb-3">
        {items.map((g, i) => (
          <BrandScope key={g.src} brand={g.brand}>
            <motion.button layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} onClick={() => lb.open(i)} className="group relative block w-full overflow-hidden border border-line glow-hover">
              <img src={asset(g.src)} alt={g.cap} className="w-full transition duration-700 group-hover:scale-105" loading="lazy" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink to-transparent p-3 pt-10 text-left opacity-0 transition group-hover:opacity-100">
                <div className="mono text-[10px] text-acc">{g.yr} · {g.kind === 'pista' ? 'Pista' : 'Gráfica'}</div>
                <div className="text-sm font-bold">{g.cap}</div>
              </div>
            </motion.button>
          </BrandScope>
        ))}
      </motion.div>
      <Lightbox {...lb} />
      <p className="mono mt-6 text-[11px] text-muted">¿Tenés fotos de alguna noche? Mandalas por Instagram: el archivo lo armamos entre todos.</p>
    </Wrap>
  )
}

// ---------- MANIFIESTO ----------

export function Video({ src, poster, title, kicker, meta, portrait }: { src: string; poster: string; title: string; kicker: string; meta: string; portrait?: boolean }) {
  const [on, setOn] = useState(false)
  return (
    <div className={`relative overflow-hidden border border-line bg-black ${portrait ? 'aspect-[9/16]' : 'aspect-video'}`}>
      {on ? (
        <video src={asset(src)} poster={asset(poster)} controls autoPlay playsInline className="h-full w-full object-contain" aria-label={title} />
      ) : (
        <button onClick={() => setOn(true)} className="group absolute inset-0 flex flex-col justify-end p-5 text-left">
          <span className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-105" style={{ backgroundImage: bg(poster) }} />
          <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
          <span className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-acc text-ink transition group-hover:scale-110"><Play fill="currentColor" /></span>
          <span className="relative mono text-[10.5px] text-acc">{kicker}</span>
          <span className="relative display text-3xl">{title}</span>
          <span className="relative mono text-[10.5px] text-muted">{meta}</span>
        </button>
      )}
    </div>
  )
}

/**
 * MANIFIESTO — reemplaza a la vieja "historia" con fechas.
 * Frases cortas, en presente y mirando para adelante: +30 años en la escena
 * son respaldo, no nostalgia. Los textos se editan en MANIFESTO.
 */
const MANIFESTO: { t: string; hi: string; d: string }[] = [
  { t: 'La pista', hi: 'no tiene edad.', d: 'Cambiaron los equipos, los celulares y los nombres. La pista sigue siendo el mismo lugar: donde nadie te pregunta quién sos ni de dónde venís.' },
  { t: 'No seguimos la escena.', hi: 'La hacemos.', d: 'No esperamos a que algo esté de moda para traerlo. Lo traemos para que pase. Esa es la única regla.' },
  { t: 'Cada noche', hi: 'es la primera.', d: 'Para alguien siempre es su primera rave. Y la armamos como si también fuera la nuestra.' },
  { t: 'El sonido', hi: 'manda.', d: 'Sistema, line up, horarios: todo se decide pensando en la pista, no en la foto.' },
  { t: 'Cuidarnos', hi: 'es parte de la fiesta.', d: 'Agua, respeto y el de al lado. Sin eso no hay rave que valga.' },
  { t: 'Lo que viene', hi: 'es lo que más nos importa.', d: '+30 años en la escena no son un recuerdo: son la razón para ir por más. 2027 recién empieza.' },
]

function Statement({ m, i }: { m: (typeof MANIFESTO)[number]; i: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-15% 0px' }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="grid gap-4 border-t border-line py-14 md:grid-cols-[110px_1fr_minmax(0,380px)] md:items-end md:gap-10 md:py-20">
      <span className="label text-[11px]! text-acc">{String(i + 1).padStart(2, '0')}</span>
      <h3 className="display text-[clamp(40px,6.6vw,104px)]">{m.t} <span className="chrome-text">{m.hi}</span></h3>
      <p className="text-[#C2D2E2] md:pb-3">{m.d}</p>
    </motion.div>
  )
}

export function Historia() {
  return (
    <div>
      <section className="relative isolate overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_30%,rgba(22,139,255,.22),transparent_55%),radial-gradient(ellipse_at_90%_90%,rgba(157,255,0,.08),transparent_50%)]" />
        <div className="mx-auto max-w-[1400px] px-[clamp(16px,4vw,56px)] pt-20 pb-10 md:pt-28">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="label flex w-fit items-center gap-2 border border-lime px-2.5 py-1 text-[10px]! text-lime">Manifiesto · temporada 2027</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="display mt-6 max-w-[14ch] text-[clamp(38px,8.6vw,140px)]">No venimos del pasado. <span className="chrome-text">Nos adelantamos al futuro.</span></motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-8 max-w-[56ch] text-lg text-[#C2D2E2]">
            Rave Parties Corp. +30 años en la escena y la misma pregunta de siempre: ¿qué va a sonar esta noche? Esto es lo que creemos.
          </motion.p>
        </div>
      </section>

      <section className="mx-auto max-w-[1400px] px-[clamp(16px,4vw,56px)]">
        {MANIFESTO.map((m, i) => <Statement key={i} m={m} i={i} />)}
      </section>

      <PistaBlock />

      <Wrap>
        <SectionHead n="02" title="Así se ve una noche" eyebrow="Open to Close · ocho horas · un viaje" />
        <p className="mb-8 max-w-[58ch] text-[#C2D2E2]">Un artista solo en cabina de principio a fin, sin soporte. El formato más exigente que producimos, y el que mejor cuenta lo que somos.</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-[1fr_1fr_2fr] md:items-start">
          <Video portrait src="web/javi-pano.mp4" poster="javi.jpg" kicker="Retrato en movimiento" title="Javier Bússola" meta="Vertical · tocá para reproducir" />
          <Video portrait src="web/javi-otc.mp4" poster="javicumple26-posteo.jpg" kicker="Registro completo" title="Open to Close" meta="Vertical · con sonido" />
          <div className="col-span-2 md:col-span-1"><Video src="web/javi-pista.mp4" poster="javicumple26-800x380jpg.jpg" kicker="Registro de pista" title="La noche" meta="Horizontal · tocá para reproducir" /></div>
        </div>
      </Wrap>

      <section className="mx-auto max-w-[1400px] px-[clamp(16px,4vw,56px)] pb-24">
        <div className="border border-acc bg-ink-2/80 p-8 backdrop-blur md:p-12">
          <div className="display text-[clamp(34px,5vw,72px)]">Para los que <span className="text-lime">llegan hoy.</span></div>
          <p className="mt-4 max-w-[52ch] text-[#C2D2E2]">Si es tu primera vez, mejor. Te esperamos en la pista.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Btn to="/agenda" size="lg">Ver la agenda</Btn><Btn to="/app" size="lg" variant="ghost">Bajate la app</Btn></div>
        </div>
      </section>
    </div>
  )
}
