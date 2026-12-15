import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Loader2, Pause, Play, Radio, Shuffle, X } from 'lucide-react'
import { create } from 'zustand'

/**
 * RADIO RPC — todos los sets de Javier Bússola en su SoundCloud, en orden aleatorio.
 * Usa el reproductor oficial de SoundCloud (widget, escondido) y su Widget API para manejarlo con nuestros botones.
 * No necesita clave de API: los sets tienen que ser públicos.
 * La barra queda abajo y sigue sonando mientras navegás por el sitio.
 */
export const SC_PROFILE = 'https://soundcloud.com/javier-bussola'
const SC_USER_API = 'https://api.soundcloud.com/users/21641858' // Javier Bussola
const WIDGET_SRC = `https://w.soundcloud.com/player/?url=${encodeURIComponent(SC_USER_API)}&auto_play=false&visual=false&show_comments=false&show_user=true&hide_related=true`

interface ScSound { title: string; artwork_url?: string | null; permalink_url: string; duration: number; user?: { username: string; avatar_url?: string } }
interface ScWidget {
  bind: (ev: string, cb: (e?: { currentPosition?: number }) => void) => void
  play: () => void; pause: () => void; skip: (i: number) => void
  getSounds: (cb: (s: ScSound[]) => void) => void
  getCurrentSound: (cb: (s: ScSound | null) => void) => void
}
declare global { interface Window { SC?: { Widget: ((el: HTMLIFrameElement) => ScWidget) & { Events: Record<string, string> } } } }

interface RadioState {
  loaded: boolean; ready: boolean; playing: boolean; busy: boolean; open: boolean
  sound: ScSound | null; pos: number; total: number
  set: (p: Partial<RadioState>) => void
}
export const useRadioRPC = create<RadioState>((set) => ({
  loaded: false, ready: false, playing: false, busy: false, open: true, sound: null, pos: 0, total: 0,
  set: (p) => set(p),
}))

let widget: ScWidget | null = null
let count = 0
let last = -1
let pendingPlay = false

const randomIndex = () => {
  if (count < 2) return 0
  let i = Math.floor(Math.random() * count)
  if (i === last) i = (i + 1 + Math.floor(Math.random() * (count - 1))) % count
  last = i
  return i
}
const refreshSounds = () => widget?.getSounds((s) => { count = s.length; useRadioRPC.getState().set({ total: s.length }) })

/** Arranca un set al azar (o el siguiente al azar). */
export function shuffleRadio() {
  const st = useRadioRPC.getState()
  if (!widget || !st.ready) { pendingPlay = true; st.set({ loaded: true, busy: true }); return }
  st.set({ busy: true })
  widget.skip(randomIndex())
}
export function toggleRadio() {
  const st = useRadioRPC.getState()
  if (!st.sound) return shuffleRadio()
  if (st.playing) widget?.pause(); else widget?.play()
}

function loadApi(): Promise<void> {
  if (window.SC?.Widget) return Promise.resolve()
  return new Promise((res, rej) => {
    const s = document.createElement('script')
    s.src = 'https://w.soundcloud.com/player/api.js'
    s.onload = () => res(); s.onerror = rej
    document.head.appendChild(s)
  })
}

const fmt = (ms: number) => { const t = Math.floor(ms / 1000); const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}` }

/** El reproductor escondido + la barra fija de abajo. Va una sola vez en la app. */
export function RadioRPC() {
  const { loaded, playing, busy, open, sound, pos, total, set } = useRadioRPC()
  const frame = useRef<HTMLIFrameElement>(null)
  const [hover, setHover] = useState(false)

  // el reproductor se carga cuando el sitio ya terminó de abrir, así no lo hace más lento
  useEffect(() => {
    const go = () => set({ loaded: true })
    const t = window.setTimeout(go, 4000)
    return () => window.clearTimeout(t)
  }, [set])

  useEffect(() => {
    if (!loaded || !frame.current) return
    let alive = true
    loadApi().then(() => {
      if (!alive || !frame.current || !window.SC) return
      const W = window.SC.Widget
      const w = W(frame.current)
      widget = w
      const E = W.Events
      w.bind(E.READY, () => {
        refreshSounds()
        set({ ready: true })
        if (pendingPlay) { pendingPlay = false; window.setTimeout(() => { refreshSounds(); w.skip(randomIndex()) }, 400) }
      })
      w.bind(E.PLAY, () => { w.getCurrentSound((s) => set({ sound: s, playing: true, busy: false })); refreshSounds() })
      w.bind(E.PAUSE, () => set({ playing: false }))
      w.bind(E.FINISH, () => { refreshSounds(); w.skip(randomIndex()) })
      let lastTick = 0
      w.bind(E.PLAY_PROGRESS, (e) => { const now = Date.now(); if (now - lastTick > 1000) { lastTick = now; set({ pos: e?.currentPosition ?? 0 }) } })
    }).catch(() => set({ busy: false }))
    return () => { alive = false }
  }, [loaded, set])

  const art = sound?.artwork_url?.replace('-large', '-t200x200') || sound?.user?.avatar_url
  const pct = sound ? Math.min(100, (pos / sound.duration) * 100) : 0

  return (
    <>
      {loaded && <iframe ref={frame} src={WIDGET_SRC} title="Radio RPC · SoundCloud de Javier Bússola" allow="autoplay; encrypted-media" className="pointer-events-none fixed -left-[9999px] h-[166px] w-[300px] opacity-0" tabIndex={-1} aria-hidden />}
      <AnimatePresence>
        {open ? (
          <motion.div key="bar" initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="fixed inset-x-0 bottom-0 z-[90] border-t border-line-2 bg-ink/92 backdrop-blur-xl" role="region" aria-label="Radio RPC"
            onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
            <div className="absolute inset-x-0 top-0 h-[2px] bg-white/10"><div className="h-full bg-acc transition-[width] duration-1000 ease-linear" style={{ width: `${pct}%` }} /></div>
            <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-[clamp(12px,3vw,40px)]">
              <button onClick={toggleRadio} disabled={busy && !sound} aria-label={playing ? 'Pausar Radio RPC' : 'Escuchar Radio RPC'}
                className="grid size-11 shrink-0 place-items-center rounded-full bg-acc text-ink shadow-[0_0_24px_rgba(var(--acc-rgb),.45)] transition hover:scale-105 disabled:opacity-70">
                {busy && !playing ? <Loader2 size={18} className="animate-spin" /> : playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="translate-x-px" />}
              </button>
              {art ? <img src={art} alt="" className="hidden size-11 shrink-0 object-cover sm:block" /> : <span className="hidden size-11 shrink-0 place-items-center border border-line-2 text-acc sm:grid"><Radio size={18} /></span>}
              <div className="min-w-0 flex-1">
                <div className="label flex items-center gap-1.5 text-[9px]! text-acc">{playing && <span className="pulse-dot" />} Radio RPC · Javier Bússola</div>
                <div className="truncate text-[13px] font-bold sm:text-sm">{sound ? sound.title : 'Todos los sets de Javi, en modo random'}</div>
              </div>
              {sound && <span className="mono hidden shrink-0 text-[10.5px] text-muted md:block">{fmt(pos)} / {fmt(sound.duration)}</span>}
              <button onClick={shuffleRadio} aria-label="Otro set al azar" title={total ? `Random entre ${total} sets` : 'Random'}
                className="flex shrink-0 items-center gap-1.5 border border-line-2 px-2.5 py-2 text-paper hover:border-acc hover:text-acc">
                <Shuffle size={15} /><span className="label hidden text-[9.5px]! sm:inline">Random</span>
              </button>
              <a href={sound?.permalink_url ?? SC_PROFILE} target="_blank" rel="noopener noreferrer" aria-label="Abrir en SoundCloud" title="Abrir en SoundCloud"
                className="hidden shrink-0 items-center gap-1 text-[#ff7700] hover:text-paper sm:flex"><span className="label text-[9.5px]!">SoundCloud</span><ArrowUpRight size={14} /></a>
              {(hover || !playing) && <button onClick={() => { widget?.pause(); set({ open: false }) }} aria-label="Cerrar la radio" className="shrink-0 p-1.5 text-muted hover:text-paper"><X size={16} /></button>}
            </div>
          </motion.div>
        ) : (
          <motion.button key="pill" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onClick={() => set({ open: true })}
            className="label fixed right-4 bottom-4 z-[90] flex items-center gap-2 rounded-full border border-line-2 bg-ink/90 px-4 py-2.5 text-[10px]! text-paper backdrop-blur hover:border-acc">
            <Radio size={14} className="text-acc" /> Radio RPC
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
