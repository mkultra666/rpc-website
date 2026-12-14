import { useEffect, type CSSProperties, type ReactNode } from 'react'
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
    <span className={`relative inline-block font-semibold leading-[.82] tracking-[-.04em] ${fs} ${className}`}>
      <span className="block">{brand.name}</span>
      <span className="block text-acc">{brand.name2}</span>
    </span>
  )
}

// ---------- texturas ----------

/** V6 minimalista: las texturas de cada fiesta ya no se dibujan. Se deja el componente para no tocar cada pantalla. */
export function BrandTexture(_: { texture: Texture; className?: string }) {
  return null
}
