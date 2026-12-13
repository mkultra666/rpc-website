import { brandBySlug, type BrandSlug } from '../data/brands'
import { ARTISTS, type RpcEvent } from '../data/events'
import { asset } from '../lib/assets'
import { dayMonth, shortDate } from '../lib/format'
import { BrandMark, BrandScope, BrandTexture } from './brand'

/**
 * FLYER GENERADO — plantilla de ezpost por marca.
 * Respeta el manual: fondo #02040A, logos en blanco, acento de la fiesta,
 * titulares en Gotham/Montserrat 900 y datos en monoespaciada.
 * Escala con el ancho (unidades cqw), así sirve igual en una miniatura y en grande.
 */

export type FlyerFormat = 'feed' | 'story' | 'square'

const RATIO: Record<FlyerFormat, string> = { feed: 'aspect-[4/5]', story: 'aspect-[9/16]', square: 'aspect-square' }

export function Flyer({ event, format = 'feed', className = '', badge }: { event: Pick<RpcEvent, 'brand' | 'name' | 'sub' | 'date' | 'venue' | 'lineup' | 'photo' | 'hours'>; format?: FlyerFormat; className?: string; badge?: string }) {
  const b = brandBySlug(event.brand)
  const d = new Date(event.date)
  const names = event.lineup.map((id) => ARTISTS[id]?.name ?? id)
  const story = format === 'story'
  const layout = LAYOUT[event.brand as BrandSlug] ?? LAYOUT.rpc

  return (
    <BrandScope brand={event.brand} className={`@container relative isolate overflow-hidden bg-ink text-paper ${RATIO[format]} ${className}`}>
      {event.photo && (
        <img src={asset(event.photo)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-luminosity" style={{ filter: b.slug === 'jb' ? 'grayscale(1) contrast(1.2)' : 'grayscale(.6) contrast(1.1)' }} />
      )}
      <div className="absolute inset-0" style={{ background: layout.wash }} />
      <BrandTexture texture={b.texture} />

      <div className={`relative flex h-full flex-col justify-between p-[6cqw] ${layout.align}`}>
        <div className={`flex w-full items-start justify-between gap-[3cqw] ${layout.align === 'items-center text-center' ? 'flex-col items-center' : ''}`}>
          <span className="mono text-[2.6cqw] tracking-[.3em] uppercase opacity-80">RPC presenta</span>
          {badge && <span className="mono bg-acc px-[2cqw] py-[.8cqw] text-[2.4cqw] font-semibold tracking-[.16em] text-ink uppercase">{badge}</span>}
        </div>

        <div className={`flex flex-col gap-[2.4cqw] ${layout.align}`}>
          {b.logo && <BrandMark brand={b} size="sm" className="h-[9cqw]! text-[5cqw]!" />}
          <div className={`font-black uppercase leading-[.82] tracking-[-.05em] ${event.brand === 'trance' ? 'glitch' : ''}`} style={{ fontSize: story ? '15cqw' : layout.title }}>
            {event.brand === 'jb' ? <>8<span className="text-acc2">H</span></> : event.name}
          </div>
          <div className="mono text-[3.2cqw] font-semibold tracking-[.2em] text-acc uppercase">{event.brand === 'jb' ? 'Javier Bússola · Open to Close' : event.sub}</div>
          <div className={`mt-[2cqw] flex flex-col gap-[.6cqw] ${story ? 'mt-[6cqw]' : ''}`}>
            {names.slice(0, 4).map((n, i) => (
              <span key={i} className="text-[4.4cqw] font-extrabold uppercase leading-none tracking-[-.02em]" style={{ opacity: n === 'Por anunciar' ? 0.45 : 1 }}>{n}</span>
            ))}
          </div>
        </div>

        <div className={`flex w-full items-end justify-between gap-[3cqw] border-t border-white/25 pt-[3cqw] ${layout.align === 'items-center text-center' ? 'flex-col items-center' : ''}`}>
          <div>
            <div className="text-[6.4cqw] font-black uppercase leading-none tracking-[-.03em]">{format === 'square' ? dayMonth(d) : shortDate(d)}</div>
            <div className="mono mt-[1cqw] text-[2.6cqw] tracking-[.16em] uppercase opacity-75">{event.venue} · {event.hours}</div>
          </div>
          <span className="mono text-[2.4cqw] tracking-[.24em] uppercase opacity-60">Est. 1996</span>
        </div>
      </div>
    </BrandScope>
  )
}

const LAYOUT: Record<BrandSlug, { align: string; wash: string; title: string }> = {
  temple: { align: 'items-center text-center', title: '10.5cqw', wash: 'radial-gradient(circle at 50% 40%, rgba(180,108,255,.25), transparent 60%), linear-gradient(180deg, rgba(2,4,10,.2), rgba(2,4,10,.85))' },
  magic: { align: 'items-center text-center', title: '19cqw', wash: 'radial-gradient(circle at 50% 30%, rgba(255,182,39,.28), transparent 55%), linear-gradient(180deg, rgba(2,4,10,.25), rgba(2,4,10,.9))' },
  gooc: { align: 'items-start text-left', title: '11cqw', wash: 'linear-gradient(180deg, rgba(2,4,10,.65), rgba(2,4,10,.4) 50%, rgba(2,4,10,.92))' },
  jb: { align: 'items-start text-left', title: '42cqw', wash: 'linear-gradient(180deg, rgba(2,4,10,.55), rgba(2,4,10,.92))' },
  trance: { align: 'items-start text-left', title: '13cqw', wash: 'linear-gradient(160deg, rgba(255,59,31,.25), rgba(2,4,10,.85) 60%)' },
  rpc: { align: 'items-start text-left', title: '13cqw', wash: 'linear-gradient(180deg, rgba(2,4,10,.4), rgba(2,4,10,.92))' },
}

/** Arte del evento: el flyer real si existe (sin recortar, 4:5), o el generado por ezpost. */
export function EventArt({ event, className = '' }: { event: RpcEvent; className?: string }) {
  if (event.art) {
    return (
      <div className={`relative aspect-[4/5] overflow-hidden bg-ink ${className}`}>
        <img src={asset(event.art)} alt={`Flyer de ${event.name}`} className="absolute inset-0 h-full w-full object-contain" loading="lazy" />
      </div>
    )
  }
  return <Flyer event={event} className={className} />
}
