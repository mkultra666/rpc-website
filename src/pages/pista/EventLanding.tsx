import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowDown, ArrowUpRight, CalendarDays, Clock, MapPin, MessageCircle, Play, Shuffle, Ticket, Volume2, VolumeX } from 'lucide-react'
import { EventHero, eventTheme } from '../../components/EventHero'
import { Btn, Modal } from '../../components/ui'
import { RRPP, eventFile, rrppWhatsApp, type RealEvent } from '../../data/realEvents'
import { money } from '../../lib/format'
import { Video } from './Media'
import { YouTubeEmbed, YouTubeSet } from '../../components/YouTubeGallery'
import { asset } from '../../lib/assets'
import './event-landing.css'
import { IG_HANDLE, IG_URL, IgBanner } from '../../components/Instagram'

const sections = [{ id: 'experiencia', label: 'La experiencia' }, { id: 'artistas', label: 'Artistas' }, { id: 'videos', label: 'Videos' }, { id: 'lugar', label: 'Cómo llegar' }, { id: 'entradas', label: 'Entradas' }, { id: 'rrpp', label: 'RRPP' }, { id: 'info', label: 'Info útil' }]
const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
const ICONS = { date: CalendarDays, time: Clock, place: MapPin }

/** "¿No sabés a quién comprarle?": baraja los RRPP unos instantes y frena en uno al azar (nunca repite el anterior). */
function RandomRrpp({ event, onPick }: { event: RealEvent; onPick: (i: number | null) => void }) {
  const [shown, setShown] = useState<number | null>(null)
  const [rolling, setRolling] = useState(false)
  const timer = useRef<number>(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const roll = () => {
    if (rolling) return
    const n = RRPP.length
    let final = Math.floor(Math.random() * n)
    if (final === shown) final = (final + 1 + Math.floor(Math.random() * (n - 1))) % n
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(final); onPick(final); return }
    setRolling(true); onPick(null)
    let step = 0, i = shown ?? 0
    const steps = 14 + ((final - (i + 14)) % n + n) % n // termina justo en el elegido
    const tick = () => {
      i = (i + 1) % n; step++
      setShown(i); onPick(i)
      if (step < steps) timer.current = window.setTimeout(tick, 40 + step * step * 0.6)
      else setRolling(false)
    }
    tick()
  }
  const r = shown === null ? null : RRPP[shown]
  return (
    <div className={`evl-random ${rolling ? 'is-rolling' : ''}`}>
      <div className="evl-random-copy">
        <strong>¿No sabés a quién comprarle?</strong>
        <span>Tirate un random y conocé a los mejores.</span>
      </div>
      <div className="evl-random-result" aria-live="polite">
        {r
          ? <><span className="evl-random-name">{r.name}</span>{!rolling && <a href={rrppWhatsApp(r, event)} target="_blank" rel="noopener noreferrer" className="evl-random-wa"><MessageCircle size={15} /> Escribile a {r.name.split(' ')[0]}</a>}</>
          : <span className="evl-random-name is-empty">???</span>}
      </div>
      <Btn size="lg" onClick={roll} disabled={rolling} icon={<Shuffle size={16} />}>{r && !rolling ? 'Tirar de nuevo' : 'Random RRPP'}</Btn>
    </div>
  )
}

/** Video de fondo de una tarjeta: muteado y en loop; se carga recién cuando aparece en pantalla y se pausa al salir. */
function BgVideo({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const v = ref.current
    if (!v || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { setOn(true); v.play().catch(() => {}) } else v.pause() }, { threshold: 0.15 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  useEffect(() => { if (on) ref.current?.play().catch(() => {}) }, [on])
  const [muted, setMuted] = useState(true)
  const toggle = () => {
    const v = ref.current
    if (!v) return
    if (!on) setOn(true)
    v.muted = !muted
    setMuted(!muted)
    v.play().catch(() => {})
  }
  return (
    <>
      <video ref={ref} className="evl-javi-photo" src={on ? asset(src) : undefined} poster={asset(poster)} muted={muted} loop playsInline preload="none" aria-label="Video de Javier Bússola en cabina" />
      <button type="button" onClick={toggle} className="evl-sound" aria-pressed={!muted} aria-label={muted ? 'Activar el sonido del video' : 'Silenciar el video'}>
        {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}<span>{muted ? 'Activar sonido' : 'Sonido activado'}</span>
      </button>
    </>
  )
}

/** Landing de una fecha real: todo sale de data/realEvents.ts. */
export default function EventLanding({ event: e }: { event: RealEvent }) {
  const [flyerOpen, setFlyerOpen] = useState(false)
  const [pick, setPick] = useState<number | null>(null)
  const [ytOpen, setYtOpen] = useState<{ id: string; label: string } | null>(null)
  const L = e.landing
  const f = (n: string) => asset(n.includes('/') ? n : eventFile(e, n))
  useEffect(() => {
    const previous = document.title
    document.title = `${L.title} · Rave Parties Corp`
    return () => { document.title = previous }
  }, [L.title])
  return (
    <div className="ev-landing" style={eventTheme(e)}>
      <EventHero event={e} landing />
      <nav className="evl-section-nav" aria-label="Secciones del evento">
        <span>{L.navLabel}</span>
        <div>{sections.filter((x) => x.id !== 'videos' || L.videos || L.yt).map(({ id, label }) => <button key={id} onClick={() => scrollTo(id)}>{label}<ArrowDown size={12} /></button>)}</div>
      </nav>

      <section id="experiencia" className="evl-section evl-intro">
        <div>{L.intro.marks && <div className="evl-marks">{L.intro.marks.map((m) => <img key={m.src} src={f(m.src)} alt={m.alt} width={m.w} height={m.h} loading="lazy" />)}</div>}<span className="evl-eyebrow">{L.intro.eyebrow}</span><h2>{L.intro.h[0]}<br /><em>{L.intro.h[1]}</em></h2></div>
        <div className="evl-intro-copy">{L.intro.body.map((p) => <p key={p}>{p}</p>)}<button onClick={() => setFlyerOpen(true)} className="evl-text-link">Ver flyer oficial <ArrowUpRight size={16} /></button></div>
        <div className="evl-facts">
          {L.facts.map((x) => { const I = ICONS[x.icon]; return <div key={x.label}><I /><span>{x.label}</span><strong>{x.value}</strong></div> })}
        </div>
      </section>

      <section id="artistas" className="evl-section">
        <div className="evl-section-heading"><div><span className="evl-eyebrow">{L.artists.eyebrow}</span><h2>{L.artists.h[0]} <em>{L.artists.h[1]}</em></h2></div>{L.artists.note && <span className="evl-announcement">{L.artists.note}</span>}</div>
        <div className={`evl-lineup ${L.artists.cards.length === 1 ? 'is-single' : ''}`}>
          {L.artists.cards.map((c) => c.kind === 'cutout'
            ? (
              <article key={c.logo.alt} className="evl-blazy-card">
                <img className="evl-artist-bg" src={f(c.bg)} alt="" loading="lazy" />
                <img className="evl-blazy-photo" src={f(c.photo.src)} alt={c.photo.alt} loading="lazy" width={c.photo.w} height={c.photo.h} />
                <div className="evl-artist-caption"><span className="evl-eyebrow">{c.eyebrow}</span><h3><img src={f(c.logo.src)} alt={c.logo.alt} width={c.logo.w} height={c.logo.h} />{c.flag && <span role="img" aria-label={c.flag[1]}>{c.flag[0]}</span>}</h3></div>
              </article>
            ) : (
              <article key={c.alt} className="evl-javi-card">
                {c.video ? <BgVideo src={c.video} poster={c.img} /> : <img className="evl-javi-photo" src={asset(c.img)} alt={c.alt} loading="lazy" />}
                <div className="evl-artist-caption"><span className="evl-eyebrow">{c.eyebrow}</span>{c.logo ? <h3 className="evl-artist-logo"><img src={f(c.logo.src)} alt={c.logo.alt} width={c.logo.w} height={c.logo.h} loading="lazy" /></h3> : <h3>{c.title[0]}<br />{c.title[1]}</h3>}{c.ytSet && <button onClick={() => setYtOpen(c.ytSet!)} className="evl-ytset"><Play size={14} fill="currentColor" /> {c.ytSet.label}</button>}{c.marks && <div className="evl-card-marks">{c.marks.map((m) => <img key={m.src} src={f(m.src)} alt={m.alt} width={m.w} height={m.h} loading="lazy" />)}</div>}</div>
              </article>
            ))}
        </div>
        <p className="evl-small">Artistas anunciados en <a href={e.ticketsUrl} target="_blank" rel="noopener noreferrer">{e.ticketsVendor} ↗</a>.{L.artists.footnote ? ` ${L.artists.footnote}` : ''}</p>
      </section>

      {L.yt && (
        <section id="videos" className="evl-section evl-videos">
          <div className="evl-section-heading"><div><span className="evl-eyebrow">{L.yt.eyebrow}</span><h2>{L.yt.h[0]} <em>{L.yt.h[1]}</em></h2></div>{L.yt.text && <p className="evl-rrpp-lead">{L.yt.text}</p>}</div>
          <YouTubeSet ids={L.yt.ids} />
        </section>
      )}

      {L.videos && (
        <section id="videos" className="evl-section evl-videos">
          <div className="evl-section-heading"><div><span className="evl-eyebrow">{L.videos.eyebrow}</span><h2>{L.videos.h[0]} <em>{L.videos.h[1]}</em></h2></div>{L.videos.text && <p className="evl-rrpp-lead">{L.videos.text}</p>}</div>
          <div className={`evl-video-grid ${L.videos.items.every((v) => v.portrait) ? 'is-portraits' : ''}`}>
            {L.videos.items.map((v) => <div key={v.src} className={v.portrait ? '' : 'is-wide'}><Video {...v} /></div>)}
          </div>
        </section>
      )}

      <section id="lugar" className="evl-place">
        <img src={f(L.place.img)} alt={L.place.imgAlt} loading="lazy" style={L.place.imgPosition ? { objectPosition: L.place.imgPosition } : undefined} />
        <div className="evl-place-content">{L.place.logo && <img className="evl-place-logo" src={f(L.place.logo.src)} alt={L.place.logo.alt} width={L.place.logo.w} height={L.place.logo.h} loading="lazy" />}<span className="evl-eyebrow">{L.place.eyebrow}</span><h2>{L.place.h[0]}<br /><em>{L.place.h[1]}</em></h2><p>{e.address}</p><p className="evl-place-note">{L.place.note[0]}<br />{L.place.note[1]}</p><Btn href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.mapsQuery)}`} size="lg" icon={<MapPin size={16} />}>Cómo llegar</Btn></div>
        {L.place.credit && <span className="evl-place-credit">{L.place.credit}</span>}
      </section>

      <section id="entradas" className="evl-section evl-tickets">
        <div><span className="evl-eyebrow">{L.tickets.eyebrow}</span><h2>{L.tickets.h[0]}<br /><em>{L.tickets.h[1]}</em></h2><p>{L.tickets.sub}</p></div>
        <div className="evl-ticket-box">
          <div className="evl-ticket-head"><Ticket size={26} /><div><h3>Opciones de entradas</h3><span>Precios en {e.ticketsVendor} al {e.pricesChecked}</span></div></div>
          <ul className="evl-ticket-list">
            {e.tickets.map((t) => (
              <li key={t.id} className={`is-${t.kind}`}>
                <div><strong>{t.name}</strong>{t.desc && <span>{t.desc}</span>}</div>
                <b>{money(t.price)}</b>
              </li>
            ))}
          </ul>
          <Btn href={e.ticketsUrl} size="lg" icon={<ArrowUpRight size={17} />}>Comprar en {e.ticketsVendor}</Btn>
          <span>Seguí todas las novedades en <a href={IG_URL} target="_blank" rel="noopener noreferrer">{IG_HANDLE} ↗</a>. {e.ticketsVendor} suma su service charge. ¿Sin service charge? <a href="#rrpp" onClick={(ev) => { ev.preventDefault(); scrollTo('rrpp') }}>Comprale a un RRPP ↓</a></span>
        </div>
      </section>

      <section id="rrpp" className="evl-section evl-rrpp">
        <div className="evl-section-heading"><div><span className="evl-eyebrow">05 / Sin service charge</span><h2>RRPP <em>oficiales.</em></h2></div><p className="evl-rrpp-lead">Comprá directamente con nuestros RRPP oficiales por WhatsApp y te ahorrás el service charge.</p></div>
        <ul className="evl-rrpp-grid">
          {RRPP.map((r, i) => (
            <li key={r.name} className={pick === i ? 'is-picked' : ''}><a href={rrppWhatsApp(r, e)} target="_blank" rel="noopener noreferrer" aria-label={`Escribirle a ${r.name} por WhatsApp, ${r.phone}`}>
              <span className="evl-rrpp-name">{r.name}</span>
              <span className="evl-rrpp-phone"><MessageCircle size={14} />{r.phone}</span>
              <ArrowUpRight className="evl-rrpp-go" size={16} />
            </a></li>
          ))}
        </ul>
        <RandomRrpp event={e} onPick={setPick} />
        <p className="evl-small">Solo estos son los RRPP oficiales de Rave Parties Corp.</p>
        <IgBanner className="mt-8" text="Nuevos artistas, cambios de tanda y todo lo de esta fecha se anuncia primero ahí." />
      </section>

      <section id="info" className="evl-section evl-info">
        <div><span className="evl-eyebrow">06 / Antes de salir</span><h2>Todo <em>listo.</em></h2><p>La información para organizar tu noche.</p></div>
        <div>{L.faq.map(([q, a]) => <details key={q}><summary>{q}<span aria-hidden>+</span></summary><p>{a}</p></details>)}<p className="evl-small">Horarios e información de venta: <a href={e.ticketsUrl} target="_blank" rel="noopener noreferrer">publicación oficial en {e.ticketsVendor} ↗</a>.</p></div>
      </section>
      <div className="evl-back"><Link to="/agenda">← Todas las fechas</Link><Btn href={e.ticketsUrl} icon={<Ticket size={15} />}>Comprar entradas</Btn></div>
      <Modal open={!!ytOpen} onClose={() => setYtOpen(null)} title={ytOpen?.label ?? ''}>{ytOpen && <YouTubeEmbed id={ytOpen.id} title={ytOpen.label} />}</Modal>
      <Modal open={flyerOpen} onClose={() => setFlyerOpen(false)} title={`${e.name} · Flyer oficial`}><img src={f(e.flyer ?? 'flyer.webp')} alt={`Flyer oficial de ${e.name}`} width={1080} height={1350} className="mx-auto max-h-[72svh] w-auto object-contain" /></Modal>
    </div>
  )
}
