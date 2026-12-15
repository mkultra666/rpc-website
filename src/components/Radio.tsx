import { useEffect } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Pause, Play, Radio as RadioIcon, SkipForward } from 'lucide-react'
import { RADIO, setTitle } from '../data/radio'
import { startRadioClock, useRadio } from '../store/radio'
import { asset } from '../lib/assets'
import { Wave } from './widgets'

const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`

/** Barra fija de Radio RPC: aparece cuando la radio se prende y sigue mientras navegás. */
export function RadioBar() {
  const { started, playing, idx, pos, toggle, next } = useRadio()
  useEffect(() => startRadioClock(), [])
  const cur = RADIO[idx]
  return (
    <AnimatePresence>
      {started && (
        <motion.div initial={{ y: 80 }} animate={{ y: 0 }} exit={{ y: 80 }} className="fixed right-0 bottom-0 left-0 z-[70] border-t border-line bg-ink/92 backdrop-blur-xl">
          <div className="absolute top-0 left-0 h-px bg-acc" style={{ width: `${(pos / cur.min) * 100}%` }} />
          <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-3 px-[clamp(12px,4vw,56px)]">
            <button onClick={toggle} className="grid size-9 shrink-0 place-items-center rounded-full bg-acc text-ink" aria-label={playing ? 'Pausar Radio RPC' : 'Reproducir Radio RPC'}>
              {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="translate-x-px" />}
            </button>
            <img src={asset(cur.art)} alt="" className="hidden size-9 object-cover sm:block" />
            <Link to="/hq/radio" className="min-w-0 flex-1">
              <div className="label flex items-center gap-1.5 text-[9px]! text-acc"><RadioIcon size={11} /> Radio RPC · {playing ? 'en vivo' : 'en pausa'}</div>
              <div className="truncate text-[13px] font-bold">{cur.artist} <span className="font-normal text-muted">— {setTitle(cur)}</span></div>
            </Link>
            <Wave playing={playing} bars={16} className="hidden h-6 md:flex" />
            <span className="mono hidden text-[10.5px] text-muted sm:block">{hm(pos)} / {hm(cur.min)}</span>
            <button onClick={next} className="p-2 text-muted hover:text-paper" aria-label="Siguiente set"><SkipForward size={16} /></button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
