import { now as clock } from '../lib/clock'

/**
 * FECHAS REALES — cada una tiene su slide en el hero de la portada, su landing (/evento/<id>),
 * su lugar en la agenda con precios desplegables, en "Lo que viene", en la barra verde y en la app del equipo.
 *
 * Para sumar una fecha nueva: ver docs/NUEVA-FECHA.md. Resumen:
 *   1. Material en assets/events/<id>/ (flyer original sin tocar, fondo, logos sueltos).
 *   2. Un objeto RealEvent acá abajo y sumarlo a REAL_EVENTS.
 *   3. Su presupuesto de ejemplo en data/finance.ts (app del equipo).
 * El resto (hero, landing, agenda, barra verde, Ventas) sale solo de estos datos.
 */

export type TicketKind = 'entrada' | 'traslado' | 'promo' | 'extra'
export interface TicketOption { id: string; name: string; price: number; kind: TicketKind; desc?: string; tier?: 'general' | 'allaccess' | 'boiler' }

/** Imagen de una fecha. `src` sin carpeta = dentro de assets/events/<folder>; con carpeta (p. ej. logos/…) = desde assets/. */
export interface Img { src: string; w: number; h: number; alt: string }

export interface RealEvent {
  id: string
  /** carpeta dentro de assets/events */
  folder: string
  /** archivo del flyer original dentro de la carpeta (por defecto flyer.webp) */
  flyer?: string
  brand: 'temple' | 'magic' | 'gooc' | 'jb' | 'trance' | 'rpc'
  name: string
  sub: string
  /** apertura, ISO con -03:00 (ordena la agenda) */
  startsAt: string
  /** cierre, ISO con -03:00 (si falta, se toma apertura + 12 h) */
  endsAt?: string
  /** nombre corto para el menú */
  menuLabel: string
  hours: string
  /** día corto para listas cuando no alcanza con el número del día (p. ej. '20 & 21') */
  dayLabel?: string
  venue: string
  address: string
  mapsQuery: string
  lineup: string[]
  lede: string
  capacity: number
  /** apertura de la venta (curva de ventas de la app del equipo) */
  onSale: string
  /** edición anterior (data/pastEvents.ts) para comparar ventas en la app del equipo */
  prevEdition?: string
  ticketsUrl: string
  ticketsVendor: string
  pricesChecked: string
  tickets: TicketOption[]
  /** colores de la fecha (salen de su flyer) */
  theme: { accent: string; soft: string; bg: string; panel: string; panel2: string; card: string; deep: string; hero: string; shade: string }
  hero: {
    /** fondo a sangre */
    bg: string
    bgPosition?: string
    bgPositionMobile?: string
    /** la columna de texto va a la izquierda (como Get Out) o a la derecha (cuando el fondo tiene al artista a la izquierda) */
    align: 'left' | 'right'
    /** logos centrados en la columna (como en el flyer) */
    center?: boolean
    /** logo chico arriba del principal (p. ej. Happy New Year) */
    preMark?: Img
    brandMark?: Img
    /** segundo logo al lado del de la fiesta (p. ej. RPC 30) */
    brandMark2?: Img
    edition?: [string, string]
    mark: Img
    markSub?: { text?: string; img?: Img }
    tag: string
    artistLogo?: Img & { flag?: [string, string] }
    extraMarks?: Img[]
    portrait?: Img
    more?: string
    dateCaption: string
    dateBig: [string, string]
    venueLine: string
  }
  landing: {
    title: string
    navLabel: string
    intro: { eyebrow: string; h: [string, string]; body: string[]; marks?: Img[] }
    facts: { label: string; value: string; icon: 'date' | 'time' | 'place' }[]
    artists: { eyebrow: string; h: [string, string]; note?: string; cards: ({ kind: 'cutout'; bg: string; photo: Img; logo: Img; eyebrow: string; flag?: [string, string] } | { kind: 'photo'; img: string; alt: string; title: [string, string]; eyebrow: string; logo?: Img; marks?: Img[]; /** video de fondo (ruta desde assets/), muteado y en loop */ video?: string; /** set del artista en YouTube */ ytSet?: { id: string; label: string } })[]; footnote?: string }
    /** videos de YouTube (ids de data/youtube.ts): reproductor destacado + miniaturas */
    yt?: { eyebrow: string; h: [string, string]; text?: string; ids: string[] }
    /** videos (rutas desde assets/) */
    videos?: { eyebrow: string; h: [string, string]; text?: string; items: { src: string; poster: string; kicker: string; title: string; meta: string; portrait?: boolean }[] }
    place: { eyebrow: string; h: [string, string]; logo?: Img; img: string; imgAlt: string; imgPosition?: string; note: [string, string]; credit?: string }
    tickets: { eyebrow: string; h: [string, string]; sub: string }
    faq: [string, string][]
  }
}

/** RRPP oficiales de RPC (los mismos para todas las fechas, salvo que se diga otra cosa). Comprando con ellos no hay service charge. */
export const RRPP = [
  { name: 'Dey', phone: '11 2673-5220' },
  { name: 'Flor', phone: '11 3799-3567' },
  { name: 'Caro', phone: '11 2263-1269' },
  { name: 'Mica Godoy', phone: '11 6647-4073' },
  { name: 'Max', phone: '11 4448-9969' },
  { name: 'Agustina', phone: '11 7015-8239' },
  { name: 'Sabrina', phone: '11 2508-2508' },
  { name: 'Daiu', phone: '11 3611-8660' },
]
export const rrppWhatsApp = (r: { name: string; phone: string }, e?: RealEvent) =>
  `https://wa.me/549${r.phone.replace(/\D/g, '')}?text=${encodeURIComponent(e
    ? `¡Hola ${r.name.split(' ')[0]}! Vengo del website de RPC y quiero entradas para ${e.name} (${e.hero.dateBig.join(' ')}, ${e.venue}).`
    : `¡Hola ${r.name.split(' ')[0]}! Vengo del website de RPC y quiero entradas para un evento de RPC.`)}`

export const eventFile = (e: RealEvent, name: string) => `events/${e.folder}/${name}`

// ---------------------------------------------------------------------------

export const GET_OUT_2027: RealEvent = {
  id: 'get-out-of-the-city-2027', folder: 'get-out-2027', brand: 'gooc',
  name: 'Get Out of the City', sub: 'International Edition · Open Air',
  startsAt: '2027-02-20T14:00:00-03:00', endsAt: '2027-02-21T08:00:00-03:00', menuLabel: 'Get Out', hours: '14:00 — 08:00', dayLabel: '20 & 21',
  venue: 'Estancia Shibumi', address: 'Ruta 6 km 74 · San Vicente · Buenos Aires', mapsQuery: '-35.0780044,-58.5667244',
  lineup: ['blazy', 'javier-bussola'],
  lede: 'Una jornada a puro psytrance y naturaleza, con el atardecer de San Vicente. Blazy, primer artista internacional confirmado.',
  capacity: 2500, prevEdition: 'past-gooc-25', onSale: '2026-11-20T12:00:00-03:00',
  ticketsUrl: 'https://centralticket.net/event/getoutofthecityfestival', ticketsVendor: 'CentralTicket', pricesChecked: '15/12/2026',
  tickets: [
    { id: 'pre-gral', name: 'Preventa · Entrada general', price: 60000, kind: 'entrada' },
    { id: 'pre-tr-13', name: 'Preventa · General + traslado 13 h', price: 90000, kind: 'traslado', desc: 'Ida y vuelta · sale 13:00' },
    { id: 'pre-tr-16', name: 'Preventa · General + traslado 16 h', price: 90000, kind: 'traslado', desc: 'Ida y vuelta · sale 16:00' },
    { id: 'pre-tr-20', name: 'Preventa · General + traslado 20 h', price: 90000, kind: 'traslado', desc: 'Ida y vuelta · sale 20:00' },
    { id: 'pre-tr-lp', name: 'Preventa · General + traslado La Plata', price: 90000, kind: 'traslado', desc: 'Ida y vuelta desde La Plata' },
    { id: 'parking', name: 'Estacionamiento', price: 20000, kind: 'extra', desc: 'Por auto' },
  ],
  theme: { accent: '#ffbf00', soft: '#ffda7a', bg: '#050c14', panel: '#0a1420', panel2: '#0d1722', card: '#101d2a', deep: '#030a12', hero: '#07101d', shade: '#030f1d' },
  hero: {
    bg: 'landscape.webp', bgPosition: 'center 66%', bgPositionMobile: '45% center', align: 'left',
    edition: ['20 & 21 febrero', '2027'],
    mark: { src: 'get-out-logo.png', w: 491, h: 137, alt: 'Get Out! of the City' },
    markSub: { text: 'International Edition' },
    tag: '¡Primer artista confirmado para la primer Get Out del 2027!',
    artistLogo: { src: 'blazy-logo.png', w: 975, h: 194, alt: 'Blazy', flag: ['🇧🇷', 'Brasil'] },
    portrait: { src: 'blazy-cutout.webp', w: 1024, h: 1536, alt: 'Blazy, primer artista confirmado de Get Out of the City 2027' },
    more: 'Más artistas por anunciar',
    dateCaption: 'Guardá la fecha', dateBig: ['20 & 21 FEB', '2027'], venueLine: 'Ruta 6 km 74 · San Vicente',
  },
  landing: {
    title: 'Get Out of the City 2027 · Blazy',
    navLabel: 'Get Out / 2027',
    intro: {
      eyebrow: '01 / Una nueva salida', h: ['Nos volvemos a ver', 'fuera de la ciudad.'],
      body: [
        'Nos volvemos a encontrar al aire libre. Psytrance, naturaleza y el atardecer de San Vicente: Get Out of the City abre su temporada 2027 en Estancia Shibumi.',
        'Una International Edition para vivir el día, atravesar la noche y encontrarnos en la pista.',
      ],
    },
    facts: [
      { icon: 'date', label: 'La fecha', value: '20 & 21 FEB 2027' },
      { icon: 'time', label: 'Del sábado al domingo', value: '14:00 → 08:00' },
      { icon: 'place', label: 'San Vicente · Buenos Aires', value: 'Estancia Shibumi' },
    ],
    artists: {
      eyebrow: '02 / El mejor psytrance del mundo', h: ['Primeros', 'nombres.'], note: 'Más artistas por anunciar',
      cards: [
        { kind: 'cutout', bg: 'landscape.webp', photo: { src: 'blazy-cutout.webp', w: 1024, h: 1536, alt: 'Blazy' }, logo: { src: 'blazy-logo.png', w: 975, h: 194, alt: 'Blazy' }, eyebrow: 'Primer artista confirmado · Brasil', flag: ['🇧🇷', 'Brasil'] },
        { kind: 'photo', img: 'javi.jpg', alt: 'Javier Bússola en cabina', title: ['Javier', 'Bússola'], eyebrow: 'Rave Parties Corp', ytSet: { id: 'CI0ECA4AwHE', label: 'Su set en Get Out 2026' } },
      ],
      footnote: 'El lineup se seguirá ampliando.',
    },
    yt: {
      eyebrow: 'Videos', h: ['Así se vive', 'Get Out.'],
      text: 'Sets completos de ediciones anteriores, filmados en la pista. Así suena un día entero afuera de la ciudad.',
      ids: ['zbt0fSQocDk', 'Osx8fxTIzu4', '6VXS8EYF8kQ', 'CI0ECA4AwHE'],
    },
    place: { eyebrow: '03 / El punto de encuentro', h: ['Estancia', 'Shibumi.'], img: 'landscape.webp', imgAlt: 'Paisaje de la gráfica de Get Out of the City: campo y cielo al atardecer', imgPosition: '50% 74%', note: ['La ciudad queda atrás.', 'Nos vemos al aire libre.'], credit: 'Gráfica oficial del evento' },
    tickets: { eyebrow: '04 / Tu próxima salida', h: ['Vení a vivir', 'Get Out of the City.'], sub: '20 & 21 de febrero · Estancia Shibumi' },
    faq: [
      ['¿Cuándo es?', 'El sábado 20 y domingo 21 de febrero de 2027. CentralTicket publica el inicio a las 14:00 del sábado y el cierre a las 08:00 del domingo.'],
      ['¿Cuánto sale?', 'Preventa: entrada general $60.000; general con traslado ida y vuelta (13 h, 16 h, 20 h o desde La Plata) $90.000; estacionamiento $20.000. Precios de CentralTicket, sin su service charge.'],
      ['¿Dónde compro mi entrada?', 'En CentralTicket (link en esta página) o directamente con nuestros RRPP oficiales por WhatsApp. Con los RRPP te ahorrás el service charge.'],
      ['¿Quiénes tocan?', 'Blazy es el primer artista confirmado del anuncio de Get Out 2027. Javier Bússola también figura en la publicación de CentralTicket. Más artistas por anunciar.'],
      ['¿Dónde es y cómo llego?', 'En Estancia Shibumi, Ruta 6 km 74, San Vicente, Buenos Aires. Usá el enlace a Google Maps de esta página para planificar tu viaje.'],
      ['¿Ya están los Set Times?', 'Todavía no. Los Set Times se anuncian el mismo día de la fecha.'],
    ],
  },
}

export const JB_NY_2027: RealEvent = {
  id: 'happy-new-year-2027-javier-bussola', folder: 'jb-ny-2027', flyer: 'flyer.jpg', brand: 'temple',
  name: 'Javier Bússola', sub: 'Happy New Year · Himnos del Psytrance · Boiler Psy',
  startsAt: '2026-12-31T23:59:00-03:00', endsAt: '2027-01-01T09:00:00-03:00', menuLabel: 'Año Nuevo', hours: 'Después del brindis · open 01:30',
  venue: 'Groove', address: 'Av. Santa Fe 4389 · CABA', mapsQuery: 'Groove Av. Santa Fe 4389 Buenos Aires',
  lineup: ['javier-bussola'],
  lede: 'Año nuevo en Groove: una noche de clásicos del psy después del brindis. Javier Bússola open to close.',
  capacity: 1500, prevEdition: 'past-jb-26', onSale: '2026-11-10T12:00:00-03:00',
  ticketsUrl: 'https://www.passline.com/eventos/happy-new-year-2027-javier-bussola-open-to-close-groove', ticketsVendor: 'Passline', pricesChecked: '15/12/2026',
  tickets: [
    { id: 'gral-1', name: 'General · 1ª tanda', price: 20000, kind: 'entrada', tier: 'general' },
    { id: 'aa-1', name: 'All Access · 1ª tanda', price: 30000, kind: 'entrada', tier: 'allaccess', desc: 'Experiencia completa · todas las áreas' },
    { id: 'boiler', name: 'Stage (Boiler) · 1ª tanda', price: 50000, kind: 'entrada', tier: 'boiler', desc: 'Al lado de la cabina' },
    { id: 'gral-4x3', name: 'General 4×3', price: 60000, kind: 'promo', tier: 'general', desc: 'Entran 4, pagan 3' },
    { id: 'aa-4x3', name: 'All Access 4×3', price: 90000, kind: 'promo', tier: 'allaccess', desc: 'Entran 4, pagan 3' },
    { id: 'boiler-4x3', name: 'Stage (Boiler) 4×3', price: 150000, kind: 'promo', tier: 'boiler', desc: 'Entran 4, pagan 3' },
  ],
  theme: { accent: '#ff5a1a', soft: '#ffb08a', bg: '#0b0605', panel: '#150b08', panel2: '#1a0e0a', card: '#1d100b', deep: '#070302', hero: '#0b0504', shade: '#0b0504' },
  hero: {
    bg: 'fondo.webp', bgPosition: '30% 30%', bgPositionMobile: '37% 10%', align: 'right',
    center: true,
    brandMark: { src: 'logos/fiestas/psychedelic-temple.png', w: 467, h: 129, alt: 'Psychedelic Temple' },
    // ÚLTIMA vez que se usa el logo RPC 30 (1996-2026): no va en fechas posteriores al 31/12/2026
    brandMark2: { src: 'logos/marcas/rpc-30.png', w: 185, h: 241, alt: 'RPC 30 · 1996-2026' },
    preMark: { src: 'logos/marcas/happy-new-year.png', w: 562, h: 193, alt: 'Happy New Year' },
    mark: { src: 'logos/artistas/javier-bussola.png', w: 1134, h: 361, alt: 'Javier Bússola' },
    markSub: { img: { src: 'logos/marcas/himnos-del-psytrance.png', w: 1080, h: 122, alt: 'Himnos del Psytrance' } },
    extraMarks: [{ src: 'logos/marcas/boiler-psy.png', w: 505, h: 56, alt: 'Boiler Psy' }],
    tag: 'Una noche de clásicos del psy, después del brindis',
    dateCaption: 'Después del brindis · open 1:30 AM', dateBig: ['31 DIC', '2026'], venueLine: 'Av. Santa Fe 4389 · CABA',
  },
  landing: {
    title: 'Happy New Year · Javier Bússola en Groove',
    navLabel: 'Año nuevo / Groove',
    intro: {
      eyebrow: '01 / Año nuevo en Groove', h: ['Volvemos a empezar', 'el año juntos.'],
      marks: [{ src: 'logos/fiestas/psychedelic-temple.png', w: 467, h: 129, alt: 'Psychedelic Temple' }, { src: 'logos/marcas/happy-new-year.png', w: 562, h: 193, alt: 'Happy New Year' }],
      body: [
        'Una noche de clásicos del psy muy esperada por todos. Después del brindis, la pista de Groove abre para arrancar juntos la primera noche del año.',
        'Javier Bússola de principio a fin: Himnos del Psytrance, con el Boiler al lado de la cabina.',
      ],
    },
    facts: [
      { icon: 'date', label: 'La fecha', value: '31 DIC 2026' },
      { icon: 'time', label: 'Después del brindis', value: 'Open 01:30' },
      { icon: 'place', label: 'Av. Santa Fe 4389 · CABA', value: 'Groove' },
    ],
    artists: {
      eyebrow: '02 / El mejor psytrance del mundo', h: ['Open', 'to close.'],
      cards: [
        { kind: 'photo', img: 'events/jb-ny-2027/fondo.webp', alt: 'Javier Bússola en cabina con la pista llena', title: ['Javier', 'Bússola'], eyebrow: 'Open to close', video: 'web/javi-pista.mp4', logo: { src: 'logos/artistas/javier-bussola.png', w: 1134, h: 361, alt: 'Javier Bússola' }, marks: [{ src: 'logos/marcas/himnos-del-psytrance.png', w: 1080, h: 122, alt: 'Himnos del Psytrance' }, { src: 'logos/marcas/boiler-psy.png', w: 505, h: 56, alt: 'Boiler Psy' }] },
      ],
    },
    place: { eyebrow: '03 / El punto de encuentro', h: ['Groove', 'Palermo.'], logo: { src: 'logos/venues/groove.png', w: 356, h: 244, alt: 'Groove · Av. Santa Fe 4389, CABA' }, img: 'events/jb-ny-2027/fondo.webp', imgAlt: 'La pista de Groove con luces rojas', imgPosition: '35% 20%', note: ['Brindá donde quieras.', 'Después, nos vemos en la pista.'] },
    tickets: { eyebrow: '04 / Primera tanda a la venta', h: ['Arrancá el año', 'en la pista.'], sub: '31 de diciembre · Groove · open 01:30' },
    faq: [
      ['¿Cuándo es?', 'La noche del 31 de diciembre, después del brindis. Abre a la 1:30 AM del 1° de enero.'],
      ['¿Cuánto sale?', 'Primera tanda: General $20.000 · All Access $30.000 · Stage (Boiler) $50.000. Promo 4×3 (entran 4, pagan 3): General $60.000 · All Access $90.000 · Stage (Boiler) $150.000.'],
      ['¿Dónde compro mi entrada?', 'En Passline (link en esta página) o directamente con nuestros RRPP oficiales por WhatsApp, sin cargo de servicio.'],
      ['¿Qué es el Boiler?', 'El Stage: la zona al lado de la cabina, con barra propia y lugares limitados.'],
      ['¿Dónde es?', 'En Groove, Av. Santa Fe 4389, CABA.'],
      ['¿Ya están los Set Times?', 'Es open to close: Javier Bússola toca toda la noche.'],
    ],
  },
}

/** Todas las fechas reales, en orden cronológico. */
export const REAL_EVENTS: RealEvent[] = [JB_NY_2027, GET_OUT_2027].sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt))
/** Orden de los slides del hero en la portada (lo decide RPC; no es cronológico). */
export const HERO_SLIDES: RealEvent[] = [GET_OUT_2027, JB_NY_2027]
/** Las landings que van en el menú: cada fecha queda hasta 2 días después de que termina. */
export const MENU_GRACE_DAYS = 2
export const menuLandings = (now = clock()) => REAL_EVENTS.filter((e) => {
  const end = e.endsAt ? +new Date(e.endsAt) : +new Date(e.startsAt) + 12 * 3600_000
  return now < end + MENU_GRACE_DAYS * 86400_000
})

export const realEventById = (id?: string) => REAL_EVENTS.find((e) => e.id === id)
