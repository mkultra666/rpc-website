import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { Bell, BellRing, Clock, Crown, Lock, Minus, Navigation, Plus, Route as RouteIcon, UserPlus, Check } from 'lucide-react'
import { ARTISTS, BOILER_PERKS, MAX_PER_PURCHASE, eventById, setTimesOut } from '../../data/events'
import { brandBySlug, brandFullName } from '../../data/brands'
import { BrandScope, useBrandTheme } from '../../components/brand'
import { EventArt } from '../../components/Flyer'
import { TierList, VenueLine } from '../../components/EventPanel'
import { Badge, Btn, SectionHead, Switch } from '../../components/ui'
import { useCountdown } from '../../components/widgets'
import { money } from '../../lib/format'
import { activeTier, useDemo, useEventTiers } from '../../store/demo'
import { toast } from '../../store/toast'
import { StoreBadges } from '../../components/StoreBadges'
import { useRadio } from '../../store/radio'

function Falta({ date }: { date: Date }) {
  const c = useCountdown(date)
  return <span className="tabular-nums">Faltan {c.d} {c.d === 1 ? 'día' : 'días'}, {c.h} h {String(c.m).padStart(2, '0')} min</span>
}

export default function Evento() {
  const radioOn = useRadio((r) => r.started)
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
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-[1200px] items-center gap-8 px-[clamp(16px,4vw,40px)] py-8 md:grid-cols-[minmax(0,380px)_1fr] md:gap-12 md:py-14">
          <EventArt event={ev} className="overflow-hidden border border-line" />
          <div className="flex flex-col">
            <div className="label flex items-center gap-2 text-[10px]! text-acc"><span className="pulse-dot" />{brandFullName(b)}</div>
            <h1 className="display mt-4 text-[clamp(40px,6vw,72px)]">{ev.name}</h1>
            <div className="mt-2 text-lg text-muted">{ev.sub}</div>
            <div className="mt-6"><VenueLine event={ev} /></div>
            <p className="mt-4 text-sm text-muted"><Falta date={new Date(ev.date)} /></p>
            <p className="mt-6 max-w-[58ch] leading-relaxed text-muted">{ev.lede}</p>
            {ev.note && <p className="mt-4 max-w-[58ch] text-sm text-paper">{ev.note}</p>}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1200px] gap-12 px-[clamp(16px,4vw,40px)] py-12 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-16">
          {/* lineup */}
          <section>
            <SectionHead title="Lineup" />
            <ul className="divide-y divide-line border-y border-line">
              {ev.lineup.map((aid) => {
                const a = ARTISTS[aid]
                const f = followArtists.includes(aid)
                return (
                  <li key={aid} className="flex items-center justify-between gap-4 py-4">
                    <div>
                      <div className="text-2xl font-black uppercase tracking-tight">{a.name}</div>
                      <div className="text-[13px] text-muted">{a.role} · {a.origin}{a.ig ? ` · @${a.ig}` : ''}</div>
                    </div>
                    <button onClick={() => { toggleArtist(aid); toast(f ? `Dejaste de seguir a ${a.name}` : `Te avisamos cuando ${a.name} vuelva a tocar`, 'ok') }} aria-pressed={f} aria-label={`Seguir a ${a.name}`} className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] ${f ? 'border-line-2 text-paper' : 'border-line text-muted hover:text-paper'}`}>
                      {f ? <BellRing size={14} /> : <Bell size={14} />} {f ? 'Siguiendo' : 'Seguir'}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* set times */}
          <section data-tour="timetable">
            <SectionHead title="Set Times" eyebrow={setTimesOut(ev) ? 'Publicados hoy' : 'Se anuncian el día de la fecha'} />
            {setTimesOut(ev) ? (
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="mono flex items-center gap-2 text-[11px] text-muted"><RouteIcon size={14} /> Armá tu recorrido: marcá a quién no te querés perder</span>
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
                        <span className="text-lg font-semibold">{ARTISTS[s.artist].name}<span className="mono block text-[10px] font-normal text-muted">{ARTISTS[s.artist].role}</span></span>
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
                  {ev.timetable.map((s, i) => <div key={i} className="grid grid-cols-[90px_1fr] gap-4 border border-line p-4"><span className="mono">{s.start}</span><span className="font-semibold">██████ ████</span></div>)}
                </div>
                <div className="absolute inset-0 grid place-items-center bg-ink/40 p-6 text-center">
                  <div>
                    <Lock className="mx-auto mb-3 text-acc" />
                    <div className="text-xl font-semibold">Se anuncian el día de la fecha</div>
                    <p className="mt-2 text-sm text-muted">Seguí a los artistas y te avisamos apenas salgan.</p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Stage Boiler */}
          {boiler && (
            <section>
              <div className="border border-line p-6 md:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="mono flex items-center gap-2 text-[11px] text-acc"><Crown size={14} /> Experiencia premium</span>
                    <h2 className="display mt-3 text-[clamp(28px,4vw,40px)]">Stage / Boiler</h2>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-semibold">{money(boiler.price)}</div>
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
            <div className="space-y-4 border border-line p-5">
              <VenueLine event={ev} />
              <ul className="space-y-1.5 text-sm text-muted">
                {ev.venue === 'Groove' ? <>
                  <li>Subte D, estación Plaza Italia (6 cuadras)</li>
                  <li>Colectivos 12, 15, 29, 39, 55, 64, 152</li>
                </> : <>
                  <li>Subte B, estación Carlos Gardel (3 cuadras)</li>
                  <li>Colectivos 24, 26, 124, 146, 168</li>
                </>}
                <li>Ingreso con DNI físico y QR nominal</li>
              </ul>
              <Btn variant="ghost" size="sm" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.mapsQuery)}`} icon={<Navigation size={13} />}>Abrir en el mapa</Btn>
            </div>
          </section>
        </div>

        {/* columna de compra */}
        <aside className="order-first lg:order-none lg:sticky lg:top-24 lg:self-start" id="comprar" data-tour="tiers">
          <div className="border border-line-2 bg-ink-2 p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 text-[13px] text-muted"><span className="pulse-dot" /> Entradas</span>
              <Badge tone="muted">Sin cargo por servicio</Badge>
            </div>
            <TierList eventId={ev.id} selected={tierId} onSelect={setTierId} compact />
            <div className="mt-5 flex items-center justify-between">
              <span className="eyebrow">Cantidad · máx. {MAX_PER_PURCHASE}</span>
              <div className="flex items-center border border-line">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-3 hover:text-acc" aria-label="Quitar una"><Minus size={14} /></button>
                <span className="w-8 text-center text-lg font-semibold tabular-nums">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(MAX_PER_PURCHASE, q + 1))} className="p-3 hover:text-acc" aria-label="Agregar una"><Plus size={14} /></button>
              </div>
            </div>
            <div className="mt-5 flex items-end justify-between border-t border-line pt-4">
              <span className="eyebrow">Total</span>
              <span className="text-3xl font-semibold">{tier ? money(tier.price * qty) : '—'}</span>
            </div>
            <Btn size="lg" className="mt-4 w-full" disabled={!tier || tier.status !== 'active'} onClick={go}>Comprá tu entrada</Btn>
            <p className="mono mt-3 text-[10.5px] text-muted">Entradas nominales con QR · cada una entra una sola vez · +18</p>
            <div className="mt-5 border border-lime/50 bg-lime/5 p-4">
              <div className="label text-[10px]! text-lime">Mejor en la app de RPC</div>
              <p className="mt-1.5 text-sm text-[#C2D2E2]">Sin service charge, preventas exclusivas, happy hours y sorteos en plena fiesta.</p>
              {ev.id === 'infected-ago26' && <p className="label mt-2 flex items-center gap-1.5 text-[10px]! text-lime">⚡ Happy hour: 20% OFF en la app · próximas 3 h</p>}
              <StoreBadges size="sm" className="mt-3" />
            </div>

            {soldOut.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <div className="eyebrow mb-2 flex items-center gap-2"><Clock size={12} /> ¿Se agotó la que querías?</div>
                {soldOut.map((t) => {
                  const on = waitlist.some((w) => w.eventId === ev.id && w.tierId === t.id)
                  return (
                    <button key={t.id} disabled={on} onClick={() => { joinWaitlist(ev.id, t.id); toast(`Estás en la lista de espera de ${t.name}. Si se libera una, te llega por WhatsApp.`, 'ok') }}
                      className="mt-1.5 flex w-full items-center justify-between border border-line px-3 py-2.5 text-left text-sm hover:border-acc disabled:opacity-70">
                      <span>{t.name}</span>
                      <span className="mono flex items-center gap-1.5 text-[10px] text-acc">{on ? <><Check size={12} /> En lista</> : <><UserPlus size={12} /> Lista de espera</>}</span>
                    </button>
                  )
                })}
                <a href="#/reventa" className="mono mt-3 block text-[10.5px] text-muted hover:text-acc">O mirá la reventa oficial →</a>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* barra de compra fija en el celu */}
      <BrandScope brand={ev.brand} className={`fixed right-0 left-0 z-[60] ${radioOn ? 'bottom-14' : 'bottom-0'} flex items-center justify-between gap-3 border-t border-line bg-ink/95 px-4 py-3 backdrop-blur-xl lg:hidden`}>
        <div><div className="eyebrow">{tier?.name ?? 'Elegí tanda'}</div><div className="text-xl font-semibold">{tier ? money(tier.price) : '—'}</div></div>
        <Btn onClick={() => document.getElementById('comprar')?.scrollIntoView({ behavior: 'smooth' })}>Comprar</Btn>
      </BrandScope>
    </div>
  )
}
