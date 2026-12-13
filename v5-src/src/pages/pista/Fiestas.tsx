import { Link, useParams, Navigate } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowUpRight, Bell, BellRing, Check, Play } from 'lucide-react'
import { PARTY_BRANDS, brandBySlug, brandFullName } from '../../data/brands'
import { EVENTS } from '../../data/events'
import { PAST_EVENTS } from '../../data/pastEvents'
import { SETS } from '../../data/sets'
import { GALLERY } from '../../data/gallery'
import { BrandMark, BrandScope, BrandTexture, useBrandTheme } from '../../components/brand'
import { EventPanel } from '../../components/EventPanel'
import { Btn, Reveal, SectionHead } from '../../components/ui'
import { Lightbox, useLightbox } from '../../components/Lightbox'
import { asset, bg } from '../../lib/assets'
import { num } from '../../lib/format'
import { useDemo } from '../../store/demo'
import { toast } from '../../store/toast'

/** Índice: las 5 marcas como portales grandes. */
export function FiestasIndex() {
  return (
    <div className="mx-auto max-w-[1600px] px-[clamp(14px,4vw,56px)] py-14">
      <SectionHead n="01" title="Las fiestas" eyebrow="Cinco marcas · cinco mundos" />
      <div className="grid gap-3 lg:grid-cols-5">
        {PARTY_BRANDS.map((b, i) => (
          <BrandScope key={b.slug} brand={b.slug}>
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
              <Link to={`/fiesta/${b.slug}`} className="group relative isolate flex min-h-[300px] flex-col justify-between overflow-hidden border border-line p-5 glow-hover lg:min-h-[70svh]">
                <div className="absolute inset-0 -z-10 bg-cover bg-center opacity-25 grayscale transition duration-700 group-hover:scale-105 group-hover:opacity-50 group-hover:grayscale-0" style={{ backgroundImage: bg(b.hero) }} />
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-transparent" />
                <BrandTexture texture={b.texture} className="-z-10" />
                <BrandMark brand={b} />
                <div>
                  <div className="display text-[clamp(30px,3.2vw,44px)]">{b.name}<br /><span className="text-acc">{b.name2}</span></div>
                  <div className="mono mt-3 text-[10.5px] tracking-[.16em] text-muted uppercase">{b.kicker}</div>
                  <span className="mono mt-5 flex items-center gap-1 text-[11px] tracking-[.16em] text-acc uppercase">Entrar al mundo <ArrowUpRight size={14} /></span>
                </div>
              </Link>
            </motion.div>
          </BrandScope>
        ))}
      </div>
    </div>
  )
}

/** Perfil de cada fiesta: toda la página toma su color y su textura. */
export default function Fiesta() {
  const { slug = '' } = useParams()
  const b = brandBySlug(slug)
  useBrandTheme(b.slug)
  const { follows, toggleFollow } = useDemo()
  const following = follows.includes(b.slug)
  const next = EVENTS.filter((e) => e.brand === b.slug)
  const past = PAST_EVENTS.filter((p) => p.brand === b.slug)
  const sets = SETS.filter((s) => s.brand === b.slug && !s.exclusiveFor)
  const photos = [...new Set([...b.photos, ...GALLERY.filter((g) => g.brand === b.slug).map((g) => g.src)])]
  const lb = useLightbox(photos.map((p) => ({ src: p, cap: GALLERY.find((g) => g.src === p)?.cap ?? brandFullName(b) })))
  if (!PARTY_BRANDS.some((p) => p.slug === slug)) return <Navigate to="/fiestas" replace />

  return (
    <div>
      <section className="relative isolate flex min-h-[86svh] flex-col justify-end overflow-hidden px-[clamp(14px,4vw,56px)] pt-24 pb-12">
        <motion.div className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: bg(b.hero), filter: b.slug === 'jb' ? 'grayscale(1) contrast(1.15)' : 'saturate(.8)' }} initial={{ scale: 1.2, opacity: 0 }} animate={{ scale: 1, opacity: 0.45 }} transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/75 to-ink/30" />
        <BrandTexture texture={b.texture} className="-z-10" />
        <div className="mx-auto w-full max-w-[1400px]">
          {b.logo && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}><BrandMark brand={b} size="lg" /></motion.div>}
          <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 1, ease: [0.16, 1, 0.3, 1] }} className={`display mt-8 text-[clamp(54px,11vw,170px)] ${b.slug === 'trance' ? 'glitch' : ''}`}>
            {b.name}{b.name2 && <><br /><span className="text-acc">{b.name2}</span></>}
          </motion.h1>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Btn size="lg" variant={following ? 'ghost' : 'primary'} icon={following ? <BellRing size={15} /> : <Bell size={15} />}
              onClick={() => { toggleFollow(b.slug); toast(following ? `Dejaste de seguir ${brandFullName(b)}` : `Ahora seguís ${brandFullName(b)}. Te avisamos primero.`, 'ok') }}>
              {following ? 'Siguiendo' : 'Seguir esta fiesta'}
            </Btn>
            {next[0] && <Btn to={`/evento/${next[0].id}`} variant="ghost" size="lg">Próxima fecha →</Btn>}
            <span className="mono text-[11px] tracking-[.18em] text-muted uppercase">{b.kicker}</span>
          </div>
        </div>
      </section>

      {/* contador de 8 horas para Open to Close */}
      {b.slug === 'jb' && <EightHours />}

      <section className="mx-auto grid max-w-[1400px] gap-10 px-[clamp(14px,4vw,56px)] py-16 lg:grid-cols-[1.3fr_1fr]">
        <Reveal>
          <span className="eyebrow text-acc!">Manifiesto</span>
          <p className="mt-4 text-[clamp(24px,3vw,40px)] leading-[1.15] font-bold tracking-tight">{b.manifesto}</p>
          <p className="mt-6 max-w-[60ch] text-[#C2D2E2]">{b.history}</p>
          <div className="mt-6 flex flex-wrap gap-2">{b.sound.map((s) => <span key={s} className="mono border border-[rgba(var(--acc-rgb),.4)] px-3 py-1.5 text-[10.5px] tracking-[.14em] text-acc uppercase">{s}</span>)}</div>
        </Reveal>
        <Reveal delay={0.1} className="grid grid-cols-2 gap-px self-start bg-line">
          {b.facts.map(([k, v]) => <div key={k} className="bg-ink p-5"><div className="eyebrow mb-2">{k}</div><div className="text-lg font-black uppercase">{v}</div></div>)}
          <div className="bg-ink p-5"><div className="eyebrow mb-2">En la pista (últimas)</div><div className="text-lg font-black">{num(past.reduce((a, p) => a + p.attendance, 0))}</div></div>
          <div className="bg-ink p-5"><div className="eyebrow mb-2">Seguidores en RPC OS</div><div className="text-lg font-black">{num(2140 + b.slug.length * 311 + (following ? 1 : 0))}</div></div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-10">
        <SectionHead n="01" title="Próximas fechas" eyebrow={next.length ? `${next.length} anunciada${next.length > 1 ? 's' : ''}` : 'Pronto'} />
        <div className="space-y-4">{next.map((e, i) => <EventPanel key={e.id} event={e} index={i} />)}</div>
        {!next.length && <p className="text-muted">Todavía no hay fecha. Seguí la fiesta y te avisamos antes que a nadie.</p>}
      </section>

      {photos.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-10">
          <SectionHead n="02" title="Fotos" eyebrow="Del archivo" />
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {photos.map((p, i) => (
              <button key={p} onClick={() => lb.open(i)} className={`group overflow-hidden border border-line ${i === 0 ? 'col-span-2 row-span-2' : ''}`}>
                <img src={asset(p)} alt={GALLERY.find((g) => g.src === p)?.cap ?? ''} className="aspect-square h-full w-full object-cover transition duration-700 group-hover:scale-105" loading="lazy" />
              </button>
            ))}
          </div>
          <Lightbox {...lb} />
        </section>
      )}

      {sets.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-10">
          <SectionHead n="03" title="Sets" eyebrow="Escuchá la fiesta" />
          <div className="grid gap-3 md:grid-cols-2">
            {sets.map((s) => (
              <Link key={s.id} to="/sets" className="group flex items-center gap-4 border border-line p-3 glow-hover">
                <img src={asset(s.art)} alt="" className="size-20 object-cover" />
                <div className="min-w-0 flex-1"><div className="mono text-[10px] tracking-[.16em] text-acc uppercase">{s.artist} · {s.year}</div><div className="truncate font-bold">{s.title}</div><div className="mono text-[11px] text-muted">{s.duration}</div></div>
                <span className="grid size-10 place-items-center rounded-full bg-acc text-ink"><Play size={16} fill="currentColor" /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-10">
        <SectionHead n="04" title="Historia" eyebrow="Ediciones recientes" />
        <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
          {past.map((p) => (
            <div key={p.id} className="flex gap-4 bg-ink p-5">
              <Check className="mt-1 shrink-0 text-acc" size={16} />
              <div><div className="mono text-[10.5px] tracking-[.16em] text-acc uppercase">{new Date(p.date).getFullYear()} · {p.venue}</div><div className="font-black uppercase">{p.name} · {p.sub}</div><div className="mt-1 text-sm text-muted">{p.highlight}</div></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

/** Cronómetro de 8 horas (Open to Close): avanza en loop como demo del formato. */
function EightHours() {
  return (
    <section className="border-y border-line bg-black">
      <div className="mx-auto grid max-w-[1400px] items-center gap-6 px-[clamp(14px,4vw,56px)] py-10 md:grid-cols-[auto_1fr]">
        <div className="mono text-[11px] tracking-[.2em] text-acc2 uppercase">00:00 → 08:00 · sin soporte</div>
        <div className="relative h-14 border border-white/20">
          <motion.div className="absolute inset-y-0 left-0 bg-white" initial={{ width: '0%' }} whileInView={{ width: '100%' }} transition={{ duration: 16, ease: 'linear', repeat: Infinity }} viewport={{ once: false }} />
          <div className="absolute inset-0 flex">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="flex-1 border-r border-white/20 last:border-0"><span className="mono ml-1 text-[10px] text-acc2 mix-blend-difference">{String(i).padStart(2, '0')}h</span></div>)}</div>
        </div>
      </div>
    </section>
  )
}
