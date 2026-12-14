import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Camera, CameraOff, Check, CloudOff, Maximize, Minus, Monitor, Plus, RefreshCw, ScanLine, ShieldAlert, Users, X } from 'lucide-react'
import { ARTISTS, EVENTS } from '../../data/events'
import { brandBySlug } from '../../data/brands'
import { GUESTS } from '../../data/production'
import { DOOR_BASE_IN } from '../../data/live'
import { ModuleHead, Panel } from '../../components/layout/Backstage'
import { BrandMark, BrandScope, BrandTexture } from '../../components/brand'
import { Badge, Btn, Switch } from '../../components/ui'
import { QR } from '../../components/widgets'
import { AXIS, ChartTip, GRID } from './charts'
import { useCurrentEvent } from './Ventas'
import { doorCurve } from '../../lib/metrics'
import { hhmm, num, timeAgo } from '../../lib/format'
import { soldOf, useDemo, useEventTiers } from '../../store/demo'

/** Ingresos ya registrados antes de abrir la demo (la "noche" arranca con gente adentro). */
const BASE_IN = DOOR_BASE_IN

type Verdict = { kind: 'ok' | 'dup' | 'bad'; title: string; l1: string; l2: string }

// Nombres de ejemplo para escaneos de prueba
const DEMO_PEOPLE = [['Camila Ferreyra', '41.208.774'], ['Joaquín Sosa', '39.551.220'], ['Abril Medina', '43.002.118'], ['Ian Rossi', '40.778.903'], ['Delfina Castro', '42.310.556']]

export default function Puerta() {
  const ev = useCurrentEvent()
  const tiers = useEventTiers(ev.id)
  const { door, scan, wallet, checkGuest } = useDemo()
  const d = door[ev.id] ?? { entered: 0, dup: 0, bad: 0, log: [], guestsIn: {}, usedCodes: {} }
  const [v, setV] = useState<Verdict | null>(null)
  const [offline, setOffline] = useState(true)
  const [syncAt, setSyncAt] = useState(Date.now() - 4 * 60000)
  const [cam, setCam] = useState<'off' | 'on' | 'unsupported'>('off')
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const sold = soldOf(tiers)
  const entered = BASE_IN + d.entered
  const curve = useMemo(() => doorCurve(sold, entered), [sold, entered])

  const show = (x: Verdict) => {
    setV(x)
    if ('vibrate' in navigator) navigator.vibrate(x.kind === 'ok' ? 60 : [80, 60, 80])
    setTimeout(() => setV((cur) => (cur === x ? null : cur)), 2600)
  }

  /** Valida un código: entradas de la billetera demo + códigos con formato RPC. */
  const validate = (code: string) => {
    const t = wallet.find((w) => w.code === code && w.eventId === ev.id && !w.resale)
    const used = d.usedCodes[code]
    if (used) { scan(ev.id, 'dup', code); return show({ kind: 'dup', title: 'Ya ingresó', l1: `${code}`, l2: `Primer ingreso ${hhmm(new Date(used))} en puerta 1 · no dejar pasar` }) }
    if (t) { scan(ev.id, 'ok', code, t.holder, t.tierName); return show({ kind: 'ok', title: 'Adelante', l1: `${t.holder} · ${t.tierName}`, l2: `Pedir DNI ${t.dni}` }) }
    if (/^RPC-[A-Z0-9]+-[0-9A-F]{4}-[0-9A-F]{4}$/.test(code)) {
      const [n, dni] = DEMO_PEOPLE[code.charCodeAt(code.length - 1) % DEMO_PEOPLE.length]
      scan(ev.id, 'ok', code, n, 'General · 1ª tanda')
      return show({ kind: 'ok', title: 'Adelante', l1: `${n} · General · 1ª tanda`, l2: `Pedir DNI ${dni}` })
    }
    scan(ev.id, 'bad', code)
    show({ kind: 'bad', title: 'No válida', l1: 'Firma incorrecta · el código no lo emitimos nosotros', l2: 'Derivar a la mesa de la productora' })
  }

  const test = (k: 'ok' | 'dup' | 'bad') => {
    if (k === 'ok') {
      const fresh = wallet.find((w) => w.eventId === ev.id && !w.resale && !d.usedCodes[w.code])
      const code = fresh?.code ?? `RPC-DEMO-${Math.random().toString(16).slice(2, 6).toUpperCase()}-${Math.random().toString(16).slice(2, 6).toUpperCase()}`
      return validate(code)
    }
    if (k === 'dup') {
      const last = Object.keys(d.usedCodes)[0]
      if (last) return validate(last)
      scan(ev.id, 'dup', 'RPC-30-8F2C-A91D')
      return show({ kind: 'dup', title: 'Ya ingresó', l1: 'RPC-30-8F2C-A91D · General', l2: 'Primer ingreso 01:12 en puerta 1 · no dejar pasar' })
    }
    validate('XX-FAKE-' + Math.random().toString(36).slice(2, 7))
  }

  // ---- cámara (BarcodeDetector si existe) ----
  const startCam = async () => {
    const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector
    if (!BD || !navigator.mediaDevices?.getUserMedia) { setCam('unsupported'); return }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
      setCam('on')
      requestAnimationFrame(async () => {
        if (!video.current || !stream.current) return
        video.current.srcObject = stream.current
        await video.current.play()
        const det = new BD({ formats: ['qr_code'] })
        let lastCode = ''
        const loop = async () => {
          if (!stream.current || !video.current) return
          try {
            const r = await det.detect(video.current)
            if (r[0] && r[0].rawValue !== lastCode) { lastCode = r[0].rawValue; validate(r[0].rawValue); setTimeout(() => (lastCode = ''), 3000) }
          } catch { /* cuadro sin QR */ }
          setTimeout(loop, 350)
        }
        loop()
      })
    } catch { setCam('unsupported') }
  }
  const stopCam = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setCam('off') }
  useEffect(() => () => stopCam(), [])

  const peak = curve.reduce((a, c, i) => (i > 0 && c.esperado - curve[i - 1].esperado > a.v ? { h: curve[i - 1].h + '–' + c.h, v: c.esperado - curve[i - 1].esperado } : a), { h: '', v: 0 })

  return (
    <div className="space-y-5">
      <ModuleHead title="Puerta" sub="Terminal de escaneo · pensada para el celu" right={<Btn to="/backstage/pantalla" variant="ghost" size="sm" icon={<Monitor size={13} />}>Pantalla del venue</Btn>} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,460px)_1fr]">
        {/* terminal */}
        <div className="space-y-3" data-tour="door">
          <div className={`flex items-center justify-between gap-3 border px-4 py-3 text-sm ${offline ? 'border-warn/40 bg-warn/5' : 'border-ok/40 bg-ok/5'}`}>
            <span className="flex items-center gap-2">{offline ? <CloudOff size={16} className="text-warn" /> : <RefreshCw size={16} className="text-ok" />}{offline ? `Modo sin conexión · ${num(sold)} entradas en el celu` : `Sincronizado ${timeAgo(syncAt)}`}</span>
            <label className="flex items-center gap-2 text-xs"><span className="mono text-muted">Online</span><Switch on={!offline} onChange={(x) => { setOffline(!x); if (x) setSyncAt(Date.now()) }} label="Conexión" /></label>
          </div>

          <div className="grid grid-cols-3 gap-px bg-line text-center">
            <div className="bg-ink p-3"><b className="block text-3xl font-black text-ok tabular-nums">{num(entered)}</b><span className="eyebrow text-[9px]!">Ingresaron</span></div>
            <div className="bg-ink p-3"><b className="block text-3xl font-black tabular-nums">{num(sold)}</b><span className="eyebrow text-[9px]!">Vendidas</span></div>
            <div className="bg-ink p-3"><b className="block text-3xl font-black text-bad tabular-nums">{7 + d.dup + d.bad}</b><span className="eyebrow text-[9px]!">Rechazos</span></div>
          </div>

          <div className="relative aspect-square overflow-hidden border border-line-2 bg-black">
            {cam === 'on' ? <video ref={video} muted playsInline className="h-full w-full object-cover" /> : (
              <div className="grid h-full place-items-center p-6 text-center">
                {cam === 'unsupported' ? <div className="text-sm text-muted"><CameraOff className="mx-auto mb-2" />Este navegador no deja leer QR con la cámara. Usá los botones de prueba (en la fiesta se usa el celu de puerta con Chrome).</div>
                  : <button onClick={startCam} className="flex flex-col items-center gap-3"><span className="grid size-24 place-items-center rounded-full bg-acc text-ink shadow-[0_0_60px_rgba(var(--acc-rgb),.5)]"><ScanLine size={40} /></span><span className="text-2xl font-black uppercase">Escanear</span><span className="mono text-[10.5px] text-muted">Abre la cámara trasera</span></button>}
              </div>
            )}
            <div className="pointer-events-none absolute inset-[14%] border-2 border-white/20">
              {['top-0 left-0 border-t-4 border-l-4', 'top-0 right-0 border-t-4 border-r-4', 'bottom-0 left-0 border-b-4 border-l-4', 'bottom-0 right-0 border-b-4 border-r-4'].map((c) => <i key={c} className={`absolute size-8 border-acc ${c}`} />)}
              {cam === 'on' && <motion.div className="absolute inset-x-0 h-0.5 bg-acc shadow-[0_0_16px_var(--acc)]" animate={{ top: ['0%', '100%', '0%'] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }} />}
            </div>
            {cam === 'on' && <button onClick={stopCam} className="absolute top-3 right-3 border border-white/30 bg-black/60 p-2" aria-label="Cerrar cámara"><X size={16} /></button>}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Btn variant="ghost" onClick={() => test('ok')} className="border-ok/50! text-ok!">Válida</Btn>
            <Btn variant="ghost" onClick={() => test('dup')} className="border-warn/50! text-warn!">Repetida</Btn>
            <Btn variant="ghost" onClick={() => test('bad')} className="border-bad/50! text-bad!">Falsa</Btn>
          </div>
          <p className="mono text-[10.5px] text-muted">Botones de prueba: así se ve la pantalla en cada caso. Si compraste una entrada en la demo, "Válida" usa tu QR; si la escaneás dos veces, sale "Ya ingresó". {cam !== 'on' && <button onClick={startCam} className="text-acc underline"><Camera size={11} className="inline" /> Probar con la cámara</button>}</p>
        </div>

        <div className="space-y-5">
          <Panel title="Aforo en vivo" right={<Badge tone="ok"><Users size={10} /> {Math.round((entered / Math.max(1, sold)) * 100)}% adentro</Badge>}>
            <div className="mb-2 flex flex-wrap gap-x-6 gap-y-1 text-sm"><span>Entraron <b>{num(entered)}</b> de <b>{num(sold)}</b></span><span className="text-muted">Pico estimado: <b className="text-paper">{peak.h}</b></span><span className="text-muted">Faltan ~{num(Math.max(0, sold * 0.95 - entered))}</span></div>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={curve} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid {...GRID} />
                  <XAxis dataKey="h" {...AXIS} />
                  <YAxis {...AXIS} width={44} tickFormatter={(x) => num(x)} />
                  <Tooltip content={<ChartTip fmt={(x) => num(x) + ' personas'} />} />
                  <Line type="monotone" dataKey="esperado" name="Esperado" stroke="#8EA3B8" strokeDasharray="5 5" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="real" name="Real" stroke="var(--acc)" strokeWidth={2} dot={{ r: 4, strokeWidth: 2, stroke: '#07101D' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="mono flex gap-4 text-[10.5px] text-muted"><span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-acc" /> Real</span><span className="flex items-center gap-2"><span className="w-5 border-t-2 border-dashed border-muted" /> Esperado</span></div>
          </Panel>

          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="Invitados y prensa">
              <ul className="divide-y divide-line">
                {GUESTS.map((g) => {
                  const n = d.guestsIn[g.name] ?? 0
                  return (
                    <li key={g.name} className="flex items-center justify-between gap-3 py-2 text-sm">
                      <span className="min-w-0"><b className="block truncate">{g.name}</b><span className="mono text-[10px] text-muted">{g.kind} · {n}/{g.slots} adentro</span></span>
                      <span className="flex items-center border border-line">
                        <button onClick={() => checkGuest(ev.id, g.name, -1)} className="p-1.5 hover:text-acc" aria-label="Restar"><Minus size={12} /></button>
                        <span className={`w-6 text-center text-sm font-bold tabular-nums ${n >= g.slots ? 'text-ok' : ''}`}>{n}</span>
                        <button disabled={n >= g.slots} onClick={() => checkGuest(ev.id, g.name, 1)} className="p-1.5 hover:text-acc disabled:opacity-30" aria-label="Sumar"><Plus size={12} /></button>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </Panel>
            <Panel title="Últimos escaneos">
              <ul className="space-y-1.5">
                {d.log.slice(0, 9).map((l, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <span className={`grid size-5 shrink-0 place-items-center rounded-full ${l.verdict === 'ok' ? 'bg-ok text-ink' : l.verdict === 'dup' ? 'bg-warn text-ink' : 'bg-bad text-white'}`}>{l.verdict === 'ok' ? <Check size={11} /> : l.verdict === 'dup' ? '!' : <X size={11} />}</span>
                    <span className="min-w-0 flex-1 truncate">{l.name || (l.verdict === 'bad' ? 'Código no válido' : l.code)}</span>
                    <span className="mono text-[10px] text-muted">{hhmm(new Date(l.ts))}</span>
                  </li>
                ))}
                {!d.log.length && <li className="text-sm text-muted">Todavía no escaneaste nada en esta demo.</li>}
              </ul>
            </Panel>
          </div>
        </div>
      </div>

      {/* feedback a pantalla completa */}
      <AnimatePresence>
        {v && (
          <motion.button onClick={() => setV(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className={`fixed inset-0 z-[400] flex flex-col items-center justify-center gap-4 p-8 text-center ${v.kind === 'ok' ? 'bg-ok text-ink' : v.kind === 'dup' ? 'bg-warn text-ink' : 'bg-bad text-white'}`}>
            <motion.div initial={{ scale: 0.4 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 11 }} className="grid size-36 place-items-center rounded-full border-[6px] border-current">
              {v.kind === 'ok' ? <Check size={80} strokeWidth={3} /> : v.kind === 'dup' ? <span className="text-8xl font-black">!</span> : <ShieldAlert size={72} />}
            </motion.div>
            <div className="display text-[clamp(56px,14vw,140px)]">{v.title}</div>
            <div className="text-xl font-bold">{v.l1}</div>
            <div className="mono text-sm opacity-80">{v.l2}</div>
            <div className="mono mt-6 text-[10px] tracking-[.2em] uppercase opacity-60">Tocá para seguir</div>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

/**
 * MODO PANTALLA DEL VENUE — para proyectar en las pantallas de Groove.
 * Reloj de la noche acelerado (1 s = 1 min) para que en la demo se vea avanzar.
 */
export function Pantalla() {
  const eventId = useDemo((s) => s.eventId)
  const ev = EVENTS.find((e) => e.id === eventId) ?? EVENTS[0]
  const b = brandBySlug(ev.brand)
  const nav = useNavigate()
  const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return (h < 12 ? h + 24 : h) * 60 + m }
  const start = toMin(ev.timetable[0].start)
  const end = toMin(ev.timetable[ev.timetable.length - 1].end)
  const [clock, setClock] = useState(() => start + Math.round((end - start) * 0.42))
  useEffect(() => {
    const id = setInterval(() => setClock((c) => (c + 1 > end ? start : c + 1)), 1000)
    const k = (e: KeyboardEvent) => e.key === 'Escape' && !document.fullscreenElement && nav('/backstage/puerta')
    addEventListener('keydown', k)
    return () => { clearInterval(id); removeEventListener('keydown', k) }
  }, [start, end, nav])
  const cur = ev.timetable.find((s) => clock >= toMin(s.start) && clock < toMin(s.end)) ?? ev.timetable[0]
  const idx = ev.timetable.indexOf(cur)
  const next = ev.timetable[idx + 1]
  const mins = next ? toMin(next.start) - clock : end - clock
  const hh = String(Math.floor(clock / 60) % 24).padStart(2, '0')
  const mm = String(clock % 60).padStart(2, '0')
  const msgs = ['Tomá agua · hidratación gratis al lado del Boiler', 'Cuidá al de al lado', 'Subí tu foto con #RPC30', 'Tu sello del pasaporte se carga solo', 'Respeto siempre · acoso cero']
  return (
    <BrandScope brand={ev.brand} className="fixed inset-0 z-[500] overflow-hidden bg-ink text-paper">
      <BrandTexture texture={b.texture} />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(var(--acc-rgb),.18),transparent_60%)]" />
      <div className="relative flex h-full flex-col p-[4vw]">
        <div className="flex items-start justify-between">
          <BrandMark brand={b} size="lg" />
          <div className="text-right"><div className="mono text-[1.4vw] tracking-[.3em] text-acc uppercase">{ev.name}</div><div className="text-[5vw] leading-none font-black tabular-nums">{hh}:{mm}</div></div>
        </div>
        <div className="flex flex-1 flex-col justify-center">
          <div className="mono text-[1.6vw] tracking-[.4em] text-acc uppercase">Ahora en cabina</div>
          <AnimatePresence mode="wait">
            <motion.div key={cur.artist} initial={{ opacity: 0, y: 60, filter: 'blur(12px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -60 }} transition={{ duration: 0.9 }} className={`display text-[11vw] ${ev.brand === 'trance' ? 'glitch' : ''}`}>
              {ARTISTS[cur.artist].name}
            </motion.div>
          </AnimatePresence>
          <div className="mt-[2vw] flex items-center gap-[2vw] text-[2vw]">
            {next ? <>Próximo: <b className="text-acc uppercase">{ARTISTS[next.artist].name}</b> en {mins} min</> : <>Cierre en {mins} min</>}
          </div>
        </div>
        <div className="flex items-end justify-between gap-[3vw]">
          <div className="flex gap-[1.2vw]">
            {ev.timetable.map((s, i) => (
              <div key={i} className={`border-t-4 pt-[.8vw] ${i === idx ? 'border-acc' : i < idx ? 'border-white/15 opacity-40' : 'border-white/30'}`} style={{ width: '14vw' }}>
                <div className="mono text-[1.1vw] text-muted">{s.start} — {s.end}</div>
                <div className="text-[1.5vw] leading-tight font-black uppercase">{ARTISTS[s.artist].name}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-[1vw]"><div className="mono max-w-[14vw] text-right text-[1vw] text-muted uppercase">Tu pasaporte y tus fotos en la tribu</div><QR value="https://mkultra666.github.io/rpc-website/v5/#/tribu" size={110} /></div>
        </div>
        <div className="marquee mt-[2vw] border-t border-white/15 pt-[1vw]"><div className="mono text-[1.2vw] tracking-[.2em] uppercase">{[0, 1].map((k) => <span key={k}>{msgs.map((m) => <span key={m} className="pr-[4vw]">{m} <span className="text-acc">✦</span></span>)}</span>)}</div></div>
      </div>
      <div className="absolute top-3 left-1/2 flex -translate-x-1/2 gap-2 opacity-30 transition hover:opacity-100">
        <button onClick={() => document.documentElement.requestFullscreen?.()} className="mono flex items-center gap-1.5 border border-white/30 bg-black/50 px-3 py-1.5 text-[10px] uppercase"><Maximize size={12} /> Pantalla completa</button>
        <Link to="/backstage/puerta" className="mono border border-white/30 bg-black/50 px-3 py-1.5 text-[10px] uppercase">Salir (Esc)</Link>
      </div>
    </BrandScope>
  )
}
