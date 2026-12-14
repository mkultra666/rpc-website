import { useMemo, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Award, Camera, Check, Copy, Crown, Gift, KeyRound, Lock, LogOut, Mail, MessageCircle, Play, ShieldCheck, Smartphone, Sparkles, Star, Ticket as TicketIcon, Upload, Vote, Maximize2, Route as RouteIcon } from 'lucide-react'
import { ACHIEVEMENTS, DEMO_UNLOCK_STAMP, LEVELS, RAVER, STAMPS, WARMUP_CANDIDATES, pointsFor } from '../../data/raver'
import { ARTISTS, eventById, EVENTS } from '../../data/events'
import { PARTY_BRANDS, brandBySlug, brandFullName, type BrandSlug } from '../../data/brands'
import { pastById } from '../../data/pastEvents'
import { GALLERY } from '../../data/gallery'
import { SETS } from '../../data/sets'
import { BrandMark, BrandScope, BrandTexture } from '../../components/brand'
import { Badge, Bar, Btn, DemoBadge, Modal, SectionHead, Switch } from '../../components/ui'
import { Countdown, OfflineHint, QR, Wave } from '../../components/widgets'
import { asset, bg } from '../../lib/assets'
import { DAY, money, num, shortDate, waLink } from '../../lib/format'
import { useDemo, type Ticket } from '../../store/demo'
import { toast } from '../../store/toast'
import { InstallCard, NightInbox } from '../../components/AppBits'
import { askPush } from '../../lib/app'

// ---------- login sin contraseña (simulado) ----------

/**
 * TODO PRODUCCIÓN: Supabase Auth con magic link (mail vía Resend), OAuth de
 * Google y OTP por WhatsApp Business API.
 */
function Login() {
  const { loginRaver } = useDemo()
  const nav = useNavigate()
  const [mode, setMode] = useState<'mail' | 'wa' | null>(null)
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState('')
  const enter = () => { loginRaver(); toast(`Bienvenida de nuevo, ${RAVER.first}`, 'ok'); nav('/tribu') }
  return (
    <div className="relative isolate overflow-hidden">
      <BrandTexture texture="chrome" className="-z-10" />
      <div className="mx-auto grid min-h-[80svh] max-w-[1200px] items-center gap-12 px-[clamp(14px,4vw,56px)] py-14 md:grid-cols-2">
        <div>
          <span className="mono flex items-center gap-2 text-[11px] tracking-[.2em] text-acc2 uppercase"><Sparkles size={14} /> La tribu</span>
          <h1 className="display mt-4 text-[clamp(52px,9vw,120px)]">Tu casa<br />en <span className="chrome-text">RPC</span></h1>
          <p className="mt-6 max-w-[44ch] text-[#C2D2E2]">Tus entradas con QR que funcionan sin señal, tu pasaporte con un sello por noche, preventa secreta, sets inéditos y fotos donde salís. Sin contraseñas.</p>
        </div>
        <div className="border border-line-2 bg-ink-2/85 p-6 backdrop-blur-xl md:p-8">
          <Btn size="lg" className="w-full" onClick={enter} data-tour="raver-demo">Entrar como raver demo</Btn>
          <p className="mono mt-2 text-center text-[10.5px] text-muted">Entrás como {RAVER.name} · tribu desde {RAVER.since}</p>
          <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-line" /><span className="eyebrow">o</span><span className="h-px flex-1 bg-line" /></div>
          <div className="space-y-2">
            <button onClick={() => { setMode('mail'); setSent(false) }} className="flex w-full items-center gap-3 border border-line px-4 py-3.5 text-left hover:border-acc"><Mail size={18} className="text-acc" /><span><b className="block text-sm">Link mágico al mail</b><span className="mono text-[10.5px] text-muted">Te mandamos un link y listo</span></span></button>
            <button onClick={() => { toast('Ingreso con cuenta de Google (simulado)', 'ok'); enter() }} className="flex w-full items-center gap-3 border border-line px-4 py-3.5 text-left hover:border-acc"><KeyRound size={18} className="text-acc" /><span><b className="block text-sm">Continuar con Google</b><span className="mono text-[10.5px] text-muted">Con tu cuenta de siempre</span></span></button>
            <button onClick={() => { setMode('wa'); setSent(false) }} className="flex w-full items-center gap-3 border border-line px-4 py-3.5 text-left hover:border-acc"><MessageCircle size={18} className="text-acc" /><span><b className="block text-sm">Código por WhatsApp</b><span className="mono text-[10.5px] text-muted">6 números, sin contraseña</span></span></button>
          </div>
          <AnimatePresence>
            {mode && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="mt-4 border-t border-line pt-4">
                  {!sent ? (
                    <form onSubmit={(e) => { e.preventDefault(); setSent(true) }} className="flex gap-2">
                      <input required placeholder={mode === 'mail' ? 'tu@mail.com' : '11 5555 1234'} type={mode === 'mail' ? 'email' : 'tel'} className="flex-1 border border-line bg-transparent px-3 py-2.5 outline-none focus:border-acc" />
                      <Btn type="submit" size="sm">Enviar</Btn>
                    </form>
                  ) : mode === 'mail' ? (
                    <div className="text-sm"><Check className="mb-2 text-ok" /> Te mandamos el link. <button onClick={enter} className="text-acc underline">Abrir el link (demo)</button></div>
                  ) : (
                    <form onSubmit={(e) => { e.preventDefault(); enter() }} className="space-y-2">
                      <span className="eyebrow">Código que te llegó · en la demo es 123456</span>
                      <div className="flex gap-2"><input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" className="mono flex-1 border border-line bg-transparent px-3 py-2.5 text-center text-xl tracking-[.5em] outline-none focus:border-acc" /><Btn type="submit" size="sm" disabled={code.length < 6}>Entrar</Btn></div>
                    </form>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

// ---------- layout ----------

const TABS = [
  { to: '/tribu', label: 'Billetera', end: true },
  { to: '/tribu/pasaporte', label: 'Pasaporte' },
  { to: '/tribu/beneficios', label: 'Nivel y beneficios' },
  { to: '/tribu/fotos', label: 'Mis fotos' },
  { to: '/tribu/exclusivo', label: 'Exclusivo' },
  { to: '/tribu/comunidad', label: 'Votá y opiná' },
  { to: '/tribu/preferencias', label: 'Avisos' },
]

export function useRaverStats() {
  const { extraStamps, referrals } = useDemo()
  return useMemo(() => {
    const stamps = [...STAMPS, ...extraStamps]
    const brands = new Set(stamps.map((s) => s.brand))
    const points = pointsFor(stamps.length, referrals)
    const lvlIdx = LEVELS.reduce((acc, l, i) => (points >= l.min ? i : acc), 0)
    const level = LEVELS[lvlIdx]
    const nextLevel = LEVELS[lvlIdx + 1]
    const trance = stamps.filter((s) => s.brand === 'trance').length
    const unlocked: Record<string, boolean> = {
      'full-spectrum': brands.size >= 5,
      founder: stamps.some((s) => +s.year < 2010),
      resistance: trance >= 5,
    }
    const progress: Record<string, string> = { 'full-spectrum': `${brands.size}/5 marcas`, founder: `Desde ${RAVER.since}`, resistance: `${trance}/5 Resistance` }
    return { stamps, brands, points, level, nextLevel, unlocked, progress }
  }, [extraStamps, referrals])
}

export function TribuLayout() {
  const raverIn = useDemo((s) => s.raverIn)
  const logout = useDemo((s) => s.logoutRaver)
  const { level, points } = useRaverStats()
  if (!raverIn) return <Login />
  return (
    <div className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid size-16 place-items-center rounded-full bg-gradient-to-br from-acc to-[var(--acc2)] text-2xl font-black text-ink">MR</div>
          <div>
            <span className="eyebrow">La tribu · desde {RAVER.since}</span>
            <h1 className="display text-[clamp(32px,5vw,56px)]">{RAVER.name}</h1>
            <div className="mono mt-1 text-[11px] text-acc uppercase">Nivel {level.name} · {num(points)} pts</div>
          </div>
        </div>
        <div className="flex items-center gap-3"><DemoBadge /><button onClick={logout} className="mono flex items-center gap-1.5 text-[10.5px] tracking-[.14em] text-muted uppercase hover:text-paper"><LogOut size={13} /> Salir</button></div>
      </div>
      <nav className="no-scrollbar -mx-[clamp(14px,4vw,56px)] mb-8 flex gap-1 overflow-x-auto border-b border-line px-[clamp(14px,4vw,56px)]">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} className={({ isActive }) => `mono shrink-0 border-b-2 px-3 py-3 text-[10.5px] tracking-[.14em] uppercase ${isActive ? 'border-acc text-paper' : 'border-transparent text-muted hover:text-paper'}`}>{t.label}</NavLink>
        ))}
      </nav>
      <AchievementWatcher />
      <Outlet />
    </div>
  )
}

// ---------- billetera ----------

export function Billetera() {
  const { wallet, route } = useDemo()
  const [big, setBig] = useState<Ticket | null>(null)
  const tickets = [...wallet].sort((a, b) => +new Date(eventById(a.eventId)!.date) - +new Date(eventById(b.eventId)!.date))
  return (
    <div>
      <InstallCard />
      <NightInbox />
      <div data-tour="wallet">
      <SectionHead title="Mi billetera" eyebrow={`${tickets.filter((t) => !t.resale).length} entradas`} />
      <div className="mb-6 flex flex-wrap items-center gap-4 border border-line bg-ink-2/60 p-4 text-sm">
        <ShieldCheck className="text-ok" size={18} /><span>Tus QR quedan guardados en el celu: <b>funcionan sin conexión</b>, aunque en Groove no haya señal.</span>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {tickets.map((t) => {
          const ev = eventById(t.eventId)!
          const b = brandBySlug(ev.brand)
          const myRoute = ev.timetable.filter((s) => route.includes(`${ev.id}:${s.artist}`))
          return (
            <BrandScope key={t.code} brand={ev.brand}>
              <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`relative isolate grid overflow-hidden border sm:grid-cols-[1fr_auto] ${t.resale ? 'border-line opacity-60' : 'border-acc glow'}`}>
                <BrandTexture texture={b.texture} className="-z-10 opacity-50" />
                <div className="flex flex-col gap-3 p-5">
                  <div className="flex items-center gap-2"><BrandMark brand={b} size="sm" />{t.resale && <Badge tone="muted">En reventa</Badge>}</div>
                  <div><div className="text-3xl leading-none font-black uppercase">{ev.name}</div><div className="mono mt-1 text-[11px] text-muted">{shortDate(new Date(ev.date))} · {ev.hours} · {ev.venue}</div></div>
                  <div className="grid grid-cols-2 gap-px bg-line text-sm">
                    <div className="bg-ink p-2.5"><div className="eyebrow text-[9px]!">Titular</div><b className="uppercase">{t.holder}</b><div className="mono text-[10px] text-muted">DNI {t.dni}</div></div>
                    <div className="bg-ink p-2.5"><div className="eyebrow text-[9px]!">Tanda</div><b className="uppercase">{t.tierName}</b>{t.number && <div className="mono text-[10px] text-acc">#{String(t.number).padStart(3, '0')} / 300</div>}</div>
                  </div>
                  <Countdown target={new Date(ev.date)} />
                  {myRoute.length > 0 && <div className="mono flex flex-wrap items-center gap-2 text-[10.5px] text-muted"><RouteIcon size={12} className="text-acc" /> Tu recorrido: {myRoute.map((s) => `${s.start} ${ARTISTS[s.artist].name}`).join(' · ')}</div>}
                  <div className="mt-auto flex flex-wrap gap-2">
                    <Btn size="sm" variant="subtle" icon={<Smartphone size={12} />} onClick={() => toast('Agregada a la billetera del iPhone (simulado)', 'ok')}>Billetera iPhone</Btn>
                    <Btn size="sm" variant="subtle" icon={<Smartphone size={12} />} onClick={() => toast('Agregada a la billetera de Android (simulado)', 'ok')}>Billetera Android</Btn>
                  </div>
                </div>
                <button onClick={() => setBig(t)} className="group flex flex-col items-center justify-center gap-2 border-t border-dashed border-line-2 bg-ink/60 p-5 sm:border-t-0 sm:border-l" aria-label="Ver QR en grande">
                  <QR value={t.code} size={150} />
                  <span className="mono text-[11px] tracking-[.12em]">{t.code}</span>
                  <OfflineHint />
                  <span className="mono flex items-center gap-1 text-[10px] text-acc uppercase"><Maximize2 size={11} /> Mostrar en puerta</span>
                </button>
              </motion.div>
            </BrandScope>
          )
        })}
      </div>
      {!tickets.length && <div className="border border-line p-8 text-center"><TicketIcon className="mx-auto mb-3 text-muted" /><p className="mb-4 text-muted">Todavía no tenés entradas.</p><Btn to="/agenda">Ver la agenda</Btn></div>}
      <Modal open={!!big} onClose={() => setBig(null)} title={big ? eventById(big.eventId)?.name : ''}>
        {big && (
          <div className="flex flex-col items-center gap-4 bg-white p-6 text-ink">
            <QR value={big.code} size={260} />
            <div className="mono text-lg tracking-[.16em]">{big.code}</div>
            <div className="text-center font-black uppercase">{big.holder}<div className="mono text-xs font-normal">DNI {big.dni} · {big.tierName}</div></div>
            <div className="mono text-[10px] uppercase">Subí el brillo al máximo · mostrá tu DNI</div>
          </div>
        )}
      </Modal>
      </div>
    </div>
  )
}

// ---------- pasaporte ----------

export function Pasaporte() {
  const { unlockDemoStamp, extraStamps } = useDemo()
  const { stamps, brands, unlocked, progress } = useRaverStats()
  const hasExtra = extraStamps.some((s) => s.id === DEMO_UNLOCK_STAMP.id)
  return (
    <div data-tour="passport">
      <SectionHead title="Pasaporte raver" eyebrow={`${stamps.length} sellos · ${brands.size}/5 marcas`} />
      <div className="mb-10 grid gap-3 sm:grid-cols-3">
        {ACHIEVEMENTS.map((a) => {
          const on = unlocked[a.id]
          return (
            <motion.div key={a.id} layout className={`relative isolate overflow-hidden border p-5 ${on ? 'border-lime' : 'border-line'}`} style={on ? { boxShadow: '0 0 40px -10px rgba(157,255,0,.5)' } : undefined}>
              {on && <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_100%_0%,rgba(157,255,0,.18),transparent_60%)]" />}
              <div className="flex items-start justify-between">
                <span className={`grid size-12 place-items-center rounded-full ${on ? 'bg-lime text-ink' : 'border border-line-2 text-muted'}`}>{on ? <Award /> : <Lock size={18} />}</span>
                <Badge tone={on ? 'ok' : 'muted'}>{on ? 'Desbloqueado' : progress[a.id]}</Badge>
              </div>
              <div className="mt-4 text-xl font-black uppercase">{a.name}</div>
              <div className="text-sm text-muted">{a.desc}</div>
            </motion.div>
          )
        })}
      </div>

      {/* una página de sellos por marca */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
        {PARTY_BRANDS.map((b) => {
          const mine = stamps.filter((s) => s.brand === b.slug)
          return (
            <BrandScope key={b.slug} brand={b.slug} className="relative isolate min-h-[260px] overflow-hidden border border-line p-4">
              <BrandTexture texture={b.texture} className="-z-10 opacity-40" />
              <div className="mb-4 flex h-8 items-center"><BrandMark brand={b} size="sm" /></div>
              <div className="flex flex-wrap gap-2">
                {mine.map((s, i) => (
                  <motion.div key={s.id} initial={{ scale: 2.2, rotate: -40, opacity: 0 }} animate={{ scale: 1, rotate: (i % 2 ? 8 : -8), opacity: 1 }} transition={{ type: 'spring', damping: 10, delay: i * 0.08 }}
                    className="grid size-[74px] place-items-center rounded-full border-2 border-dashed border-acc bg-ink/70 p-1.5 text-center text-acc" title={`${s.label} · ${s.year}`}>
                    <span className="text-[8.5px] leading-tight font-black uppercase">{s.label}<span className="mono mt-0.5 block text-[10px] tracking-wider">{s.year}</span></span>
                  </motion.div>
                ))}
                {!mine.length && <div className="grid size-[74px] place-items-center rounded-full border-2 border-dashed border-line-2 text-muted"><Lock size={16} /></div>}
              </div>
              {!mine.length && b.slug === 'gooc' && !hasExtra && (
                <button onClick={() => { unlockDemoStamp(); toast('Sello de Get Out of the City agregado', 'ok') }} className="mono mt-5 w-full border border-acc px-3 py-2 text-[10px] tracking-[.14em] text-acc uppercase hover:bg-[rgba(var(--acc-rgb),.1)]" data-tour="unlock-stamp">
                  Escanear sello demo
                </button>
              )}
            </BrandScope>
          )
        })}
      </div>
      <p className="mono mt-4 text-[10.5px] text-muted">El sello se carga solo cuando tu QR pasa por la puerta. En la demo, el botón simula que fuiste a Get Out of the City 2025.</p>
    </div>
  )
}

/** Muestra la animación de logro la primera vez que se desbloquea. */
function AchievementWatcher() {
  const { unlocked } = useRaverStats()
  const { seenAchievements, markAchievement } = useDemo()
  const fresh = ACHIEVEMENTS.find((a) => unlocked[a.id] && !seenAchievements.includes(a.id))
  const bits = useMemo(() => Array.from({ length: 40 }, (_, i) => ({ a: (i / 40) * Math.PI * 2, d: 120 + Math.random() * 160, c: PARTY_BRANDS[i % 5].c })), [])
  return (
    <AnimatePresence>
      {fresh && (
        <motion.div className="fixed inset-0 z-[260] grid place-items-center bg-ink/85 backdrop-blur-lg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => markAchievement(fresh.id)}>
          <div className="relative text-center">
            {bits.map((p, i) => <motion.span key={i} className="absolute top-1/2 left-1/2 size-2 rounded-full" style={{ background: p.c }} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(p.a) * p.d, y: Math.sin(p.a) * p.d, opacity: 0 }} transition={{ duration: 1.6, ease: 'easeOut' }} />)}
            <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', damping: 9 }} className="mx-auto grid size-36 place-items-center rounded-full" style={{ background: `conic-gradient(${PARTY_BRANDS.map((b) => b.c).join(',')}, ${PARTY_BRANDS[0].c})` }}>
              <div className="grid size-28 place-items-center rounded-full bg-ink"><Award size={48} className="text-lime" /></div>
            </motion.div>
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
              <div className="mono mt-6 text-[11px] tracking-[.24em] text-lime uppercase">Logro desbloqueado</div>
              <div className="display mt-2 text-6xl">{fresh.name}</div>
              <p className="mt-2 text-muted">{fresh.desc}. Sumaste acceso a la preventa secreta de RPC 30 Años.</p>
              <Btn className="mt-6" onClick={() => markAchievement(fresh.id)}>Seguir</Btn>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ---------- nivel, preventa secreta, invitaciones ----------

export function Beneficios() {
  const { level, nextLevel, points } = useRaverStats()
  const { referrals, addReferral } = useDemo()
  const presale = useMemo(() => new Date(Date.now() + 1.6 * DAY), [])
  const rpc30 = EVENTS.find((e) => e.id === 'rpc30-abr27')!
  const link = `rpc.ar/i/${RAVER.inviteCode.toLowerCase()}`
  return (
    <div className="space-y-12">
      {/* preventa secreta */}
      <BrandScope brand="rpc" className="relative isolate overflow-hidden border border-acc p-6 glow md:p-8">
        <BrandTexture texture="chrome" className="-z-10" />
        <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div>
            <span className="mono flex items-center gap-2 text-[11px] tracking-[.2em] text-acc2 uppercase"><Lock size={13} /> Preventa secreta de la tribu</span>
            <div className="display mt-3 text-[clamp(30px,4.5vw,52px)]">Tenés acceso 24 h antes</div>
            <p className="mt-2 max-w-[50ch] text-sm text-[#C2D2E2]">La 2ª tanda de {rpc30.name} abre para la tribu antes que para el público, al precio de la 1ª. Nadie más ve este link.</p>
          </div>
          <div className="w-full md:w-[360px]"><div className="eyebrow mb-2">Abre en</div><Countdown target={presale} /></div>
        </div>
      </BrandScope>

      {/* nivel */}
      <section>
        <SectionHead title="Tu nivel" eyebrow={`${num(points)} puntos`} />
        <div className="grid gap-3 md:grid-cols-4">
          {LEVELS.map((l) => {
            const cur = l.id === level.id
            const done = points >= l.min
            return (
              <div key={l.id} className={`border p-5 ${cur ? 'border-acc bg-[rgba(var(--acc-rgb),.08)] glow' : done ? 'border-line-2' : 'border-line opacity-60'}`}>
                <div className="flex items-center justify-between"><span className="text-xl font-black uppercase">{l.name}</span>{cur ? <Badge>Tu nivel</Badge> : done ? <Check size={16} className="text-ok" /> : <Lock size={14} className="text-muted" />}</div>
                <div className="mono text-[10.5px] text-muted">desde {num(l.min)} pts</div>
                <ul className="mt-4 space-y-1.5 text-sm">{l.perks.map((p) => <li key={p} className="flex gap-2"><Star size={13} className="mt-1 shrink-0 text-acc" />{p}</li>)}</ul>
              </div>
            )
          })}
        </div>
        {nextLevel && (
          <div className="mt-5 border border-line p-4">
            <div className="mb-2 flex justify-between text-sm"><span>Te faltan <b>{num(nextLevel.min - points)} pts</b> para {nextLevel.name}</span><span className="mono text-muted">{num(points)} / {num(nextLevel.min)}</span></div>
            <Bar value={(points - level.min) / (nextLevel.min - level.min)} />
            <p className="mono mt-2 text-[10.5px] text-muted">Cada noche suma 120 pts · cada amigo que trae su entrada, 50 pts.</p>
          </div>
        )}
      </section>

      {/* invitaciones */}
      <section>
        <SectionHead title="Traé a tu gente" eyebrow="Tu código de invitación" />
        <div className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
          <div className="border border-line p-6">
            <p className="text-2xl font-black uppercase">Traé 3 amigos que compren y tu entrada sale gratis.</p>
            <div className="mt-6 flex gap-2">
              {[0, 1, 2].map((i) => (
                <motion.div key={i} animate={{ scale: i < referrals ? [1, 1.15, 1] : 1 }} className={`grid flex-1 place-items-center border-2 py-5 ${i < referrals ? 'border-acc bg-[rgba(var(--acc-rgb),.12)] text-acc' : 'border-dashed border-line-2 text-muted'}`}>
                  {i < referrals ? <Check /> : <span className="text-xl font-black">{i + 1}</span>}
                </motion.div>
              ))}
            </div>
            <div className="mono mt-3 text-sm">{referrals}/3 {referrals >= 3 ? '· ¡Tu próxima entrada sale gratis! 🎉' : ''}</div>
            {referrals < 3 && <button onClick={() => { addReferral(); toast('Tomás compró con tu código', 'ok') }} className="mono mt-4 text-[10.5px] tracking-[.14em] text-acc uppercase">Simular que un amigo compra →</button>}
          </div>
          <div className="flex flex-col gap-3 border border-line p-6">
            <span className="eyebrow">Tu link</span>
            <div className="mono flex items-center justify-between gap-2 border border-line-2 px-3 py-3 text-sm"><span className="truncate">{link}</span><button onClick={() => { navigator.clipboard?.writeText(link); toast('Link copiado', 'ok') }} aria-label="Copiar link"><Copy size={15} /></button></div>
            <div className="mono text-sm">Código: <b className="text-acc">{RAVER.inviteCode}</b></div>
            <Btn className="mt-auto" icon={<MessageCircle size={14} />} href={waLink(`Vamos a RPC 🔥 Comprá con mi link y entramos juntos: ${link}`)}>Compartir por WhatsApp</Btn>
          </div>
        </div>
      </section>
    </div>
  )
}

// ---------- mis fotos ----------

export function MisFotos() {
  const { photosOptIn, setPhotosOptIn } = useDemo()
  const [selfie, setSelfie] = useState<string | null>(null)
  const [phase, setPhase] = useState<'idle' | 'scan' | 'done'>('idle')
  const input = useRef<HTMLInputElement>(null)
  const matches = GALLERY.filter((g) => g.face)
  const onFile = (f?: File) => {
    if (!f) return
    // la selfie queda solo en la memoria de esta pestaña: no se sube a ningún lado
    setSelfie(URL.createObjectURL(f))
    setPhase('scan')
    setTimeout(() => setPhase('done'), 2600)
  }
  const demo = () => { setSelfie(asset('javi.jpg')); setPhase('scan'); setTimeout(() => setPhase('done'), 2600) }
  return (
    <div>
      <SectionHead title="Mis fotos" eyebrow="Encontrate en el archivo" />
      <div className="mb-8 border border-line bg-ink-2/60 p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 shrink-0 text-ok" />
          <div className="text-sm">
            <b>Tu cara es tuya.</b> Esto es opcional. La selfie se usa solo para buscarte en las fotos de RPC, no se comparte con nadie y la podés borrar cuando quieras. Si no activás esto, no se procesa nada.
            <div className="mono mt-1 text-[10.5px] text-muted">En la demo la selfie no sale de tu navegador.</div>
          </div>
        </div>
        <label className="mt-4 flex items-center gap-3 text-sm"><Switch on={photosOptIn} onChange={setPhotosOptIn} label="Acepto buscarme en las fotos" /> Acepto que RPC me busque en las fotos de sus fiestas</label>
      </div>
      {photosOptIn && (
        <div className="grid gap-6 md:grid-cols-[260px_1fr]">
          <div>
            <div className="relative aspect-square overflow-hidden border border-line-2 bg-ink-2">
              {selfie ? <img src={selfie} alt="Tu selfie" className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-muted"><Camera size={40} /></div>}
              {phase === 'scan' && <motion.div className="absolute inset-x-0 h-0.5 bg-acc shadow-[0_0_20px_var(--acc)]" animate={{ top: ['0%', '100%', '0%'] }} transition={{ duration: 1.6, repeat: Infinity }} />}
            </div>
            <input ref={input} type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            <Btn className="mt-3 w-full" icon={<Upload size={14} />} onClick={() => input.current?.click()}>Subir selfie</Btn>
            <button onClick={demo} className="mono mt-2 w-full text-[10.5px] tracking-[.14em] text-acc uppercase">Usar selfie de ejemplo</button>
            {selfie && <button onClick={() => { setSelfie(null); setPhase('idle'); toast('Selfie borrada', 'ok') }} className="mono mt-2 w-full text-[10.5px] tracking-[.14em] text-muted uppercase hover:text-bad">Borrar mi selfie</button>}
          </div>
          <div>
            {phase === 'idle' && <p className="text-muted">Subí una selfie y te buscamos en {GALLERY.filter((g) => g.kind === 'pista').length} fotos de pista.</p>}
            {phase === 'scan' && <div className="mono text-sm text-acc">Buscándote en el archivo… <Wave playing bars={14} className="mt-2 h-5" /></div>}
            {phase === 'done' && (
              <>
                <div className="mb-3 text-lg font-black uppercase">Saliste en {matches.length} fotos</div>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                  {matches.map((g, i) => (
                    <motion.div key={g.src} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.15 }} className="relative overflow-hidden border border-line">
                      <img src={asset(g.src)} alt={g.cap} className="w-full" />
                      <motion.div initial={{ opacity: 0, scale: 1.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 + i * 0.15 }} className="absolute border-2 border-lime shadow-[0_0_20px_rgba(157,255,0,.6)]" style={{ left: `${g.face!.x}%`, top: `${g.face!.y}%`, width: `${g.face!.w}%`, height: `${g.face!.h}%` }} />
                      <div className="mono absolute right-0 bottom-0 left-0 bg-ink/80 p-2 text-[10px]">{g.cap} · {g.yr}</div>
                    </motion.div>
                  ))}
                </div>
                <p className="mono mt-3 text-[10.5px] text-muted">Reconocimiento simulado para la demo. TODO PRODUCCIÓN: búsqueda por embeddings faciales con consentimiento explícito y borrado automático.</p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ---------- contenido exclusivo ----------

export function Exclusivo() {
  const { stamps } = useRaverStats()
  const went = (pastId: string) => stamps.some((s) => s.pastId === pastId)
  const [play, setPlay] = useState<string | null>(null)
  const items = [
    { id: 'after-jb', kind: 'Aftermovie completo', title: 'Birthday Open to Close · 2026', art: 'javicumple26-800x380jpg.jpg', video: 'web/javi-pista.mp4', pastId: 'past-jb-26' },
    ...SETS.filter((s) => s.exclusiveFor).map((s) => ({ id: s.id, kind: 'Set inédito', title: `${s.artist} · ${s.title}`, art: s.art, video: undefined, pastId: s.exclusiveFor! })),
    { id: 'after-gooc', kind: 'Aftermovie completo', title: 'Get Out of the City · Otoño 2025', art: 'recap-magic.jpg', video: undefined, pastId: 'past-gooc-25' },
  ]
  return (
    <div>
      <SectionHead title="Solo para los que estuvieron" eyebrow="Contenido exclusivo" />
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((it) => {
          const ok = went(it.pastId)
          const p = pastById(it.pastId)!
          return (
            <BrandScope key={it.id} brand={p.brand}>
              <div className="relative isolate overflow-hidden border border-line">
                {play === it.id && it.video ? (
                  <video src={asset(it.video)} controls autoPlay playsInline className="aspect-video w-full bg-black" />
                ) : (
                  <button disabled={!ok} onClick={() => (it.video ? setPlay(it.id) : toast(`Reproduciendo: ${it.title}`, 'ok'))} className="group relative block aspect-video w-full text-left">
                    <span className={`absolute inset-0 bg-cover bg-center transition duration-700 ${ok ? 'group-hover:scale-105' : 'blur-md grayscale'}`} style={{ backgroundImage: bg(it.art) }} />
                    <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
                    <span className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-acc text-ink">{ok ? <Play fill="currentColor" /> : <Lock />}</span>
                    <span className="absolute bottom-4 left-4 right-4">
                      <span className="mono block text-[10.5px] tracking-[.16em] text-acc uppercase">{it.kind}</span>
                      <span className="block text-xl font-black uppercase">{it.title}</span>
                      <span className="mono block text-[10.5px] text-muted">{ok ? 'Estuviste · desbloqueado' : `Solo para los que fueron a ${p.name} ${new Date(p.date).getFullYear()}`}</span>
                    </span>
                  </button>
                )}
              </div>
            </BrandScope>
          )
        })}
      </div>
    </div>
  )
}

// ---------- votación + encuesta ----------

export function Comunidad() {
  const { votes, myVote, vote, survey, answerSurvey } = useDemo()
  const total = Object.values(votes).reduce((a, b) => a + b, 0)
  const [rating, setRating] = useState(0)
  const [best, setBest] = useState('')
  const [improve, setImprove] = useState('')
  const lead = Object.entries(votes).sort((a, b) => b[1] - a[1])[0]?.[0]
  return (
    <div className="space-y-14">
      <BrandScope brand="trance">
        <SectionHead title="¿Quién abre la próxima Resistance?" eyebrow="Votación del warm-up · en vivo" />
        <div className="space-y-3">
          {WARMUP_CANDIDATES.map((c) => {
            const v = votes[c.id] ?? 0
            const pct = v / total
            const mine = myVote === c.id
            return (
              <button key={c.id} disabled={!!myVote} onClick={() => { vote(c.id); toast(`Votaste a ${c.name}. Los resultados se mueven en vivo.`, 'ok') }}
                className={`relative w-full overflow-hidden border p-4 text-left transition ${mine ? 'border-acc glow' : 'border-line hover:border-acc'} disabled:cursor-default`}>
                <motion.div className="absolute inset-y-0 left-0 bg-[rgba(var(--acc-rgb),.14)]" initial={false} animate={{ width: `${pct * 100}%` }} transition={{ duration: 0.8 }} />
                <div className="relative flex items-center justify-between gap-3">
                  <div><div className="flex items-center gap-2 text-xl font-black uppercase">{c.name}{lead === c.id && <Crown size={16} className="text-acc" />}{mine && <Badge>Tu voto</Badge>}</div><div className="mono text-[10.5px] text-muted">{c.style} · {c.from} · ficticio</div></div>
                  <div className="text-right"><div className="text-2xl font-black tabular-nums">{Math.round(pct * 100)}%</div><div className="mono text-[10px] text-muted">{num(v)} votos</div></div>
                </div>
              </button>
            )
          })}
        </div>
        <p className="mono mt-3 flex items-center gap-2 text-[10.5px] text-muted"><Vote size={13} /> {num(total)} votos · cierra el 10 de enero · el ganador abre {EVENTS[0].name}</p>
      </BrandScope>

      <section>
        <SectionHead title="¿Cómo estuvo Ace Ventura?" eyebrow="Encuesta post-evento · 3 preguntas" />
        {survey ? (
          <div className="border border-ok/40 bg-ok/5 p-6"><Check className="mb-2 text-ok" /><div className="text-xl font-black uppercase">Gracias. Lo leemos todo.</div><p className="text-sm text-muted">Le diste {survey.rating}/5 · Lo mejor: {survey.best} · A mejorar: {survey.improve}</p></div>
        ) : (
          <div className="space-y-6 border border-line p-6">
            <div>
              <div className="mb-2 font-bold">1 · Del 1 al 5, ¿cómo estuvo la noche?</div>
              <div className="flex gap-2">{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => setRating(n)} aria-label={`${n} de 5`} className={`grid size-12 place-items-center border ${n <= rating ? 'border-acc bg-acc text-ink' : 'border-line'}`}><Star size={18} fill={n <= rating ? 'currentColor' : 'none'} /></button>)}</div>
            </div>
            <Chips label="2 · ¿Qué fue lo mejor?" options={['El sonido', 'El cierre', 'La gente', 'Las visuales', 'El Boiler']} value={best} onChange={setBest} />
            <Chips label="3 · ¿Qué mejoramos?" options={['Filas', 'Barra', 'Agua', 'Guardarropa', 'Nada, estuvo perfecto']} value={improve} onChange={setImprove} />
            <Btn disabled={!rating || !best || !improve} onClick={() => { answerSurvey({ rating, best, improve }); toast('Encuesta enviada. Sumaste 20 pts.', 'ok') }}>Enviar</Btn>
          </div>
        )}
      </section>
    </div>
  )
}

function Chips({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="mb-2 font-bold">{label}</div>
      <div className="flex flex-wrap gap-2">{options.map((o) => <button key={o} onClick={() => onChange(o)} aria-pressed={value === o} className={`border px-4 py-2 text-sm ${value === o ? 'border-acc bg-acc font-bold text-ink' : 'border-line hover:border-line-2'}`}>{o}</button>)}</div>
    </div>
  )
}

// ---------- preferencias de aviso ----------

export function Preferencias() {
  const { follows, toggleFollow, followArtists, toggleArtist, notifyBy, setNotify } = useDemo()
  const artists = Object.values(ARTISTS).filter((a) => a.name !== 'Por anunciar' && a.id !== 'headliner-30')
  return (
    <div className="space-y-12">
      <section>
        <SectionHead title="Qué fiestas seguís" eyebrow="Te avisamos primero" />
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {PARTY_BRANDS.map((b) => {
            const on = follows.includes(b.slug as BrandSlug)
            return (
              <BrandScope key={b.slug} brand={b.slug}>
                <button onClick={() => toggleFollow(b.slug)} aria-pressed={on} className={`flex w-full items-center justify-between border p-4 text-left ${on ? 'border-acc bg-[rgba(var(--acc-rgb),.08)]' : 'border-line'}`}>
                  <span className="font-black uppercase">{brandFullName(b)}</span>
                  <span className={`grid size-6 place-items-center border ${on ? 'border-acc bg-acc text-ink' : 'border-line-2'}`}>{on && <Check size={14} />}</span>
                </button>
              </BrandScope>
            )
          })}
        </div>
      </section>
      <section>
        <SectionHead title="Qué artistas" eyebrow="Avisos cuando vuelven a tocar" />
        <div className="flex flex-wrap gap-2">{artists.map((a) => { const on = followArtists.includes(a.id); return <button key={a.id} onClick={() => toggleArtist(a.id)} aria-pressed={on} className={`border px-4 py-2.5 text-sm font-bold uppercase ${on ? 'border-acc bg-acc text-ink' : 'border-line hover:border-line-2'}`}>{a.name}</button> })}</div>
      </section>
      <section>
        <SectionHead title="Por dónde" eyebrow="Canales de aviso" />
        <div className="max-w-md divide-y divide-line border border-line">
          {([['whatsapp', 'WhatsApp', 'Preventas y lista de espera'], ['mail', 'Mail', 'Entradas y novedades'], ['push', 'Notificaciones del celu', 'Timetable y alertas de tu recorrido']] as const).map(([k, l, d]) => (
            <label key={k} className="flex items-center justify-between gap-4 p-4"><span><b className="block">{l}</b><span className="text-sm text-muted">{d}</span></span><Switch on={notifyBy[k]} onChange={async (v) => { if (k === 'push' && v) { const p = await askPush(); if (p === 'denied') { toast('El navegador bloqueó los avisos', 'warn'); return } } setNotify(k, v) }} label={l} /></label>
          ))}
        </div>
      </section>
      <p className="mono text-[10.5px] text-muted">TODO PRODUCCIÓN: preferencias en Supabase; envíos por WhatsApp Business API, Resend y Web Push.</p>
      <div className="flex items-center gap-2 text-sm text-muted"><Gift size={14} /> ¿Cumplís años? Te regalamos {money(10000)} en tu próxima entrada.</div>
    </div>
  )
}
