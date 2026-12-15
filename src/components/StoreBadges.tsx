import { toast } from '../store/toast'

/**
 * BOTONES DE LAS TIENDAS — PRÓXIMAMENTE.
 * La web sale primero; la app de RPC se lanza después. Las insignias dicen "Próximamente en".
 * Son insignias dibujadas a mano para la muestra del proyecto, no las
 * oficiales. La app de RPC todavía no está publicada.
 * TODO PRODUCCIÓN: reemplazar por las insignias oficiales de Apple y Google
 * (respetando sus guías de marca) y poner los links reales de cada tienda.
 */

function AppleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-7 shrink-0" fill="currentColor" aria-hidden>
      <path d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.32.8-.69 0-1.74-.78-2.86-.76-1.47.02-2.83.86-3.59 2.17-1.53 2.66-.39 6.6 1.1 8.76.73 1.06 1.6 2.24 2.73 2.2 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.41 1.2-2.47-.03-.01-2.29-.88-2.31-3.51zM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.31-.56.65-1.05 1.68-.92 2.67.97.08 1.96-.49 2.56-1.22z" />
    </svg>
  )
}

function PlayMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden>
      <path d="M3.6 2.2 13.4 12 3.6 21.8c-.3-.2-.5-.6-.5-1.1V3.3c0-.5.2-.9.5-1.1z" fill="#00D7FE" />
      <path d="M16.7 8.7 13.4 12 3.6 2.2c.4-.2.9-.2 1.4.1l11.7 6.4z" fill="#00F076" />
      <path d="M16.7 15.3 5 21.7c-.5.3-1 .3-1.4.1l9.8-9.8 3.3 3.3z" fill="#FF3A44" />
      <path d="M20.6 10.9c.8.4.8 1.7 0 2.2l-3.9 2.2-3.3-3.3 3.3-3.3 3.9 2.2z" fill="#FFD400" />
    </svg>
  )
}

const soon = (store: string) => {
  toast(`La app de RPC llega pronto a ${store}. Te vas a enterar en el Instagram @ravepartiescorp.`, 'info')
  document.getElementById('avisame')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

export function StoreBadges({ className = '', size = 'md' }: { className?: string; size?: 'sm' | 'md' }) {
  const pad = size === 'sm' ? 'h-11 px-3 gap-2' : 'h-14 px-4 gap-3'
  const big = size === 'sm' ? 'text-[15px]' : 'text-[19px]'
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <button onClick={() => soon('la App Store')} className={`flex items-center rounded-[10px] border border-white/35 bg-black text-white transition hover:border-white ${pad}`} aria-label="La app de RPC, próximamente en la App Store">
        <AppleMark />
        <span className="text-left leading-none"><span className="block text-[10px]">Próximamente en</span><span className={`block font-semibold tracking-tight ${big}`}>App Store</span></span>
      </button>
      <button onClick={() => soon('Google Play')} className={`flex items-center rounded-[10px] border border-white/35 bg-black text-white transition hover:border-white ${pad}`} aria-label="La app de RPC, próximamente en Google Play">
        <PlayMark />
        <span className="text-left leading-none"><span className="block text-[10px]">Próximamente en</span><span className={`block font-semibold tracking-tight ${big}`}>Google Play</span></span>
      </button>
    </div>
  )
}
