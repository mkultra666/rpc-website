import { motion, AnimatePresence, type HTMLMotionProps } from 'framer-motion'
import { Link } from 'react-router'
import { useEffect, type ReactNode, type ButtonHTMLAttributes } from 'react'
import { X } from 'lucide-react'
import { asset } from '../lib/assets'

// ---------- botón ----------

type Variant = 'primary' | 'ghost' | 'subtle' | 'danger'
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-acc text-ink clip-cut shadow-[0_0_28px_rgba(var(--acc-rgb),.38)] hover:brightness-110',
  ghost: 'border border-line-2 text-paper hover:border-acc hover:text-acc glow-hover',
  subtle: 'bg-white/5 text-paper hover:bg-white/10',
  danger: 'border border-bad/60 text-bad hover:bg-bad/10',
}
const SIZES = { sm: 'px-3.5 py-2 text-[10px]', md: 'px-5 py-3 text-[11px]', lg: 'px-7 py-4 text-xs' }

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: keyof typeof SIZES
  to?: string
  href?: string
  icon?: ReactNode
}

export function Btn({ variant = 'primary', size = 'md', to, href, icon, className = '', children, ...rest }: BtnProps) {
  const cls = `inline-flex items-center justify-center gap-2 mono font-semibold uppercase tracking-[.14em] transition disabled:opacity-40 ${VARIANTS[variant]} ${SIZES[size]} ${className}`
  const inner = <>{icon}{children}</>
  const tour = (rest as Record<string, unknown>)['data-tour'] as string | undefined
  if (to) return <Link to={to} className={cls} data-tour={tour}>{inner}</Link>
  if (href) return <a href={href} target="_blank" rel="noopener noreferrer" className={cls} data-tour={tour}>{inner}</a>
  return <button className={cls} {...rest}>{inner}</button>
}

// ---------- badge ----------

export function Badge({ children, tone = 'acc', className = '' }: { children: ReactNode; tone?: 'acc' | 'ok' | 'warn' | 'bad' | 'muted' | 'demo'; className?: string }) {
  const tones = {
    acc: 'text-acc border-[rgba(var(--acc-rgb),.5)] bg-[rgba(var(--acc-rgb),.08)]',
    ok: 'text-ok border-ok/40 bg-ok/10',
    warn: 'text-warn border-warn/40 bg-warn/10',
    bad: 'text-bad border-bad/40 bg-bad/10',
    muted: 'text-muted border-line-2',
    demo: 'text-ink bg-lime border-lime',
  }
  return <span className={`inline-flex items-center gap-1.5 border px-2 py-[3px] mono text-[9.5px] font-semibold uppercase tracking-[.14em] ${tones[tone]} ${className}`}>{children}</span>
}

export const DemoBadge = ({ className = '' }: { className?: string }) => <Badge tone="demo" className={className}>Demo · datos de ejemplo</Badge>

// ---------- encabezado de sección ----------

export function SectionHead({ n, title, eyebrow, right }: { n?: string; title: ReactNode; eyebrow?: ReactNode; right?: ReactNode }) {
  return (
    <div className="relative mb-8 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4 md:mb-10">
      {n && <span aria-hidden className="stroke-text pointer-events-none absolute -top-[.3em] right-0 -z-10 select-none text-[clamp(84px,14vw,200px)] font-black leading-none tracking-[-.08em]">{n}</span>}
      <h2 className="display max-w-[16ch] text-[clamp(36px,6.2vw,80px)]">{title}</h2>
      <div className="flex items-center gap-3 pb-1">
        {eyebrow && <span className="eyebrow text-acc2!">{eyebrow}</span>}
        {right}
      </div>
    </div>
  )
}

// ---------- aparición al hacer scroll ----------

export function Reveal({ children, delay = 0, className = '', ...rest }: { children: ReactNode; delay?: number; className?: string } & HTMLMotionProps<'div'>) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

// ---------- modal ----------

export function Modal({ open, onClose, children, title, wide = false }: { open: boolean; onClose: () => void; children: ReactNode; title?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[200] flex items-end justify-center bg-ink/80 backdrop-blur-md sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="dialog" aria-modal="true"
            className={`thin-scroll relative max-h-[92svh] w-full overflow-y-auto border border-line-2 bg-ink-2 p-5 sm:p-7 ${wide ? 'sm:max-w-4xl' : 'sm:max-w-lg'}`}
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div className="text-lg font-black uppercase tracking-tight">{title}</div>
              <button onClick={onClose} aria-label="Cerrar" className="text-muted hover:text-paper"><X size={20} /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ---------- KPI ----------

export function Stat({ label, value, sub, accent = false }: { label: string; value: ReactNode; sub?: ReactNode; accent?: boolean }) {
  return (
    <div className="border border-line bg-surface/60 p-4">
      <div className="eyebrow mb-2">{label}</div>
      <div className={`text-[clamp(24px,3vw,36px)] font-black leading-none tracking-tight ${accent ? 'text-acc' : ''}`}>{value}</div>
      {sub && <div className="mono mt-2 text-[11px] text-muted">{sub}</div>}
    </div>
  )
}

// ---------- logo oficial (a su tamaño nativo: 220×118) ----------

export function RpcLogo({ className = '', small = false }: { className?: string; small?: boolean }) {
  return <img src={asset('RPC LOGO BLANCO.png')} width={small ? 74 : 220} height={small ? 40 : 118} alt="Rave Parties Corp · since 1996" className={`block object-contain ${className}`} />
}

// ---------- barra de progreso ----------

export function Bar({ value, className = '', color }: { value: number; className?: string; color?: string }) {
  return (
    <div className={`h-1.5 w-full overflow-hidden bg-white/8 ${className}`}>
      <motion.div className="h-full" style={{ background: color ?? 'var(--acc)' }} initial={{ width: 0 }} animate={{ width: `${Math.min(100, value * 100)}%` }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} />
    </div>
  )
}

// ---------- tabs ----------

export function Tabs<T extends string>({ value, onChange, items, className = '' }: { value: T; onChange: (v: T) => void; items: { id: T; label: ReactNode }[]; className?: string }) {
  return (
    <div role="tablist" className={`no-scrollbar flex gap-1 overflow-x-auto border-b border-line ${className}`}>
      {items.map((it) => (
        <button key={it.id} role="tab" aria-selected={value === it.id} onClick={() => onChange(it.id)}
          className={`mono shrink-0 border-b-2 px-3 py-2.5 text-[10.5px] uppercase tracking-[.14em] transition ${value === it.id ? 'border-acc text-paper' : 'border-transparent text-muted hover:text-paper'}`}>
          {it.label}
        </button>
      ))}
    </div>
  )
}

// ---------- switch ----------

export function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-6 w-11 shrink-0 rounded-full border transition ${on ? 'border-acc bg-[rgba(var(--acc-rgb),.25)]' : 'border-line-2 bg-white/5'}`}>
      <motion.span layout className={`absolute top-0.5 size-4.5 rounded-full ${on ? 'right-0.5 bg-acc' : 'left-0.5 bg-muted'}`} />
    </button>
  )
}
