import { NavLink, Navigate, useParams } from 'react-router'
import { motion } from 'framer-motion'
import { Pause, Play, Radio as RadioIcon, SkipBack, SkipForward } from 'lucide-react'
import { PROGRAM, RADIO, setTitle } from '../../data/radio'
import { useRadio } from '../../store/radio'
import { asset, bg } from '../../lib/assets'
import { Wave } from '../../components/widgets'
import { Archivo, Sets } from './Media'
import { YouTubeGallery } from '../../components/YouTubeGallery'

/**
 * RPC HQ — arranca con lo audiovisual: los videos del canal de YouTube de RPC.
 * /hq (videos) · /hq/radio · /hq/sets · /hq/fotos
 */
const TABS = [
  { id: 'videos', label: 'Videos', to: '/hq' },
  { id: 'radio', label: 'Radio', to: '/hq/radio' },
  { id: 'sets', label: 'Sets', to: '/hq/sets' },
  { id: 'fotos', label: 'Fotos', to: '/hq/fotos' },
]

const hm = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`

function RadioTab() {
  const { playing, idx, pos, toggle, next, prev, playIdx } = useRadio()
  const cur = RADIO[idx]
  const queue = [1, 2, 3, 4].map((k) => RADIO[(idx + k) % RADIO.length])
  return (
    <div className="space-y-10">
      <section className="relative isolate overflow-hidden border border-line-2">
        <motion.div key={cur.id} className="absolute inset-0 -z-10 bg-cover bg-center" style={{ backgroundImage: bg(cur.art) }} initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 0.35, scale: 1 }} transition={{ duration: 1 }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
        <div className="grid items-center gap-8 p-6 md:grid-cols-[auto_1fr] md:p-10">
          <img src={asset(cur.art)} alt="" className="aspect-square w-full max-w-[260px] border border-line-2 object-cover" />
          <div>
            <div className="label flex items-center gap-2 text-[10px]! text-acc"><span className="pulse-dot" /> Radio RPC · en vivo 24/7</div>
            <h2 className="display mt-4 text-[clamp(36px,5.4vw,80px)]">{cur.artist}</h2>
            <p className="mt-2 text-lg font-bold text-acc">{setTitle(cur)}</p>
            <div className="mt-6 flex items-center gap-3">
              <button onClick={prev} className="grid size-11 place-items-center border border-line-2 hover:border-acc" aria-label="Set anterior"><SkipBack size={16} /></button>
              <button onClick={toggle} className="grid size-16 place-items-center rounded-full bg-acc text-ink shadow-[0_0_30px_rgba(var(--acc-rgb),.5)]" aria-label={playing ? 'Pausar' : 'Reproducir'} data-tour="radio-play">
                {playing ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="translate-x-0.5" />}
              </button>
              <button onClick={next} className="grid size-11 place-items-center border border-line-2 hover:border-acc" aria-label="Siguiente set"><SkipForward size={16} /></button>
              <Wave playing={playing} bars={32} className="ml-2 hidden h-10 sm:flex" />
            </div>
            <div className="mt-5 max-w-xl">
              <div className="h-1 bg-white/10"><div className="h-full bg-acc transition-all" style={{ width: `${(pos / cur.min) * 100}%` }} /></div>
              <div className="mono mt-1.5 flex justify-between text-[10.5px] text-muted"><span>{hm(pos)}</span><span>{hm(cur.min)}</span></div>
            </div>
            <p className="mono mt-4 text-[10.5px] text-muted">Demo: no suena audio real. La radio sigue en la barra de abajo mientras navegás.</p>
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <section>
          <h3 className="label mb-3 text-[10.5px]! text-muted">Lo que sigue</h3>
          <ul className="divide-y divide-line border-y border-line">
            {queue.map((s) => (
              <li key={s.id}>
                <button onClick={() => playIdx(RADIO.indexOf(s))} className="group flex w-full items-center gap-4 py-3 text-left">
                  <img src={asset(s.art)} alt="" className="size-14 object-cover" />
                  <span className="min-w-0 flex-1"><b className="block truncate text-lg uppercase tracking-tight">{s.artist}</b><span className="block truncate text-sm text-muted">{setTitle(s)}</span></span>
                  <span className="mono text-[11px] text-muted">{hm(s.min)}</span>
                  <Play size={16} className="text-muted group-hover:text-acc" />
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="label mb-3 text-[10.5px]! text-muted">Programación</h3>
          <div className="grid gap-px bg-line">
            {PROGRAM.map((p) => (
              <div key={p.name} className="bg-ink/85 p-4 backdrop-blur">
                <div className="label text-[9.5px]! text-acc">{p.when}</div>
                <div className="mt-1 text-xl font-black uppercase tracking-tight">{p.name}</div>
                <div className="text-sm text-muted">{p.text}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default function HQ() {
  const { tab = 'videos' } = useParams()
  if (!TABS.some((t) => t.id === tab)) return <Navigate to="/hq" replace />
  return (
    <div>
      <section className="mx-auto max-w-[1400px] px-[clamp(16px,4vw,56px)] pt-14 md:pt-20">
        <span className="label flex w-fit items-center gap-2 border border-acc px-2.5 py-1 text-[10px]! text-acc"><RadioIcon size={12} /> Videos · Radio · Sets · Fotos</span>
        <h1 className="display mt-5 text-[clamp(56px,10vw,150px)]">RPC <span className="chrome-text">HQ</span></h1>
        <p className="mt-4 max-w-[52ch] text-lg text-[#C2D2E2]">Todo lo que suena y se vive en RPC, en un solo lugar: sets en video, docus, la radio y las fotos.</p>
        <nav className="no-scrollbar mt-8 flex gap-1 overflow-x-auto border-b border-line">
          {TABS.map((t) => (
            <NavLink key={t.id} to={t.to} end className={({ isActive }) => `label shrink-0 border-b-2 px-4 py-3 text-[11px]! ${isActive ? 'border-acc text-paper' : 'border-transparent text-muted hover:text-paper'}`}>{t.label}</NavLink>
          ))}
        </nav>
      </section>
      <div className={tab === 'radio' || tab === 'videos' ? 'mx-auto max-w-[1400px] px-[clamp(16px,4vw,56px)] py-10' : ''}>
        {tab === 'radio' && <RadioTab />}
        {tab === 'sets' && <Sets embedded />}
        {tab === 'videos' && <YouTubeGallery />}
        {tab === 'fotos' && <Archivo embedded />}
      </div>
    </div>
  )
}
