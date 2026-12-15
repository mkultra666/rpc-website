import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ArrowDown, ArrowUpRight, CalendarDays, Clock, MapPin, MessageCircle, Shuffle, Ticket } from 'lucide-react'
import GetOutHero from '../../components/GetOutHero'
import { Btn, Modal } from '../../components/ui'
import { GET_OUT_2027 as event, GET_OUT_PRICES_CHECKED, GET_OUT_RRPP, GET_OUT_TICKETS } from '../../data/getOut2027'
import { money } from '../../lib/format'
import { asset } from '../../lib/assets'
import './get-out-landing.css'

const file = (name: string) => asset(`events/get-out-2027/${name}`)
const sections = [{ id: 'experiencia', label: 'La experiencia' }, { id: 'artistas', label: 'Artistas' }, { id: 'lugar', label: 'Cómo llegar' }, { id: 'rrpp', label: 'RRPP' }, { id: 'info', label: 'Info útil' }]
const faq = [
  ['¿Cuándo es?', 'El sábado 20 y domingo 21 de febrero de 2027. CentralTicket publica el inicio a las 14:00 del sábado y el cierre a las 08:00 del domingo.'],
  ['¿Cuánto sale?', 'Preventa: entrada general $60.000; general con traslado ida y vuelta (13 h, 16 h, 20 h o desde La Plata) $90.000; estacionamiento $20.000. Precios de CentralTicket, sin su service charge.'],
  ['¿Dónde compro mi entrada?', 'En CentralTicket (link en esta página) o directamente con nuestros RRPP oficiales por WhatsApp. Con los RRPP te ahorrás el service charge.'],
  ['¿Quiénes tocan?', 'Blazy es el primer artista confirmado del anuncio de Get Out 2027. Javier Bússola también figura en la publicación de CentralTicket. Más artistas por anunciar.'],
  ['¿Dónde es y cómo llego?', 'En Estancia Shibumi, Ruta 6 km 74, San Vicente, Buenos Aires. Usá el enlace a Google Maps de esta página para planificar tu viaje.'],
  ['¿Ya están los Set Times?', 'Todavía no están publicados en esta página. Los horarios de cada artista se anunciarán más cerca del evento.'],
]

/** "¿No sabés a quién comprarle?": baraja los RRPP unos instantes y frena en uno al azar (nunca repite el anterior). */
function RandomRrpp({ onPick }: { onPick: (i: number | null) => void }) {
  const [shown, setShown] = useState<number | null>(null)
  const [rolling, setRolling] = useState(false)
  const timer = useRef<number>(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const roll = () => {
    if (rolling) return
    const n = GET_OUT_RRPP.length
    let final = Math.floor(Math.random() * n)
    if (final === shown) final = (final + 1 + Math.floor(Math.random() * (n - 1))) % n
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) { setShown(final); onPick(final); return }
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
  const r = shown === null ? null : GET_OUT_RRPP[shown]
  return (
    <div className={`go-random ${rolling ? 'is-rolling' : ''}`}>
      <div className="go-random-copy">
        <strong>¿No sabés a quién comprarle?</strong>
        <span>Tirate un random y conocé a los mejores.</span>
      </div>
      <div className="go-random-result" aria-live="polite">
        {r
          ? <><span className="go-random-name">{r.name}</span>{!rolling && <a href={r.wa} target="_blank" rel="noopener noreferrer" className="go-random-wa"><MessageCircle size={15} /> Escribile a {r.name.split(' ')[0]}</a>}</>
          : <span className="go-random-name is-empty">???</span>}
      </div>
      <Btn size="lg" onClick={roll} disabled={rolling} icon={<Shuffle size={16} />}>{r && !rolling ? 'Tirar de nuevo' : 'Random RRPP'}</Btn>
    </div>
  )
}

export default function GetOut2027() {
  const [flyerOpen, setFlyerOpen] = useState(false)
  const [pick, setPick] = useState<number | null>(null)
  useEffect(() => {
    const previous = document.title
    document.title = 'Get Out of the City 2027 · Blazy · Rave Parties Corp'
    return () => { document.title = previous }
  }, [])
  return (
    <div className="getout-landing">
      <GetOutHero landing />
      <nav className="go-section-nav" aria-label="Secciones del evento">
        <span>Get Out / 2027</span>
        <div>{sections.map(({ id, label }) => <button key={id} onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })}>{label}<ArrowDown size={12} /></button>)}</div>
      </nav>

      <section id="experiencia" className="go-section go-intro">
        <div><span className="go-eyebrow">01 / Una nueva salida</span><h2>Fuera de<br /><em>la ciudad.</em></h2></div>
        <div className="go-intro-copy"><p>Nos volvemos a encontrar al aire libre. Psytrance, naturaleza y el atardecer de San Vicente: Get Out of the City abre su temporada 2027 en Estancia Shibumi.</p><p>Una International Edition para vivir el día, atravesar la noche y encontrarnos en la pista.</p><button onClick={() => setFlyerOpen(true)} className="go-text-link">Ver flyer oficial <ArrowUpRight size={16} /></button></div>
        <div className="go-facts">
          <div><CalendarDays /><span>La fecha</span><strong>20 & 21 FEB 2027</strong></div>
          <div><Clock /><span>Del sábado al domingo</span><strong>14:00 → 08:00</strong></div>
          <div><MapPin /><span>San Vicente · Buenos Aires</span><strong>Estancia Shibumi</strong></div>
        </div>
      </section>

      <section id="artistas" className="go-section">
        <div className="go-section-heading"><div><span className="go-eyebrow">02 / El mejor psytrance del mundo</span><h2>Primeros <em>nombres.</em></h2></div><span className="go-announcement">Más artistas por anunciar</span></div>
        <div className="go-lineup">
          <article className="go-blazy-card">
            <img className="go-artist-bg" src={file('landscape.webp')} alt="" loading="lazy" />
            <img className="go-blazy-photo" src={file('blazy-cutout.webp')} alt="Blazy" loading="lazy" width={1024} height={1536} />
            <div className="go-artist-caption"><span className="go-eyebrow">Primer artista confirmado · Brasil</span><h3><img src={file('blazy-logo.png')} alt="Blazy" width={975} height={194} /><span role="img" aria-label="Brasil">🇧🇷</span></h3></div>
          </article>
          <article className="go-javi-card">
            <img className="go-javi-photo" src={asset('javi.jpg')} alt="Javier Bússola en cabina" loading="lazy" />
            <div className="go-artist-caption"><span className="go-eyebrow">Rave Parties Corp</span><h3>Javier<br />Bússola</h3></div>
          </article>
        </div>
        <p className="go-small">Artistas anunciados en <a href={event.tickets} target="_blank" rel="noopener noreferrer">CentralTicket ↗</a>. El lineup se seguirá ampliando.</p>
      </section>

      <section id="lugar" className="go-place">
        <img src={file('landscape.webp')} alt="Paisaje de la gráfica de Get Out of the City: campo y cielo al atardecer" loading="lazy" />
        <div className="go-place-content"><span className="go-eyebrow">03 / El punto de encuentro</span><h2>Estancia<br /><em>Shibumi.</em></h2><p>{event.address}</p><p className="go-place-note">La ciudad queda atrás.<br />Nos vemos al aire libre.</p><Btn href={event.maps} size="lg" icon={<MapPin size={16} />}>Cómo llegar</Btn></div>
        <span className="go-place-credit">Gráfica oficial del evento</span>
      </section>

      <section id="entradas" className="go-section go-tickets">
        <div><span className="go-eyebrow">04 / Tu próxima salida</span><h2>Vení a vivir<br /><em>Get Out<br />of the City.</em></h2><p>20 & 21 de febrero · Estancia Shibumi</p></div>
        <div className="go-ticket-box">
          <div className="go-ticket-head"><Ticket size={26} /><div><h3>Opciones de entradas</h3><span>Preventa · precios en CentralTicket al {GET_OUT_PRICES_CHECKED}</span></div></div>
          <ul className="go-ticket-list">
            {GET_OUT_TICKETS.map((t) => (
              <li key={t.id} className={`is-${t.kind}`}>
                <div><strong>{t.name}</strong>{'desc' in t && <span>{t.desc}</span>}</div>
                <b>{money(t.price)}</b>
              </li>
            ))}
          </ul>
          <Btn href={event.tickets} size="lg" icon={<ArrowUpRight size={17} />}>Comprar en CentralTicket</Btn>
          <span>Hasta 5 por compra. CentralTicket suma su service charge. ¿Sin service charge? <a href="#rrpp" onClick={(e) => { e.preventDefault(); document.getElementById('rrpp')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>Comprale a un RRPP ↓</a></span>
        </div>
      </section>

      <section id="rrpp" className="go-section go-rrpp">
        <div className="go-section-heading"><div><span className="go-eyebrow">05 / Sin service charge</span><h2>RRPP <em>oficiales.</em></h2></div><p className="go-rrpp-lead">Comprá directamente con nuestros RRPP oficiales por WhatsApp y te ahorrás el service charge.</p></div>
        <ul className="go-rrpp-grid">
          {GET_OUT_RRPP.map((r, i) => (
            <li key={r.name} className={pick === i ? 'is-picked' : ''}><a href={r.wa} target="_blank" rel="noopener noreferrer" aria-label={`Escribirle a ${r.name} por WhatsApp, ${r.phone}`}>
              <span className="go-rrpp-name">{r.name}</span>
              <span className="go-rrpp-phone"><MessageCircle size={14} />{r.phone}</span>
              <ArrowUpRight className="go-rrpp-go" size={16} />
            </a></li>
          ))}
        </ul>
        <RandomRrpp onPick={setPick} />
        <p className="go-small">Solo estos son los RRPP oficiales de Rave Parties Corp para Get Out of the City.</p>
      </section>

      <section id="info" className="go-section go-info">
        <div><span className="go-eyebrow">06 / Antes de salir</span><h2>Todo <em>listo.</em></h2><p>La información para organizar tu Get Out.</p></div>
        <div>{faq.map(([q, a]) => <details key={q}><summary>{q}<span aria-hidden>+</span></summary><p>{a}</p></details>)}<p className="go-small">Horarios e información de venta: <a href={event.tickets} target="_blank" rel="noopener noreferrer">publicación oficial en CentralTicket ↗</a>.</p></div>
      </section>
      <div className="go-back"><Link to="/">← Volver a RPC</Link><Btn href={event.tickets} icon={<Ticket size={15} />}>Comprar entradas</Btn></div>
      <Modal open={flyerOpen} onClose={() => setFlyerOpen(false)} title="Get Out of the City · Flyer oficial"><img src={file('flyer.webp')} alt="Flyer oficial de Get Out of the City, 20 y 21 de febrero de 2027 en Estancia Shibumi, con Blazy" width={1080} height={1350} className="mx-auto max-h-[72svh] w-auto object-contain" /></Modal>
    </div>
  )
}
