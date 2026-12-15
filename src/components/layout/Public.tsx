import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Smartphone, Ticket, X } from 'lucide-react'
import { RpcLogo, Btn } from '../ui'
import { useDemo } from '../../store/demo'
import { StoreBadges } from '../StoreBadges'
import { ChromeGrid, Cursor } from '../ChromeGrid'
import { realEventById } from '../../data/realEvents'
import { IG_HANDLE, IG_URL, IgBanner, IgHandle, IgNavButton } from '../Instagram'

const LINKS = [
  { to: '/agenda', label: 'Agenda' },
  { to: '/fiestas', label: 'Propuestas' },
  { to: '/hq', label: 'RPC HQ' },
]

function Nav() {
  const [open, setOpen] = useState(false)
  const raverIn = useDemo((s) => s.raverIn)
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])

  return (
    <>
      <nav className="sticky top-0 z-[80] border-b border-line bg-ink/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-1 px-[clamp(16px,4vw,56px)]">
          <Link to="/" className="mr-auto flex shrink-0 items-center gap-3 max-[359px]:[&_img]:h-8 max-[359px]:[&_img]:w-auto" aria-label="Inicio · Rave Parties Corp"><RpcLogo small className="drop-shadow-[0_0_14px_var(--acc)]" /><span className="label hidden text-[9.5px]! text-muted lg:block">Est. 1996 · Buenos Aires</span></Link>
          <div className="hidden items-center md:flex">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => `label px-3 py-2 transition ${isActive ? 'text-paper [text-shadow:0_0_12px_var(--acc)]' : 'text-muted hover:text-paper'}`}>{l.label}</NavLink>
            ))}
            <NavLink to="/tribu" data-tour="tribu-link" className={({ isActive }) => `label px-3 py-2 transition ${isActive ? 'text-paper [text-shadow:0_0_12px_var(--acc)]' : 'text-muted hover:text-paper'}`}>{raverIn ? 'Mi cuenta' : 'Ingresar'}</NavLink>
          </div>
          {/* las dos prioridades, siempre a la vista: 1) entradas (REGLA: siempre a la agenda con todas las fechas, nunca a una ticketera) 2) la app */}
          <IgNavButton className="ml-1 max-[429px]:ml-0 max-[359px]:size-8" />
          <Btn to="/agenda" size="sm" className="ml-1.5 whitespace-nowrap max-[429px]:px-2.5 max-[429px]:[&_svg]:hidden max-[359px]:px-2" icon={<Ticket size={13} />}>Entradas</Btn>
          <Link to="/app" data-tour="nav-app" className="label clip-cut ml-1.5 flex items-center gap-1.5 whitespace-nowrap bg-lime px-2.5 py-2 sm:px-3 max-[429px]:px-2.5 max-[429px]:[&_svg]:hidden max-[359px]:px-2 text-[10px]! font-bold text-ink shadow-[0_0_24px_rgba(157,255,0,.35)] hover:brightness-110"><Smartphone size={13} /> La app</Link>
          <button onClick={() => setOpen(true)} className="ml-1 p-2 text-paper md:hidden" aria-label="Abrir menú" aria-expanded={open}><Menu size={22} /></button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[150] flex flex-col bg-ink px-6 pt-5 pb-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex items-center justify-between">
              <RpcLogo small />
              <button onClick={() => setOpen(false)} aria-label="Cerrar menú" className="p-2"><X size={24} /></button>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-2">
              <Btn to="/agenda" size="lg" icon={<Ticket size={14} />}>Entradas</Btn>
              <Link to="/app" className="label clip-cut flex items-center justify-center gap-2 bg-lime px-4 py-4 font-bold text-ink"><Smartphone size={14} /> La app</Link>
            </div>
            <IgBanner className="mt-3" text="Ahí anunciamos todo y vendemos las entradas." />
            <div className="mt-6 flex flex-col">
              {[{ to: '/', label: 'Inicio' }, ...LINKS, { to: '/tribu', label: raverIn ? 'Mi cuenta' : 'Ingresar' }].map((l) => (
                <Link key={l.to} to={l.to} className="display border-b border-line py-3 text-[clamp(34px,10vw,52px)] hover:text-acc">{l.label}</Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function Footer() {
  const real = realEventById(useLocation().pathname.split('/evento/')[1])
  return (
    <footer className="relative border-t border-line bg-ink/80 px-[clamp(16px,4vw,56px)] pt-12 pb-16 text-sm backdrop-blur">
      <IgBanner className="mx-auto mb-12 max-w-[1400px]" />
      <div className="mx-auto grid max-w-[1400px] gap-10 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <RpcLogo small />
          <p className="mt-4 max-w-[30ch] text-muted">No seguimos la escena. La hacemos. +30 años en la escena de Buenos Aires · desde 1996.</p>
          <IgHandle className="mt-4 text-lg text-paper" size={20} />
          <StoreBadges size="sm" className="mt-5" />
        </div>
        <div className="flex flex-col gap-2">
          <span className="eyebrow mb-1">Explorar</span>
          <Link to="/agenda" className="text-muted hover:text-paper">Agenda</Link>
          <Link to="/fiestas" className="text-muted hover:text-paper">Propuestas</Link>
          <Link to="/hq" className="text-muted hover:text-paper">RPC HQ · Videos</Link>
          <Link to="/hq/radio" className="text-muted hover:text-paper">Radio</Link>
          <Link to="/hq/sets" className="text-muted hover:text-paper">Sets</Link>
          <Link to="/hq/fotos" className="text-muted hover:text-paper">Fotos</Link>
          <Link to="/manifiesto" className="text-muted hover:text-paper">Historia RPC</Link>
          <Link to="/primera-vez" className="text-muted hover:text-paper">¿Primera vez?</Link>
        </div>
        <div className="flex flex-col gap-2">
          <span className="eyebrow mb-1">Entradas</span>
          <Link to="/tribu" className="text-muted hover:text-paper">Mi cuenta</Link>
          <Link to="/reventa" className="text-muted hover:text-paper">Reventa oficial</Link>
          <Link to="/gift" className="text-muted hover:text-paper">Gift cards</Link>
          <Link to="/merch" className="text-muted hover:text-paper">Merch</Link>
          <Link to="/accesos" className="text-muted hover:text-paper">Prensa, RRPP y booking</Link>
        </div>
        <div className="flex flex-col gap-2">
          <span className="eyebrow mb-1">RPC</span>
          <Link to="/app" className="text-lime hover:text-paper">La app de RPC</Link>
          <a href={IG_URL} target="_blank" rel="noopener noreferrer" className="text-paper hover:text-[#ff5c93]">Instagram · {IG_HANDLE} ↗</a>
          <a href="https://www.youtube.com/ravepartiescorp" target="_blank" rel="noopener noreferrer" className="text-muted hover:text-paper">YouTube ↗</a>
          <a href="./staff/" className="text-muted hover:text-paper">App del equipo ↗</a>
        </div>
      </div>
      <div className="label mx-auto mt-12 flex max-w-[1400px] flex-wrap justify-between gap-3 border-t border-line pt-6 text-[9.5px]! text-muted">
        <span>© 1996 — 2027 Rave Parties Corp · +18</span>
        <span>{real ? `${real.name} · Venta oficial en ${real.ticketsVendor}` : 'Demo · datos de ejemplo · V6'}</span>
      </div>
    </footer>
  )
}

export default function PublicLayout() {
  const loc = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  return (
    <div className="min-h-svh">
      <ChromeGrid />
      <Cursor />
      <a href="#contenido" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('contenido')?.focus() }}>Saltar al contenido</a>
      <Nav />
      <motion.main id="contenido" tabIndex={-1} className="relative outline-none" key={loc.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        <Outlet />
      </motion.main>
      <Footer />
    </div>
  )
}
