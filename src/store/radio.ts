import { create } from 'zustand'
import { RADIO } from '../data/radio'

/**
 * Estado de Radio RPC (demo): qué suena, si está en play y cuánto lleva.
 * No hay audio real: el avance se simula. La barra de abajo y la página
 * de RPC HQ comparten este estado, así la radio sigue mientras navegás.
 * TODO PRODUCCIÓN: un <audio> con el stream del servidor de radio, y el
 * "qué suena" desde su API (now playing).
 */
interface RadioState {
  started: boolean
  playing: boolean
  idx: number
  /** minutos transcurridos del set actual */
  pos: number
  toggle: () => void
  next: () => void
  prev: () => void
  playIdx: (i: number) => void
  tick: () => void
}

export const useRadio = create<RadioState>((set, get) => ({
  started: false,
  playing: false,
  idx: 0,
  pos: 37,
  toggle: () => set((s) => ({ playing: !s.playing, started: true })),
  next: () => set((s) => ({ idx: (s.idx + 1) % RADIO.length, pos: 0, started: true })),
  prev: () => set((s) => ({ idx: (s.idx - 1 + RADIO.length) % RADIO.length, pos: 0, started: true })),
  playIdx: (i) => set({ idx: i, pos: 0, playing: true, started: true }),
  // en la demo, cada segundo real avanza un minuto del set
  tick: () => {
    const s = get()
    if (!s.playing) return
    const cur = RADIO[s.idx]
    if (s.pos + 1 >= cur.min) s.next()
    else set({ pos: s.pos + 1 })
  },
}))

let timer: ReturnType<typeof setInterval> | undefined
export function startRadioClock() {
  if (timer) return
  timer = setInterval(() => useRadio.getState().tick(), 1000)
}
