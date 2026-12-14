import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { Play, Pause, WifiOff } from 'lucide-react'
import { DAY } from '../lib/format'
import { scEmbed } from '../data/sets'
import type { Artist } from '../data/events'
import { useToast } from '../store/toast'
import { now as clock } from '../lib/clock'

// ---------- cuenta regresiva ----------

export function useCountdown(target: Date) {
  const [now, setNow] = useState(() => clock())
  useEffect(() => {
    const id = setInterval(() => setNow(clock()), 1000)
    return () => clearInterval(id)
  }, [])
  const ms = Math.max(0, target.getTime() - now)
  return { d: Math.floor(ms / DAY), h: Math.floor((ms / 3600000) % 24), m: Math.floor((ms / 60000) % 60), s: Math.floor((ms / 1000) % 60) }
}

export function Countdown({ target, className = '', small = false }: { target: Date; className?: string; small?: boolean }) {
  const c = useCountdown(target)
  const cells: [number, string][] = [[c.d, 'días'], [c.h, 'hs'], [c.m, 'min'], [c.s, 'seg']]
  return (
    <div className={`grid grid-cols-4 gap-px bg-line ${className}`} aria-label={`Faltan ${c.d} días`}>
      {cells.map(([v, l]) => (
        <div key={l} className="bg-ink/80 px-2 py-3 text-center sm:px-4">
          <div className={`relative h-[1em] overflow-hidden font-black leading-none tabular-nums ${small ? 'text-[24px]' : 'text-[clamp(26px,3.6vw,42px)]'}`}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={v} className="block" initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: 0.35 }}>
                {String(v).padStart(2, '0')}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="eyebrow mt-1.5 text-[9px]!">{l}</div>
        </div>
      ))}
    </div>
  )
}

// ---------- QR ----------

export function QR({ value, size = 168 }: { value: string; size?: number }) {
  return (
    <div className="qr-box">
      <QRCodeSVG value={value} size={size} level="M" bgColor="#ffffff" fgColor="#02040A" />
    </div>
  )
}

export function OfflineHint() {
  return <span className="mono inline-flex items-center gap-1.5 text-[10px] text-muted"><WifiOff size={12} /> Funciona sin conexión</span>
}

// ---------- onda / reproductor simulado ----------

export function Wave({ playing, bars = 28, className = '' }: { playing: boolean; bars?: number; className?: string }) {
  const hs = useMemo(() => Array.from({ length: bars }, (_, i) => 30 + ((i * 53) % 70)), [bars])
  return (
    <div className={`wave flex h-8 items-end gap-[3px] ${playing ? '' : 'paused'} ${className}`} aria-hidden>
      {hs.map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${(i % 7) * 0.09}s`, animationDuration: `${0.7 + (i % 5) * 0.12}s` }} />)}
    </div>
  )
}

/** Preview del set de un artista: embed real de SoundCloud si existe, si no un reproductor simulado. */
export function SetPreview({ artist }: { artist: Artist }) {
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setT((x) => (x + 1) % 600), 1000)
    return () => clearInterval(id)
  }, [playing])

  if (artist.set.kind === 'sc' || artist.set.kind === 'yt') {
    return open ? (
      <iframe title={`Set de ${artist.name}`} className="h-[166px] w-full border-0" allow="autoplay" loading="lazy" src={scEmbed(artist.set.url)} />
    ) : (
      <button onClick={() => setOpen(true)} className="flex w-full items-center gap-3 border border-line bg-white/[.03] p-2.5 text-left hover:border-acc">
        <span className="grid size-9 place-items-center bg-acc text-ink"><Play size={16} fill="currentColor" /></span>
        <span className="flex-1">
          <span className="block text-xs font-bold">Escuchar en SoundCloud</span>
          <span className="mono text-[10px] text-muted">Se carga el reproductor real</span>
        </span>
      </button>
    )
  }
  const mm = String(Math.floor(t / 60)).padStart(2, '0')
  const ss = String(t % 60).padStart(2, '0')
  const tba = artist.name === 'Por anunciar'
  return (
    <div className="flex items-center gap-3 border border-line bg-white/[.03] p-2.5">
      <button disabled={tba} onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pausar' : 'Reproducir preview'} className="grid size-9 shrink-0 place-items-center bg-acc text-ink disabled:opacity-30">
        {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
      </button>
      <div className="min-w-0 flex-1">
        <Wave playing={playing} bars={36} className="h-6" />
        <div className="mono mt-1 flex justify-between text-[10px] text-muted">
          <span className="truncate">{artist.set.title} · {artist.set.bpm} BPM</span>
          <span>{tba ? '—' : `${mm}:${ss} / 10:00`}</span>
        </div>
      </div>
    </div>
  )
}

// ---------- toasts ----------

export function Toaster() {
  const toasts = useToast((s) => s.toasts)
  return (
    <div className="pointer-events-none fixed top-20 right-3 left-3 z-[300] flex flex-col items-end gap-2 sm:left-auto sm:w-[360px]" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, x: 40, scale: 0.96 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 40 }}
            className="pointer-events-auto flex w-full items-center gap-3 border border-line-2 bg-ink-2/95 px-4 py-3 text-[13px] shadow-2xl backdrop-blur-xl"
            style={{ borderLeft: `3px solid ${t.color ?? (t.tone === 'ok' ? 'var(--color-ok)' : t.tone === 'warn' ? 'var(--color-warn)' : 'var(--acc)')}` }}>
            {t.tone === 'live' && <span className="pulse-dot shrink-0" style={t.color ? { background: t.color } : undefined} />}
            <span>{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

// ---------- mock de teléfono ----------

export function Phone({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative mx-auto w-[260px] rounded-[38px] border border-white/15 bg-black p-2.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,.8)] ${className}`}>
      <div className="absolute top-3.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
      <div className="relative aspect-[9/19.5] overflow-hidden rounded-[30px] bg-ink">{children}</div>
    </div>
  )
}
