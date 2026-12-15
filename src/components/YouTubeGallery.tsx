import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Play } from 'lucide-react'
import { VIDEO_KINDS, YT_CHANNEL, YT_VIDEOS, ytEmbed, ytThumb, ytWatch, type VideoKind, type YtVideo } from '../data/youtube'

const KIND_LABEL: Record<VideoKind, string> = { set: 'Set', docu: 'Docu / serie', teaser: 'Teaser' }

function YtIcon({ size = 20 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path fill="#FF0033" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8z" />
      <path fill="#fff" d="m9.6 15.6 6.3-3.6-6.3-3.6z" />
    </svg>
  )
}

/** Reproductor grande: muestra la miniatura y carga YouTube recién al tocar play (así la página abre rápido). */
function Player({ v, playing, onPlay }: { v: YtVideo; playing: boolean; onPlay: () => void }) {
  return (
    <div className="relative aspect-video overflow-hidden border border-line-2 bg-black">
      {playing ? (
        <iframe key={v.id} src={ytEmbed(v.id)} title={v.title} className="absolute inset-0 h-full w-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      ) : (
        <button onClick={onPlay} className="group absolute inset-0 text-left" aria-label={`Reproducir ${v.title}`}>
          <AnimatePresence mode="popLayout">
            <motion.img key={v.id} src={ytThumb(v.id, true)} onError={(e) => { e.currentTarget.src = ytThumb(v.id) }} alt="" className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} />
          </AnimatePresence>
          <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
          <span className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-acc sm:size-20 text-ink shadow-[0_0_40px_rgba(var(--acc-rgb),.5)] transition group-hover:scale-110"><Play size={30} fill="currentColor" className="translate-x-0.5" /></span>
          <span className="absolute inset-x-0 bottom-0 p-5 md:p-8">
            <span className="mono block text-[10.5px] text-acc">{KIND_LABEL[v.kind]}{v.channel ? ` · canal de ${v.channel}` : ''}</span>
            <span className="display mt-1 hidden max-w-[24ch] text-[clamp(24px,3.4vw,48px)] sm:block">{v.title}</span>
          </span>
        </button>
      )}
    </div>
  )
}

/** Galería de videos de YouTube de RPC: el destacado arriba y las miniaturas abajo. */
export function YouTubeGallery() {
  const [kind, setKind] = useState<VideoKind | 'all'>('all')
  const [cur, setCur] = useState(YT_VIDEOS[0])
  const [playing, setPlaying] = useState(false)
  const top = useRef<HTMLDivElement>(null)
  const list = YT_VIDEOS.filter((v) => kind === 'all' || v.kind === kind)
  const pick = (v: YtVideo) => {
    setCur(v); setPlaying(true)
    top.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  }
  return (
    <div>
      <div ref={top} className="scroll-mt-24"><Player v={cur} playing={playing} onPlay={() => setPlaying(true)} /></div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <a href={ytWatch(cur.id)} target="_blank" rel="noopener noreferrer" className="mono flex items-center gap-1.5 text-[10.5px] text-muted hover:text-paper">Ver en YouTube <ArrowUpRight size={13} /></a>
        <a href={YT_CHANNEL.url} target="_blank" rel="noopener noreferrer" className="label clip-cut flex items-center gap-2 bg-paper px-4 py-2.5 text-[10.5px]! font-bold text-ink hover:bg-[#ff3355] hover:text-white"><YtIcon size={18} /> Suscribite al canal de RPC</a>
      </div>

      <div className="no-scrollbar mt-10 mb-5 flex gap-2 overflow-x-auto" role="group" aria-label="Filtrar videos">
        {VIDEO_KINDS.map((k) => (
          <button key={k.id} onClick={() => setKind(k.id)} aria-pressed={kind === k.id}
            className={`mono shrink-0 border px-4 py-2.5 text-[10.5px] transition ${kind === k.id ? 'border-paper bg-paper text-ink' : 'border-line-2 text-muted hover:text-paper'}`}>{k.label}</button>
        ))}
      </div>

      <motion.ul layout className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {list.map((v) => (
            <motion.li key={v.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
              <button onClick={() => pick(v)} className={`group block w-full text-left ${cur.id === v.id ? 'is-current' : ''}`} aria-label={`Ver ${v.title}`}>
                <span className={`relative block aspect-video overflow-hidden border ${cur.id === v.id ? 'border-acc' : 'border-line'}`}>
                  <img src={ytThumb(v.id)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                  <span className="absolute inset-0 bg-ink/10 transition group-hover:bg-transparent" />
                  <span className="absolute right-2.5 bottom-2.5 grid size-10 place-items-center rounded-full bg-ink/75 text-paper backdrop-blur transition group-hover:bg-acc group-hover:text-ink"><Play size={16} fill="currentColor" className="translate-x-px" /></span>
                  {cur.id === v.id && <span className="label absolute top-2.5 left-2.5 bg-acc px-2 py-1 text-[9px]! text-ink">{playing ? 'Reproduciendo' : 'Destacado'}</span>}
                </span>
                <span className="mono mt-2.5 block text-[10px] text-acc">{KIND_LABEL[v.kind]}{v.channel ? ` · ${v.channel}` : ''}</span>
                <span className="mt-1 block leading-snug font-bold group-hover:text-acc">{v.title}</span>
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <a href={YT_CHANNEL.url} target="_blank" rel="noopener noreferrer" className="group mt-12 flex flex-wrap items-center justify-between gap-4 border border-line-2 bg-[linear-gradient(110deg,rgba(255,0,51,.14),transparent_60%)] px-5 py-5 hover:border-[#ff3355]">
        <span className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-white"><YtIcon size={30} /></span>
          <span><span className="block text-lg font-black">YouTube · {YT_CHANNEL.name}</span><span className="block text-sm text-muted">Sets completos, docus y series. Todo el archivo audiovisual de RPC.</span></span>
        </span>
        <span className="label clip-cut bg-paper px-4 py-2.5 text-[10.5px]! font-bold text-ink transition group-hover:bg-[#ff3355] group-hover:text-white">Ir al canal ↗</span>
      </a>
    </div>
  )
}

/** Un grupo de videos elegidos (p. ej. los de una fiesta): el primero destacado y el resto en miniatura. */
export function YouTubeSet({ ids }: { ids: string[] }) {
  const vids = ids.map((id) => YT_VIDEOS.find((v) => v.id === id)).filter(Boolean) as YtVideo[]
  const [cur, setCur] = useState(vids[0])
  const [playing, setPlaying] = useState(false)
  if (!cur) return null
  return (
    <div>
      <Player v={cur} playing={playing} onPlay={() => setPlaying(true)} />
      <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        {vids.map((v) => (
          <li key={v.id}>
            <button onClick={() => { setCur(v); setPlaying(true) }} className="group block w-full text-left" aria-label={`Ver ${v.title}`}>
              <span className={`relative block aspect-video overflow-hidden border ${cur.id === v.id ? 'border-acc' : 'border-line'}`}>
                <img src={ytThumb(v.id)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                <span className="absolute right-2 bottom-2 grid size-8 place-items-center rounded-full bg-ink/75 text-paper backdrop-blur group-hover:bg-acc group-hover:text-ink"><Play size={13} fill="currentColor" className="translate-x-px" /></span>
              </span>
              <span className="mt-2 block text-[13px] leading-snug font-bold group-hover:text-acc">{v.title}</span>
            </button>
          </li>
        ))}
      </ul>
      <a href={YT_CHANNEL.url} target="_blank" rel="noopener noreferrer" className="mono mt-4 inline-flex items-center gap-2 text-[10.5px] text-muted hover:text-paper"><YtIcon size={16} /> Más en el canal de YouTube de RPC ↗</a>
    </div>
  )
}

/** Un video de YouTube en una ventana (botón "ver su set"). */
export function YouTubeEmbed({ id, title }: { id: string; title: string }) {
  return (
    <div className="relative aspect-video w-full bg-black">
      <iframe src={ytEmbed(id)} title={title} className="absolute inset-0 h-full w-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
    </div>
  )
}
