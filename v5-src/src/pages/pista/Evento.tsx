import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { motion } from 'framer-motion'
import { Bell, BellRing, Clock, Crown, Lock, MapPin, Minus, Navigation, Plus, Route as RouteIcon, UserPlus, Check } from 'lucide-react'
import { ARTISTS, BOILER_PERKS, MAX_PER_PURCHASE, eventById } from '../../data/events'
import { brandBySlug, brandFullName } from '../../data/brands'
import { BrandScope, BrandTexture, useBrandTheme, BrandMark } from '../../components/brand'
import { EventArt } from '../../components/Flyer'
import { TierList, VenueLine } from '../../components/EventPanel'
import { Badge, Btn, Reveal, SectionHead, Switch } from '../../components/ui'
import { Countdown, SetPreview } from '../../components/widgets'
import { money } from '../../lib/format'
import { activeTier, useDemo, useEventTiers } from '../../store/demo'
import { toast } from '../../store/toast'

export default function Evento() {
  const { id = '' } = useParams()
  const ev = eventById(id)
  useBrandTheme(ev?.brand)
  const tiers = useEventTiers(id)
  const nav = useNavigate()
  const { waitlist, joinWaitlist, route, toggleRoute, followArtists, toggleArtist } = useDemo()
  const [tierId, setTierId] = useState(() => activeTier(tiers)?.id ?? '')
  const [qty, setQty] = useState(2)
  const [alerts, setAlerts] = useState(true)
  if (!ev) return <Navigate to="/agenda" replace />
  const b = brandBySlug(ev.brand)
  const tier = tiers.find((t) => t.id === tierId)
  const soldOut = tiers.filter((t) => t.status === 'soldout')
  const boiler = tiers.find((t) => t.kind === 'boiler')
  const go = () => tier && nav(`/checkout/${ev.id}?tier=${tier.id}&qty=${qty}`)

  return (
    <div>
      {/* cabecera */}
      <section className="relative isolate overflow-hidden border-b border-line">
        <BrandTexture texture={b.texture} className="-z-10" />
        <div className="mx-auto grid max-w-[1400px] gap-8 px-[clamp(14px,4vw,56px)] py-10 md:grid-cols-[minmax(0,420px)_1fr] md:py-16">
          <motion.div initial={{ opacity: 0, y: 30, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            <EventArt event={ev} className="border border-line-2 shadow-[0_40px_120px_-30px_rgba(var(--acc-rgb),.55)]" />
          </motion.div>
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-3"><BrandMark brand={b} size="sm" /><span className="mono text-[11px] tracking-[.18em] text-acc uppercase">{brandFullName(b)}</span></div>
            <h1 className={`display mt-5 text-[clamp(48px,8vw,112px)] ${ev.brand === 'trance' ? 'glitch' : ''}`}>{ev.name}</h1>
            <div className="mt-2 text-lg font-bold tracking-wide text-muted uppercase">{ev.sub}</div>
            <div className="mt-6"><VenueLine event={ev} /></div>
            <div className="mt-6 max-w-lg"><Countdown target={new Date(ev.date)} /></div>
            <p className="mt-6 max-w-[58ch] text-[#C2D2E2]">{ev.lede}</p>
            {ev.note && <p className="mt-4 max-w-[58ch] border-l-2 border-acc pl-4 text-sm text-paper">{ev.note}</p>}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1400px] gap-12 px-[clamp(14px,4vw,56px)] py-14 lg:grid-cols-[1fr_420px]">
        <div className="min-w-0 space-y-16">
          {/* lineup */}
          <section>
            <SectionHead title="Lineup" eyebrow="Tocá play · preview del set" />
            <div className="grid gap-3 md:grid-cols-2">
              {ev.lineup.map((aid, i) => {
                const a = ARTISTS[aid]
                const f = followArtists.includes(aid)
                return (
                  <Reveal key={aid} delay={i * 0.06} className="border border-line bg-ink-2/60 p-4 glow-hover">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div>
                        <div className={`text-2xl leading-none font-black tracking-tight uppercase ${a.name === 'Por anunciar' ? 'text-muted' : ''}`}>{a.name}</div>
                        <div className="mono mt-1.5 text-[10.5px] tracking-[.12em] text-acc uppercase">{a.role}</div>
                        <div className="mono text-[10px] text-muted">{a.origin}{a.ig ? ` · @${a.ig}` : ''}{!a.real && a.name !== 'Por anunciar' ? ' · ficticio' : ''}</div>
                      </div>
                      {a.name !== 'Por anunciar' && (
                        <button onClick={() => { toggleArtist(aid); toast(f ? `Dejaste de seguir a ${a.name}` : `Te avisamos cuando ${a.name} vuelva a tocar`, 'ok') }} aria-pressed={f} aria-label={`Seguir a ${a.name}`} className={`border p-2 ${f ? 'border-acc text-acc' : 'border-line text-muted hover:text-paper'}`}>
                          {f ? <BellRing size={15} /> : <Bell size={15} />}
                        </button>
                      )}
                    </div>
                    <SetPreview artist={a} />
                  </Reveal>
                )
              })}
            </div>
          </section>

          {/* timetable */}
          <section data-tour="timetable">
            <SectionHead title="Timetable" eyebrow={ev.timetablePublished ? 'Publicado' : 'Se publica 48 h antes'} />
            {ev.timetablePublished ? (
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="mono flex items-center gap-2 text-[11px] tracking-[.14em] text-muted uppercase"><RouteIcon size={14} /> Armá tu recorrido: marcá a quién no te querés perder</span>
                  <label className="flex items-center gap-3 text-sm"><Switch on={alerts} onChange={(v) => { setAlerts(v); toast(v ? 'Te avisamos 10 minutos antes de cada artista marcado' : 'Alertas apagadas', 'ok') }} label="Alertas" /> Alerta 10 min antes</label>
                </div>
                <div className="space-y-2">
                  {ev.timetable.map((s) => {
                    const k = `${ev.id}:${s.artist}`
                    const on = route.includes(k)
                    return (
                      <button key={k} onClick={() => { toggleRoute(k); if (!on && alerts) toast(`Listo: te avisamos a las ${s.start.replace(/:(\d\d)/, (_, m) => ':' + String(Math.max(0, +m - 10)).padStart(2, '0'))}`, 'ok') }}
                        className={`grid w-full grid-cols-[90px_1fr_auto] items-center gap-4 border p-4 text-left transition ${on ? 'border-acc bg-[rgba(var(--acc-rgb),.08)]' : 'border-line hover:border-line-2'}`} aria-pressed={on}>
                        <span className="mono text-sm font-semibold">{s.start}<span className="block text-[10px] text-muted">→ {s.end}</span></span>
                        <span className="text-lg font-black uppercase">{ARTISTS[s.artist].name}<span className="mono block text-[10px] font-normal tracking-[.12em] text-muted">{ARTISTS[s.artist].role}</span></span>
                        <span className={`grid size-8 place-items-center border ${on ? 'border-acc bg-acc text-ink' : 'border-line text-muted'}`}>{on ? <Check size={16} /> : <Plus size={16} />}</span>
                      </button>
                    )
                  })}
                </div>
                <p className="mono mt-3 text-[11px] text-muted">{ev.timetable.filter((s) => route.includes(`${ev.id}:${s.artist}`)).length} en tu recorrido · se guarda en tu billetera</p>
              </div>
            ) : (
              <div className="relative overflow-hidden border border-line">
                <div className="space-y-2 p-4 opacity-40 blur-[6px] select-none" aria-hidden>
                  {ev.timetable.map((s, i) => <div key={i} className="grid grid-cols-[90px_1fr] gap-4 border border-line p-4"><span className="mono">{s.start}</span><span className="font-black uppercase">██████ ████</span></div>)}
                </div>
                <div className="absolute inset-0 grid place-items-center bg-ink/40 p-6 text-center">
                  <div>
                    <Lock className="mx-auto mb-3 text-acc" />
                    <div className="text-xl font-black uppercase">Se publica 48 h antes</div>
                    <p className="mt-2 text-sm text-muted">Seguí a los artistas y te avisamos apenas salga.</p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Stage Boiler */}
          {boiler && (
            <section>
              <div className="relative isolate overflow-hidden border border-acc p-6 glow md:p-10">
                <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_80%_0%,rgba(var(--acc-rgb),.3),transparent_60%)]" />
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="mono flex items-center gap-2 text-[11px] tracking-[.2em] text-acc uppercase"><Crown size={14} /> Experiencia premium</span>
                    <h2 className="display mt-3 text-[clamp(40px,6vw,72px)]">Stage<br />Boiler</h2>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-black">{money(boiler.price)}</div>
                    <div className="mono text-[11px] text-warn">{boiler.status === 'soldout' ? 'Agotado' : `Quedan ${boiler.stock - boiler.sold} de ${boiler.stock}`}</div>
                  </div>
                </div>
                <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                  {BOILER_PERKS.map((p) => <li key={p} className="flex items-start gap-2 text-sm"><Check size={16} className="mt-0.5 shrink-0 text-acc" />{p}</li>)}
                </ul>
                <Btn className="mt-7" disabled={boiler.status !== 'active'} onClick={() => { setTierId(boiler.id); nav(`/checkout/${ev.id}?tier=${boiler.id}&qty=1`) }}>Quiero el Boiler</Btn>
              </div>
            </section>
          )}

          {/* mapa */}
          <section>
            <SectionHead title="Cómo llegar" eyebrow={ev.venue} />
            <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
              <StylizedMap label={ev.venue} pending={ev.venue.includes('confirmar')} />
              <div className="space-y-4 border border-line p-5">
                <VenueLine event={ev} />
                <ul className="space-y-2 text-sm text-muted">
                  {ev.venue === 'Groove' ? <>
                    <li>· Subte D, estación Plaza Italia (6 cuadras)</li>
                    <li>· Colectivos 12, 15, 29, 39, 55, 64, 152</li>
                    <li>· Ingreso con DNI físico + QR nominal</li>
                  </> : <>
                    <li>· La ubicación exacta llega a tu billetera 72 h antes</li>
                    <li>· Traslado opcional desde Palermo (se compra aparte)</li>
                    <li>· Traé abrigo: amanece fresco</li>
                  </>}
                </ul>
                <Btn variant="ghost" size="sm" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.mapsQuery)}`} icon={<Navigation size={13} />}>Abrir en el mapa</Btn>
              </div>
            </div>
          </section>
        </div>

        {/* columna de compra */}
        <aside className="order-first lg:order-none lg:sticky lg:top-24 lg:self-start" id="comprar" data-tour="tiers">
          <div className="border border-line-2 bg-ink-2/80 p-5 backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="mono flex items-center gap-2 text-[11px] tracking-[.16em] text-acc uppercase"><span className="pulse-dot" /> Tandas en vivo</span>
              <Badge tone="muted">Sin cargo por servicio</Badge>
            </div>
            <TierList eventId={ev.id} selected={tierId} onSelect={setTierId} compact />
            <div className="mt-5 flex items-center justify-between">
              <span className="eyebrow">Cantidad · máx. {MAX_PER_PURCHASE}</span>
              <div className="flex items-center border border-line">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-3 hover:text-acc" aria-label="Quitar una"><Minus size={14} /></button>
                <span className="w-8 text-center text-lg font-black tabular-nums">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(MAX_PER_PURCHASE, q + 1))} className="p-3 hover:text-acc" aria-label="Agregar una"><Plus size={14} /></button>
              </div>
            </div>
            <div className="mt-5 flex items-end justify-between border-t border-line pt-4">
              <span className="eyebrow">Total</span>
              <span className="text-3xl font-black">{tier ? money(tier.price * qty) : '—'}</span>
            </div>
            <Btn size="lg" className="mt-4 w-full" disabled={!tier || tier.status !== 'active'} onClick={go}>Comprá tu entrada</Btn>
            <p className="mono mt-3 text-[10.5px] text-muted">Entradas nominales con QR · cada una entra una sola vez · +18</p>

            {soldOut.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <div className="eyebrow mb-2 flex items-center gap-2"><Clock size={12} /> ¿Se agotó la que querías?</div>
                {soldOut.map((t) => {
                  const on = waitlist.some((w) => w.eventId === ev.id && w.tierId === t.id)
                  return (
                    <button key={t.id} disabled={on} onClick={() => { joinWaitlist(ev.id, t.id); toast(`Estás en la lista de espera de ${t.name}. Si se libera una, te llega por WhatsApp.`, 'ok') }}
                      className="mt-1.5 flex w-full items-center justify-between border border-line px-3 py-2.5 text-left text-sm hover:border-acc disabled:opacity-70">
                      <span>{t.name}</span>
                      <span className="mono flex items-center gap-1.5 text-[10px] tracking-[.12em] text-acc uppercase">{on ? <><Check size={12} /> En lista</> : <><UserPlus size={12} /> Lista de espera</>}</span>
                    </button>
                  )
                })}
                <a href="#/reventa" className="mono mt-3 block text-[10.5px] tracking-[.12em] text-muted uppercase hover:text-acc">O mirá la reventa oficial →</a>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* barra de compra fija en el celu */}
      <BrandScope brand={ev.brand} className="fixed right-0 bottom-14 left-0 z-[60] flex items-center justify-between gap-3 border-t border-line bg-ink/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div><div className="eyebrow">{tier?.name ?? 'Elegí tanda'}</div><div className="text-xl font-black">{tier ? money(tier.price) : '—'}</div></div>
        <Btn onClick={() => document.getElementById('comprar')?.scrollIntoView({ behavior: 'smooth' })}>Comprar</Btn>
      </BrandScope>
    </div>
  )
}

/** Mapa estilizado (sin marcas de terceros): calles en grilla y un pin con el color de la fiesta. */
function StylizedMap({ label, pending }: { label: string; pending?: boolean }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden border border-line bg-[#050b16]">
      <svg viewBox="0 0 400 250" className="absolute inset-0 h-full w-full" aria-hidden>
        {Array.from({ length: 14 }).map((_, i) => <line key={'v' + i} x1={i * 32 - 20} y1="0" x2={i * 32 + 40} y2="250" stroke="rgba(160,196,235,.10)" strokeWidth="1" />)}
        {Array.from({ length: 10 }).map((_, i) => <line key={'h' + i} x1="0" y1={i * 28} x2="400" y2={i * 28 - 30} stroke="rgba(160,196,235,.10)" strokeWidth="1" />)}
        <path d="M0 150 L400 80" stroke="rgba(var(--acc-rgb),.45)" strokeWidth="5" />
        <text x="250" y="96" fill="rgba(247,251,255,.45)" fontSize="9" fontFamily="IBM Plex Mono" transform="rotate(-10 250 96)">AV. SANTA FE</text>
        <path d="M120 0 L170 250" stroke="rgba(160,196,235,.25)" strokeWidth="3" />
        <rect x="290" y="150" width="80" height="60" fill="rgba(61,220,132,.08)" />
        <text x="296" y="185" fill="rgba(61,220,132,.5)" fontSize="8" fontFamily="IBM Plex Mono">PLAZA ITALIA</text>
      </svg>
      <div className="absolute top-[52%] left-[50%] -translate-x-1/2 -translate-y-full">
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', delay: 0.3 }} className="flex flex-col items-center">
          <span className="mono mb-1 bg-acc px-2 py-1 text-[10px] font-semibold tracking-[.14em] text-ink uppercase">{pending ? 'Se revela 72 h antes' : label}</span>
          <MapPin className="text-acc" fill="currentColor" size={30} />
        </motion.div>
        <span className="pulse-dot absolute -bottom-1 left-1/2 -translate-x-1/2" />
      </div>
    </div>
  )
}
