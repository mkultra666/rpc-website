/**
 * INSTAGRAM DE RPC — @ravepartiescorp es la red de comunicación de RPC y por donde se venden las entradas.
 * REGLA: tiene que estar siempre presente (menú, portada, tickets, cada landing y el pie).
 */
export const IG_HANDLE = '@ravepartiescorp'
export const IG_URL = 'https://www.instagram.com/ravepartiescorp/'

export function IgIcon({ size = 18, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  )
}

const ig = { href: IG_URL, target: '_blank', rel: 'noopener noreferrer' } as const

/** Botoncito del menú de arriba. */
export function IgNavButton({ className = '' }: { className?: string }) {
  return (
    <a {...ig} aria-label={`Instagram de RPC, ${IG_HANDLE}`} title={IG_HANDLE}
      className={`grid size-9 shrink-0 place-items-center border border-line-2 text-paper transition hover:border-[#E1306C] hover:text-[#ff5c93] ${className}`}>
      <IgIcon size={17} />
    </a>
  )
}

/** Link con el @ (pie, landings, menú del celu). */
export function IgHandle({ className = '', size = 18 }: { className?: string; size?: number }) {
  return (
    <a {...ig} className={`inline-flex items-center gap-2 font-bold hover:text-[#ff5c93] ${className}`}>
      <IgIcon size={size} /> {IG_HANDLE}
    </a>
  )
}

/** Franja "todo se anuncia en Instagram". */
export function IgBanner({ className = '', text = 'Todas las fechas, preventas y entradas se anuncian primero en nuestro Instagram.' }: { className?: string; text?: string }) {
  return (
    <a {...ig} className={`group flex flex-wrap items-center justify-between gap-4 border border-line-2 bg-[linear-gradient(110deg,rgba(131,58,180,.16),rgba(225,48,108,.14)_45%,rgba(252,175,69,.12))] px-5 py-4 transition hover:border-[#E1306C] ${className}`}>
      <span className="flex items-center gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-[linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)] text-white"><IgIcon size={22} /></span>
        <span>
          <span className="block text-lg leading-tight font-black">{IG_HANDLE}</span>
          <span className="block text-sm text-muted">{text}</span>
        </span>
      </span>
      <span className="label clip-cut bg-paper px-4 py-2.5 text-[10.5px]! font-bold text-ink transition group-hover:bg-[#ff5c93]">Seguinos en Instagram</span>
    </a>
  )
}
