import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, Radio, Play, Pause, ChevronUp, User } from 'lucide-react'
import { RpcLogo, Badge, Btn } from '../ui'
import { Wave } from '../widgets'
import { ChromeGrid, Cursor } from '../ChromeGrid'
import { useDemo, upcoming } from '../../store/demo'
import { SETS, scEmbed } from '../../data/sets'
import { asset } from '../../lib/assets'

const LINKS = [
  { to: '/primera-vez', label: '¿Primera vez?' },
  { to: '/agenda', label: 'Agenda' },
  { to: '/fiestas', label: 'Las fiestas' },
  { to: '/sets', label: 'Sets' },
  { to: '/archivo', label: 'Archivo' },
  { to: '/historia', label: '30 años' },
  { to: '/reventa', label: 'Reventa' },
]

function Nav() {
  const [open, setOpen] = useState(false)
  const raverIn = useDemo((s) => s.raverIn)
  const loc = useLocation()
  const next = upcoming()[0]
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])

  return (
    <>
      <nav className="sticky top-0 z-[80] flex h-16 items-center gap-2 border-b border-line bg-ink/80 px-[clamp(14px,4vw,56px)] backdrop-blur-xl">
        <Link to="/" className="mr-auto flex items-center gap-3" aria-label="Inicio · Rave Parties Corp">
          <RpcLogo small className="drop-shadow-[0_0_14px_var(--acc)]" />
          <span className="mono hidden text-[10px] font-semibold tracking-[.2em] text-paper uppercase sm:block">Rave Parties Corp <i className="text-muted not-italic">· Est. 1996</i></span>
        </Link>
        <div className="hidden items-center lg:flex">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => `mono border-b px-3 py-[22px] text-[10.5px] tracking-[.14em] uppercase transition ${isActive ? 'border-acc text-paper [text-shadow:0_0_12px_var(--acc)]' : 'border-transparent text-muted hover:text-paper'}`}>{l.label}</NavLink>
          ))}
        </div>
        <Link to="/tribu" data-tour="tribu-link" className="mono ml-2 hidden items-center gap-2 border border-line-2 px-3 py-2 text-[10px] tracking-[.14em] uppercase hover:border-acc sm:flex">
          <User size={13} /> {raverIn ? 'Mi tribu' : 'Entrar'}
        </Link>
        <Btn to={`/evento/${next.id}`} size="sm" className="ml-1">Entradas</Btn>
        <button onClick={() => setOpen(true)} className="ml-1 p-2 text-paper lg:hidden" aria-label="Abrir menú" aria-expanded={open}><Menu size={22} /></button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[150] flex flex-col bg-ink px-6 pt-5 pb-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex items-center justify-between">
              <RpcLogo small />
              <button onClick={() => setOpen(false)} aria-label="Cerrar menú" className="p-2"><X size={24} /></button>
            </div>
            <div className="mt-10 flex flex-col gap-1">
              {[{ to: '/', label: 'Inicio' }, ...LINKS, { to: '/tribu', label: raverIn ? 'Mi tribu' : 'Entrar a la tribu' }, { to: '/accesos', label: 'Accesos y RRPP' }].map((l, i) => (
                <motion.div key={l.to} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <Link to={l.to} className="display block py-1.5 text-[clamp(34px,10vw,56px)] hover:text-acc">{l.label}</Link>
                </motion.div>
              ))}
            </div>
            <div className="mt-auto"><Btn to={`/evento/${next.id}`} className="w-full" size="lg">Comprá tu entrada</Btn></div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function Footer() {
  const { cursor, setCursor } = useDemo()
  return (
    <footer className="border-t border-line px-[clamp(14px,4vw,56px)] pt-14 pb-28">
      <div className="mx-auto grid max-w-[1400px] gap-10 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div>
          <img src={asset('RPC.png')} alt="Rave Parties Corp · since 1996" className="w-40" />
          <p className="mt-5 max-w-[34ch] text-sm text-muted">No seguimos la escena. La hacemos. Treinta años empujando la cultura electrónica en Buenos Aires · 1996 — 2026.</p>
          <div className="mt-4"><Badge tone="demo">Demo · datos de ejemplo</Badge></div>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <span className="eyebrow mb-1">La pista</span>
          <Link to="/agenda" className="hover:text-acc">Agenda</Link>
          <Link to="/fiestas" className="hover:text-acc">Las fiestas</Link>
          <Link to="/primera-vez" className="text-acc2 hover:text-acc">¿Primera vez?</Link>
          <Link to="/sets" className="hover:text-acc">Sets</Link>
          <Link to="/archivo" className="hover:text-acc">Archivo visual</Link>
          <Link to="/historia" className="hover:text-acc">Treinta años</Link>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <span className="eyebrow mb-1">Entradas</span>
          <Link to="/reventa" className="hover:text-acc">Reventa oficial</Link>
          <Link to="/gift" className="hover:text-acc">Gift cards</Link>
          <Link to="/merch" className="hover:text-acc">Merch drop</Link>
          <Link to="/tribu" className="hover:text-acc">La tribu</Link>
          <Link to="/accesos" className="hover:text-acc">Accesos, RRPP, booking y prensa</Link>
        </div>
        <div className="flex flex-col gap-2 text-sm">
          <span className="eyebrow mb-1">Equipo</span>
          <Link to="/backstage" className="hover:text-acc">Backstage</Link>
          <Link to="/backstage/puerta" className="hover:text-acc">Terminal de puerta</Link>
          <a href="https://www.instagram.com/ravepartiescorp/" target="_blank" rel="noopener noreferrer" className="hover:text-acc">Instagram ↗</a>
          <a href="https://www.youtube.com/@RavePartiesCorp" target="_blank" rel="noopener noreferrer" className="hover:text-acc">YouTube ↗</a>
          <a href="../rpc-web-v4.html" className="text-muted hover:text-acc">Ver la versión anterior (V4)</a>
          <button onClick={() => setCursor(!cursor)} className="mono mt-2 hidden w-fit text-[10px] tracking-[.14em] text-muted uppercase hover:text-paper [@media(pointer:fine)]:block">Cursor RPC: {cursor ? 'encendido' : 'apagado'}</button>
        </div>
      </div>
      <div className="mono mx-auto mt-12 flex max-w-[1400px] flex-wrap justify-between gap-3 border-t border-line pt-6 text-[10px] tracking-[.16em] text-muted uppercase">
        <span>© 1996 — 2027 Rave Parties Corp · Buenos Aires</span>
        <span>RPC OS v5 · +18 · Tomá agua, cuidate y cuidá al de al lado</span>
      </div>
    </footer>
  )
}

/** RPC Radio: "en vivo 24/7 desde el archivo". Simulado con los sets; el embed real se abre al expandir. */
function RadioPlayer() {
  const [playing, setPlaying] = useState(false)
  const [open, setOpen] = useState(false)
  const [i, setI] = useState(0)
  const playlist = SETS.filter((s) => !s.exclusiveFor)
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setI((x) => (x + 1) % playlist.length), 30000)
    return () => clearInterval(id)
  }, [playing, playlist.length])
  const now = playlist[i]
  return (
    <div className="fixed right-0 bottom-0 left-0 z-[70]" data-tour="radio">
      <AnimatePresence>
        {open && (
          <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="border-t border-line bg-ink-2/95 p-3 backdrop-blur-xl">
            <div className="mx-auto max-w-3xl">
              <iframe title="RPC Radio · SoundCloud" className="h-[120px] w-full border-0" allow="autoplay" loading="lazy" src={scEmbed('https://soundcloud.com/javier-bussola').replace('visual=true', 'visual=false')} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex h-14 items-center gap-3 border-t border-line bg-ink/90 px-[clamp(12px,4vw,56px)] backdrop-blur-xl">
        <button onClick={() => setPlaying((p) => !p)} className="grid size-9 shrink-0 place-items-center rounded-full bg-acc text-ink" aria-label={playing ? 'Pausar RPC Radio' : 'Reproducir RPC Radio'}>
          {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="translate-x-px" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="mono flex items-center gap-2 text-[9.5px] tracking-[.18em] text-acc uppercase"><Radio size={11} /> RPC Radio · {playing ? 'en vivo 24/7 desde el archivo' : 'tocá play'}</div>
          <div className="truncate text-[12.5px] font-bold">{now.artist} — {now.title}</div>
        </div>
        <Wave playing={playing} bars={18} className="hidden h-6 sm:flex" />
        <button onClick={() => setOpen((o) => !o)} className="mono hidden items-center gap-1 text-[10px] tracking-[.14em] text-muted uppercase hover:text-paper sm:flex" aria-expanded={open}>
          Reproductor real <ChevronUp size={14} className={open ? 'rotate-180' : ''} />
        </button>
      </div>
    </div>
  )
}

export default function PublicLayout() {
  const loc = useLocation()
  return (
    <div className="grain min-h-svh">
      <a href="#contenido" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('contenido')?.focus() }}>Saltar al contenido</a>
      <ChromeGrid />
      <Cursor />
      <Nav />
      <motion.main id="contenido" tabIndex={-1} className="outline-none" key={loc.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
        <Outlet />
      </motion.main>
      <Footer />
      <RadioPlayer />
    </div>
  )
}
