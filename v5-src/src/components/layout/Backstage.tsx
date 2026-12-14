import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Activity, Bell, CalendarRange, DoorOpen, Home, LogOut, Megaphone, RotateCcw, Search, TrendingUp, Wallet, Monitor, PartyPopper, ChevronDown, Globe } from 'lucide-react'
import { ADMINS, MODULES_BY_ROLE, adminByRole, type Module, type Role } from '../../data/admins'
import { EVENTS, ARTISTS } from '../../data/events'
import { brandBySlug } from '../../data/brands'
import { BrandScope, brandVars } from '../brand'
import { Badge, Btn, RpcLogo } from '../ui'
import { useDemo } from '../../store/demo'
import { toast } from '../../store/toast'
import { shortDate, timeAgo } from '../../lib/format'
import { Cursor } from '../ChromeGrid'

export const MODULE_META: Record<Module, { label: string; to: string; icon: typeof Home }> = {
  inicio: { label: 'Inicio', to: '/backstage', icon: Home },
  ventas: { label: 'Ventas y crecimiento', to: '/backstage/ventas', icon: TrendingUp },
  produccion: { label: 'Producción', to: '/backstage/produccion', icon: CalendarRange },
  finanzas: { label: 'Finanzas', to: '/backstage/finanzas', icon: Wallet },
  ezpost: { label: 'Comunicación · ezpost', to: '/backstage/ezpost', icon: Megaphone },
  puerta: { label: 'Puerta', to: '/backstage/puerta', icon: DoorOpen },
  envivo: { label: 'La noche en vivo', to: '/backstage/envivo', icon: PartyPopper },
  actividad: { label: 'Actividad', to: '/backstage/actividad', icon: Activity },
}

// ---------- login de demo ----------

/** TODO PRODUCCIÓN: Supabase Auth (link mágico) + rol en la tabla `admins` con RLS por módulo. */
function BackstageLogin() {
  const login = useDemo((s) => s.loginAdmin)
  const nav = useNavigate()
  const loc = useLocation()
  return (
    <div className="grain relative isolate grid min-h-svh place-items-center overflow-hidden px-4 py-12">
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(rgba(22,139,255,.05)_1px,transparent_1px),linear-gradient(90deg,rgba(22,139,255,.05)_1px,transparent_1px)] bg-[size:32px_32px]" />
      <div className="w-full max-w-3xl">
        <RpcLogo className="mb-8" />
        <span className="eyebrow text-acc2!">RPC OS · Backstage · uso interno</span>
        <h1 className="display mt-3 text-[clamp(44px,8vw,96px)]">Cabina de<br /><span className="chrome-text">control</span></h1>
        <p className="mt-4 max-w-[52ch] text-muted">Cuatro roles, los mismos datos. Cada uno ve su tablero y sus módulos; Dirección ve todo.</p>
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {ADMINS.map((a) => (
            <motion.button key={a.role} whileHover={{ y: -3 }} data-tour={`login-${a.role}`}
              onClick={() => { login(a.role); toast(`Hola ${a.name.split(' ')[0]} · entraste como ${a.title}`, 'ok'); if (loc.pathname === '/backstage/login') nav('/backstage') }}
              className="group flex items-center gap-4 border border-line bg-ink-2/80 p-5 text-left transition hover:border-[color:var(--c)]" style={{ '--c': a.color } as React.CSSProperties}>
              <span className="grid size-12 shrink-0 place-items-center rounded-full text-sm font-black text-ink" style={{ background: a.color }}>{a.initials}</span>
              <span className="flex-1">
                <span className="mono block text-[10px] tracking-[.16em] text-muted uppercase">Entrar como</span>
                <span className="block text-xl font-black uppercase">{a.title}</span>
                <span className="mono text-[10.5px] text-muted">{a.name} · {MODULES_BY_ROLE[a.role].length} módulos</span>
              </span>
            </motion.button>
          ))}
        </div>
        <div className="mono mt-8 flex flex-wrap items-center justify-between gap-3 text-[10.5px] text-muted"><Link to="/" className="hover:text-paper">← Volver al sitio</Link><Badge tone="demo">Demo · usuarios de ejemplo</Badge></div>
      </div>
    </div>
  )
}

// ---------- buscador global ----------

function CommandK({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const nav = useNavigate()
  const { tasks, setEvent, role } = useDemo()
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => ref.current?.focus(), 30) } }, [open])
  const items = useMemo(() => {
    const allowed = role ? MODULES_BY_ROLE[role] : []
    const mods = allowed.map((m) => ({ k: 'Módulo', label: MODULE_META[m].label, go: () => nav(MODULE_META[m].to) }))
    const evs = EVENTS.map((e) => ({ k: 'Evento', label: `${e.name} · ${shortDate(new Date(e.date))}`, go: () => { setEvent(e.id); nav('/backstage/ventas') } }))
    const arts = Object.values(ARTISTS).filter((a) => a.name !== 'Por anunciar').map((a) => ({ k: 'Artista', label: a.name, go: () => nav('/backstage/produccion?tab=booking') }))
    const tks = tasks.slice(0, 200).map((t) => ({ k: 'Tarea', label: `${t.title} · ${EVENTS.find((e) => e.id === t.eventId)?.name ?? 'Borrador'}`, go: () => { if (EVENTS.some((e) => e.id === t.eventId)) setEvent(t.eventId); nav('/backstage/produccion') } }))
    const extra = [{ k: 'Vista', label: 'Pantalla del venue', go: () => nav('/backstage/pantalla') }, { k: 'Vista', label: 'Ver el sitio público', go: () => nav('/') }]
    const all = [...mods, ...evs, ...arts, ...extra, ...tks]
    const n = q.trim().toLowerCase()
    return (n ? all.filter((x) => x.label.toLowerCase().includes(n)) : all).slice(0, 9)
  }, [q, tasks, nav, setEvent, role])
  const run = (x?: (typeof items)[number]) => { if (!x) return; x.go(); onClose() }
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[300] flex items-start justify-center bg-ink/70 px-4 pt-[12vh] backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div initial={{ y: -20, scale: 0.98 }} animate={{ y: 0, scale: 1 }} className="w-full max-w-xl border border-line-2 bg-ink-2 shadow-2xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Buscador">
            <div className="flex items-center gap-3 border-b border-line px-4"><Search size={18} className="text-muted" />
              <input ref={ref} value={q} onChange={(e) => { setQ(e.target.value); setI(0) }} placeholder="Buscá eventos, artistas, tareas, módulos…" className="flex-1 bg-transparent py-4 outline-none"
                onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setI((x) => Math.min(items.length - 1, x + 1)) } if (e.key === 'ArrowUp') { e.preventDefault(); setI((x) => Math.max(0, x - 1)) } if (e.key === 'Enter') run(items[i]); if (e.key === 'Escape') onClose() }} />
              <kbd className="mono text-[10px] text-muted">ESC</kbd>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto py-2">
              {items.map((x, k) => (
                <li key={x.k + x.label + k}><button onMouseEnter={() => setI(k)} onClick={() => run(x)} className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm ${k === i ? 'bg-[rgba(var(--acc-rgb),.12)]' : ''}`}><span className="truncate">{x.label}</span><span className="mono shrink-0 text-[10px] tracking-[.14em] text-muted uppercase">{x.k}</span></button></li>
              ))}
              {!items.length && <li className="px-4 py-6 text-center text-sm text-muted">Nada con "{q}"</li>}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ---------- campanita ----------

function Bellx() {
  const { notices, readNotices } = useDemo()
  const [open, setOpen] = useState(false)
  const unread = notices.filter((n) => !n.read).length
  return (
    <div className="relative">
      <button onClick={() => { setOpen((o) => !o); if (!open) setTimeout(readNotices, 1500) }} className="relative grid size-10 place-items-center border border-line hover:border-acc" aria-label={`Notificaciones (${unread} sin leer)`}>
        <Bell size={17} />
        {unread > 0 && <motion.span key={unread} initial={{ scale: 1.8 }} animate={{ scale: 1 }} className="mono absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-bad text-[10px] font-bold text-white">{unread}</motion.span>}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="absolute right-0 z-50 mt-2 w-[320px] border border-line-2 bg-ink-2 shadow-2xl">
            <div className="eyebrow border-b border-line px-4 py-3">Notificaciones</div>
            <ul className="max-h-[360px] overflow-y-auto">
              {notices.map((n) => <li key={n.id} className="flex gap-3 border-b border-line px-4 py-3 text-sm">{!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-acc" />}<span className="flex-1">{n.text}<span className="mono block text-[10px] text-muted">{timeAgo(n.ts)}</span></span></li>)}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ---------- layout ----------

export default function BackstageLayout() {
  const { role, eventId, setEvent, logoutAdmin, loginAdmin, resetDemo, drafts } = useDemo()
  const [k, setK] = useState(false)
  const [menu, setMenu] = useState(false)
  const nav = useNavigate()
  const loc = useLocation()
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setK((x) => !x) } }
    addEventListener('keydown', h)
    return () => removeEventListener('keydown', h)
  }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  if (!role) return <BackstageLogin />
  const me = adminByRole(role)
  const ev = EVENTS.find((e) => e.id === eventId) ?? EVENTS[0]
  const b = brandBySlug(ev.brand)
  const mods = MODULES_BY_ROLE[role]
  const current = (Object.keys(MODULE_META) as Module[]).find((m) => m !== 'inicio' && loc.pathname.startsWith(MODULE_META[m].to)) ?? 'inicio'
  const allowed = mods.includes(current)

  return (
    <div className="grain min-h-svh bg-ink" style={brandVars(ev.brand)}>
      <Cursor />
      <div className="flex">
        {/* barra lateral */}
        <aside className="sticky top-0 hidden h-svh w-[232px] shrink-0 flex-col border-r border-line bg-ink-2/60 lg:flex">
          <Link to="/backstage" className="flex items-center gap-3 border-b border-line px-5 py-4"><RpcLogo small /><span className="mono text-[9.5px] leading-tight tracking-[.18em] text-muted uppercase">RPC OS<br />Backstage</span></Link>
          <nav className="flex-1 space-y-0.5 p-3">
            {mods.map((m) => {
              const M = MODULE_META[m]
              return (
                <NavLink key={m} to={M.to} end={m === 'inicio'} data-tour={`nav-${m}`} className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 text-sm transition ${isActive ? 'bg-[rgba(var(--acc-rgb),.12)] font-bold text-paper shadow-[inset_2px_0_0_var(--acc)]' : 'text-muted hover:bg-white/5 hover:text-paper'}`}>
                  <M.icon size={16} />{M.label}
                </NavLink>
              )
            })}
            <Link to="/backstage/pantalla" className="mt-3 flex items-center gap-3 border border-dashed border-line px-3 py-2.5 text-sm text-muted hover:text-paper"><Monitor size={16} /> Pantalla del venue</Link>
          </nav>
          <div className="border-t border-line p-4">
            <Link to="/" className="mono flex items-center gap-2 text-[10px] tracking-[.14em] text-muted uppercase hover:text-paper"><Globe size={12} /> Ver sitio público</Link>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* barra superior */}
          <header className="sticky top-0 z-40 flex flex-wrap items-center gap-2 border-b border-line bg-ink/85 px-3 py-2.5 backdrop-blur-xl sm:px-5">
            <Link to="/backstage" className="hidden sm:block lg:hidden"><RpcLogo small /></Link>
            <label className="relative flex min-w-0 flex-1 items-center sm:flex-none" data-tour="event-select">
              <span className="pointer-events-none absolute left-3 size-2.5 rounded-full" style={{ background: b.c }} />
              <select value={ev.id} onChange={(e) => setEvent(e.target.value)} aria-label="Evento" className="mono w-full min-w-0 appearance-none truncate border border-line bg-ink-2 py-2.5 pr-8 pl-7 text-[11px] tracking-[.08em] uppercase outline-none hover:border-acc">
                {EVENTS.map((e) => <option key={e.id} value={e.id}>{e.name} · {shortDate(new Date(e.date))}</option>)}
                {drafts.map((d) => <option key={d.id} disabled value={d.id}>{d.name} (borrador)</option>)}
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-2.5 text-muted" />
            </label>
            <label className="relative hidden items-center sm:flex" data-tour="role-select">
              <select value={role} onChange={(e) => { loginAdmin(e.target.value as Role) }} aria-label="Rol" className="mono appearance-none border border-line bg-ink-2 py-2.5 pr-8 pl-3 text-[11px] tracking-[.08em] uppercase outline-none hover:border-acc">
                {ADMINS.map((a) => <option key={a.role} value={a.role}>Rol: {a.title}</option>)}
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-2.5 text-muted" />
            </label>
            <button onClick={() => setK(true)} className="mono ml-auto hidden items-center gap-2 border border-line px-3 py-2.5 text-[11px] text-muted hover:border-acc md:flex"><Search size={14} /> Buscar <kbd className="ml-4 border border-line px-1.5 text-[9.5px]">⌘K</kbd></button>
            <button onClick={() => setK(true)} className="grid size-10 shrink-0 place-items-center border border-line md:hidden" aria-label="Buscar"><Search size={16} /></button>
            <Bellx />
            <div className="relative">
              <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 border border-line py-1 pr-2 pl-1 hover:border-acc" aria-expanded={menu} aria-label="Menú de usuario">
                <span className="grid size-8 place-items-center rounded-full text-[11px] font-black text-ink" style={{ background: me.color }}>{me.initials}</span>
                <span className="hidden text-left text-[11px] leading-tight xl:block"><b className="block">{me.name}</b><span className="text-muted">{me.title}</span></span>
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute right-0 z-50 mt-2 w-56 border border-line-2 bg-ink-2 p-1 shadow-2xl" onMouseLeave={() => setMenu(false)}>
                    <button onClick={() => { logoutAdmin(); setMenu(false) }} className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm hover:bg-white/5"><LogOut size={14} /> Cambiar de usuario</button>
                    <button onClick={() => { if (confirm('¿Volver la demo a los datos iniciales? Se borran compras, tareas y cambios.')) { resetDemo(); setMenu(false); toast('Demo reseteada a los datos iniciales', 'ok'); nav('/backstage') } }} className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-muted hover:bg-white/5 hover:text-bad"><RotateCcw size={14} /> Resetear demo</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </header>

          {/* tabs en el celu */}
          <nav className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line px-3 lg:hidden">
            {mods.map((m) => <NavLink key={m} to={MODULE_META[m].to} end={m === 'inicio'} className={({ isActive }) => `mono shrink-0 border-b-2 px-3 py-3 text-[10px] tracking-[.12em] uppercase ${isActive ? 'border-acc text-paper' : 'border-transparent text-muted'}`}>{MODULE_META[m].label.split(' ·')[0]}</NavLink>)}
          </nav>

          <main className="px-3 py-6 sm:px-6 lg:px-8">
            {allowed ? <Outlet /> : (
              <div className="mx-auto max-w-md border border-line p-8 text-center">
                <div className="text-xl font-black uppercase">Sin acceso para {me.title}</div>
                <p className="mt-2 text-sm text-muted">Este módulo no es de tu rol. Cambiá de rol arriba o pedile acceso a Dirección.</p>
                <Btn className="mt-5" to="/backstage">Ir a mi inicio</Btn>
              </div>
            )}
          </main>
        </div>
      </div>
      <CommandK open={k} onClose={() => setK(false)} />
    </div>
  )
}

/** Encabezado de módulo con el evento elegido */
export function ModuleHead({ title, sub, right }: { title: string; sub?: React.ReactNode; right?: React.ReactNode }) {
  const eventId = useDemo((s) => s.eventId)
  const ev = EVENTS.find((e) => e.id === eventId) ?? EVENTS[0]
  return (
    <BrandScope brand={ev.brand} className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="mono flex items-center gap-2 text-[10.5px] tracking-[.16em] text-acc uppercase"><span className="size-2 rounded-full bg-acc" />{ev.name} · {shortDate(new Date(ev.date))}</div>
        <h1 className="mt-1 text-[clamp(26px,3.4vw,40px)] leading-none font-black tracking-tight uppercase">{title}</h1>
        {sub && <div className="mt-1.5 text-sm text-muted">{sub}</div>}
      </div>
      {right}
    </BrandScope>
  )
}

export function Panel({ title, children, right, className = '', tour }: { title?: React.ReactNode; children: React.ReactNode; right?: React.ReactNode; className?: string; tour?: string }) {
  return (
    <section className={`border border-line bg-surface/50 ${className}`} data-tour={tour}>
      {title && <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3"><h2 className="eyebrow text-paper!">{title}</h2>{right}</div>}
      <div className="p-4">{children}</div>
    </section>
  )
}
