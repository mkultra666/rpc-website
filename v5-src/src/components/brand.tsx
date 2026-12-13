import { useEffect, useMemo, type CSSProperties, type ReactNode } from 'react'
import { brandBySlug, hexRgb, type Brand, type BrandSlug, type Texture } from '../data/brands'
import { asset } from '../lib/assets'

/** Variables CSS de color para un bloque con el color de una fiesta. */
export function brandVars(slug: BrandSlug | string): CSSProperties {
  const b = brandBySlug(slug)
  return { '--acc': b.c, '--acc2': b.c2, '--acc-rgb': hexRgb(b.c) } as CSSProperties
}

export function BrandScope({ brand, children, className = '', style }: { brand: BrandSlug | string; children: ReactNode; className?: string; style?: CSSProperties }) {
  return <div className={className} style={{ ...brandVars(brand), ...style }}>{children}</div>
}

/** Re-tematiza toda la página (nav, cursor, foco, selección) con el color de la fiesta. */
export function useBrandTheme(slug?: BrandSlug | string) {
  useEffect(() => {
    const root = document.documentElement
    const b = brandBySlug(slug ?? 'rpc')
    root.style.setProperty('--acc', b.c)
    root.style.setProperty('--acc2', b.c2)
    root.style.setProperty('--acc-rgb', hexRgb(b.c))
    return () => {
      const d = brandBySlug('rpc')
      root.style.setProperty('--acc', d.c)
      root.style.setProperty('--acc2', d.c2)
      root.style.setProperty('--acc-rgb', hexRgb(d.c))
    }
  }, [slug])
}

/** Logo de la marca en blanco; Trance Resistance no tiene logo y se arma tipográfico. */
export function BrandMark({ brand, className = '', size = 'md' }: { brand: Brand; className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const h = size === 'sm' ? 'h-7' : size === 'lg' ? 'h-20 md:h-28' : 'h-12'
  if (brand.logo) {
    return <img src={asset(brand.logo)} alt={brand.name + (brand.name2 ? ' ' + brand.name2 : '')} className={`${h} w-auto max-w-full object-contain ${['jb', 'rpc', 'magic'].includes(brand.slug) ? '' : 'brightness-0 invert'} ${className}`} />
  }
  const fs = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-4xl md:text-6xl' : 'text-2xl'
  return (
    <span className={`relative inline-block font-black uppercase leading-[.82] tracking-[-.04em] ${fs} ${className}`}>
      <span className="glitch block">{brand.name}</span>
      <span className="block text-acc">{brand.name2}</span>
    </span>
  )
}

// ---------- texturas ----------

function Mandala() {
  const rings = [0, 1, 2, 3, 4, 5]
  return (
    <svg viewBox="-100 -100 200 200" className="absolute top-1/2 left-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2 opacity-[.22]" aria-hidden>
      <g className="tex-spin">
        {rings.map((r) => (
          <g key={r} transform={`rotate(${r * 7.5})`}>
            {Array.from({ length: 12 }).map((_, i) => (
              <ellipse key={i} cx="0" cy={-18 - r * 12} rx={4 + r * 2} ry={12 + r * 5} fill="none" stroke={r % 2 ? 'var(--acc2)' : 'var(--acc)'} strokeWidth=".35" transform={`rotate(${i * 30})`} />
            ))}
          </g>
        ))}
      </g>
      <g className="tex-spin-rev">
        {Array.from({ length: 24 }).map((_, i) => (
          <line key={i} x1="0" y1="-20" x2="0" y2="-96" stroke="var(--acc)" strokeWidth=".2" transform={`rotate(${i * 15})`} />
        ))}
        <circle r="96" fill="none" stroke="var(--acc2)" strokeWidth=".3" strokeDasharray="1 3" />
        <circle r="60" fill="none" stroke="var(--acc)" strokeWidth=".25" strokeDasharray="2 2" />
      </g>
    </svg>
  )
}

function Sparkle({ count = 38 }: { count?: number }) {
  const dots = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: (i * 37.7) % 100, y: (i * 61.3) % 100, s: 1 + ((i * 13) % 4), d: (i % 7) * 0.6, dur: 2.4 + (i % 5) * 0.7,
  })), [count])
  return (
    <div className="absolute inset-0" aria-hidden>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 70% 20%, rgba(var(--acc-rgb),.25), transparent 55%), radial-gradient(ellipse at 20% 90%, rgba(var(--acc-rgb),.12), transparent 50%)' }} />
      {dots.map((d, i) => (
        <span key={i} className="absolute rounded-full" style={{
          left: `${d.x}%`, top: `${d.y}%`, width: d.s * 2, height: d.s * 2,
          background: i % 3 ? 'var(--acc)' : 'var(--acc2)', boxShadow: '0 0 10px var(--acc)',
          animation: `twinkle ${d.dur}s ease-in-out ${d.d}s infinite`,
        }} />
      ))}
    </div>
  )
}

function Night() {
  const stars = useMemo(() => Array.from({ length: 60 }, (_, i) => ({ x: (i * 47.3) % 100, y: (i * 23.9) % 62, s: i % 9 === 0 ? 2 : 1, d: (i % 11) * 0.4 })), [])
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #02040A 0%, rgba(var(--acc-rgb),.06) 60%, rgba(var(--acc-rgb),.18) 100%)' }} />
      {stars.map((s, i) => (
        <span key={i} className="absolute rounded-full bg-white" style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animation: `twinkle ${3 + (i % 4)}s ease-in-out ${s.d}s infinite` }} />
      ))}
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute bottom-0 h-[38%] w-full">
        <path d="M0 70 Q 50 40 100 60 T 200 50 T 300 62 T 400 45 V100 H0Z" fill="rgba(var(--acc-rgb),.10)" />
        <path d="M0 82 Q 60 60 130 76 T 260 70 T 400 74 V100 H0Z" fill="rgba(var(--acc-rgb),.16)" />
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={`M0 ${60 + i * 4} Q 100 ${45 + i * 4} 200 ${58 + i * 4} T 400 ${52 + i * 4}`} fill="none" stroke="var(--acc)" strokeOpacity=".12" strokeWidth=".4" />
        ))}
      </svg>
    </div>
  )
}

function Minimal() {
  return (
    <div className="absolute inset-0" aria-hidden>
      <div className="absolute top-0 bottom-0 left-[12%] w-px bg-white/10" />
      <div className="absolute top-0 bottom-0 right-[12%] w-px bg-white/10" />
      <div className="absolute top-[18%] right-0 left-0 h-px" style={{ background: 'var(--acc2)', opacity: 0.6 }} />
      <div className="absolute right-[12%] bottom-[12%] mono text-[10px] tracking-[.3em] text-white/30">00:00 → 08:00</div>
    </div>
  )
}

function Glitch() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(115deg, rgba(var(--acc-rgb),.16), transparent 40%), radial-gradient(circle at 80% 80%, rgba(183,65,14,.25), transparent 50%)' }} />
      <div className="scanlines absolute inset-0" />
      <div className="photocopy absolute inset-0 opacity-50" />
      <div className="glitch absolute top-[30%] right-0 left-0 h-6" style={{ background: 'rgba(var(--acc-rgb),.25)' }} />
      <div className="glitch absolute top-[64%] right-[20%] left-[10%] h-2" style={{ background: 'rgba(255,255,255,.2)', animationDelay: '1.3s' }} />
    </div>
  )
}

function Chrome() {
  return (
    <div className="absolute inset-0" aria-hidden style={{
      backgroundImage: 'linear-gradient(rgba(var(--acc-rgb),.07) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--acc-rgb),.07) 1px, transparent 1px), radial-gradient(circle at 75% 15%, rgba(var(--acc-rgb),.25), transparent 60%)',
      backgroundSize: '44px 44px, 44px 44px, auto',
    }} />
  )
}

export function BrandTexture({ texture, className = '' }: { texture: Texture; className?: string }) {
  const T = { mandala: Mandala, sparkle: Sparkle, night: Night, minimal: Minimal, glitch: Glitch, chrome: Chrome }[texture]
  return <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}><T /></div>
}
