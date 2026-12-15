import type { BrandSlug } from './brands'
import { now as clock } from '../lib/clock'

/**
 * PRÓXIMAS FECHAS, ARTISTAS Y TANDAS — datos de ejemplo
 * ------------------------------------------------------
 * Todo lo que cambia en vivo (vendidas, precio, tanda abierta/cerrada) se
 * guarda en el store (`store/demo.ts`) a partir de estos valores iniciales.
 *
 * TODO PRODUCCIÓN: tablas `events`, `tiers`, `artists`, `lineup` en Supabase,
 * y el stock en vivo con Supabase Realtime.
 */

// ---------- artistas ----------

export interface Artist {
  id: string
  name: string
  role: string
  /** true = artista real que ya figuraba en la V4. false = nombre de ejemplo. */
  real: boolean
  ig?: string
  origin: string
  /** set para escuchar: embed real o reproductor simulado */
  set: { kind: 'sc'; url: string } | { kind: 'yt'; url: string } | { kind: 'sim'; bpm: number; title: string }
}

export const ARTISTS: Record<string, Artist> = {
  'infected-mushroom': {
    id: 'infected-mushroom', name: 'Infected Mushroom', role: 'Live Band & DJ Set', real: true,
    ig: 'infectedmushroom', origin: 'Israel',
    set: { kind: 'sim', bpm: 145, title: 'Live Band & DJ Set' },
  },
  nax: {
    id: 'nax', name: 'NAX', role: 'Closing set', real: true, origin: 'Buenos Aires',
    set: { kind: 'sim', bpm: 140, title: 'Closing set' },
  },
  ina: {
    id: 'ina', name: 'INA', role: 'Warm up', real: true, origin: 'Buenos Aires',
    set: { kind: 'sim', bpm: 136, title: 'Warm up' },
  },
  'ace-ventura': {
    id: 'ace-ventura', name: 'Ace Ventura', role: 'Open to Close', real: true,
    ig: 'aceventuramusic', origin: 'Israel',
    set: { kind: 'sim', bpm: 138, title: 'Open to Close · progressive psy' },
  },
  'javier-bussola': {
    id: 'javier-bussola', name: 'Javier Bússola', role: 'Open to Close · residente histórico', real: true,
    ig: 'javierbussola', origin: 'Buenos Aires',
    set: { kind: 'sc', url: 'https://soundcloud.com/javier-bussola' },
  },
  'emiliano-pavon': {
    id: 'emiliano-pavon', name: 'Emiliano Pavón', role: 'Creador y residente · Trance Resistance', real: true,
    ig: 'emilianopavon', origin: 'Buenos Aires',
    set: { kind: 'sim', bpm: 150, title: 'Resistance live · hard trance' },
  },
  blazy: {
    id: 'blazy', name: 'Blazy', role: 'Primer artista confirmado · International Edition', real: true,
    ig: 'blazyhenrique', origin: 'Brasil',
    set: { kind: 'sim', bpm: 142, title: 'Psytrance set' },
  },
  korrosiv: {
    id: 'korrosiv', name: 'Korrosiv', role: 'Residente de DURX', real: true,
    ig: 'korrosiv', origin: 'Buenos Aires',
    set: { kind: 'sim', bpm: 148, title: 'DURX session · tech trance' },
  },
}

// ---------- tandas ----------

export type TierKind = 'general' | 'allaccess' | 'boiler' | 'collect'
export type TierStatus = 'active' | 'soldout' | 'next' | 'closed'

export interface Tier {
  id: string
  name: string
  kind: TierKind
  /** orden de apertura: preventa → 1ª tanda → 2ª tanda */
  phase: 0 | 1 | 2
  price: number
  stock: number
  sold: number
  status: TierStatus
  desc: string
}

export const BOILER_PERKS = [
  'Acceso al escenario Boiler, al lado de la cabina',
  'Barra exclusiva sin filas',
  'Ingreso por fila rápida',
  'Credencial coleccionable + lanyard',
  'Guardarropa incluido',
]

// ---------- eventos ----------

export interface Slot { start: string; end: string; artist: string }

export interface RpcEvent {
  id: string
  brand: BrandSlug
  name: string
  sub: string
  /** fecha y hora de apertura, ISO con -03:00 */
  date: string
  hours: string
  venue: string
  addr: string
  mapsQuery: string
  /** flyer real en /assets. Si no hay, ezpost genera uno con la plantilla de la marca. */
  art?: string
  /** foto de fondo para el flyer generado */
  photo?: string
  lede: string
  lineup: string[]
  timetable: Slot[]
  /** día en que se abrió la venta (para la curva) */
  onSale: string
  capacity: number
  tiers: Tier[]
  /** edición anterior de la misma marca, para comparar */
  prevEdition?: string
  note?: string
  collectible?: boolean
  /** fechas de más de un día: cómo mostrar el día corto (p. ej. '20 & 21') */
  dayLabel?: string
  /** fecha real (no de ejemplo): va primero en la agenda */
  real?: boolean
  /** venta en una ticketera externa: los botones de compra llevan acá */
  ticketsUrl?: string
  ticketsVendor?: string
  /** adicionales que se venden con la fecha (estacionamiento, etc.) */
  addOns?: { id: string; name: string; price: number; desc?: string }[]
}


import { REAL_EVENTS, type RealEvent } from './realEvents'

type T = Omit<Tier, 'desc'> & { desc?: string }
const tiers = (list: T[]): Tier[] => list.map((t) => ({ desc: 'Acceso general · +18', ...t }))

/** Las fechas activas: solo las reales (data/realEvents.ts). */
export const EVENTS: RpcEvent[] = []

/** Una fecha real (data/realEvents.ts) como fecha del sistema. Precios reales; las vendidas son de ejemplo para la app del equipo. */
function fromReal(r: RealEvent, k: number): RpcEvent {
  const sellable = r.tickets.filter((t) => t.kind !== 'extra')
  return {
    id: r.id, real: true, ticketsUrl: r.ticketsUrl, ticketsVendor: r.ticketsVendor, brand: r.brand, name: r.name, sub: r.sub,
    date: r.startsAt, dayLabel: r.dayLabel, hours: r.hours, venue: r.venue, addr: r.address.replace(/ · /g, ', '), mapsQuery: r.mapsQuery,
    art: `events/${r.folder}/${r.flyer ?? 'flyer.webp'}`, lede: r.lede, lineup: r.lineup, timetable: [],
    onSale: r.onSale, capacity: r.capacity,
    tiers: tiers(sellable.map((t, i) => {
      const promo = t.kind === 'promo'
      const stock = promo ? 40 : i === 0 ? Math.round(r.capacity * 0.4) : Math.round(r.capacity * 0.08)
      return {
        id: t.id, name: t.name, kind: t.tier ?? 'general', phase: 1 as const, price: t.price, stock,
        sold: Math.round(stock * [0.36, 0.52, 0.44, 0.3, 0.22, 0.18][(i + k) % 6]), status: 'active' as const,
        ...(t.desc ? { desc: t.desc } : {}),
      }
    })),
    addOns: r.tickets.filter((t) => t.kind === 'extra'),
    prevEdition: r.prevEdition,
    note: `Venta en ${r.ticketsVendor} o con los RRPP oficiales, sin service charge.`,
  }
}
EVENTS.push(...REAL_EVENTS.map(fromReal))

export const eventById = (id: string) => EVENTS.find((e) => e.id === id)

/**
 * Los set times (horario de cada artista) se anuncian el mismo día de la
 * fecha: desde las 00:00 del día del evento, hora de Buenos Aires.
 */
export const setTimesOut = (e: { date: string }) => clock() >= new Date(e.date.slice(0, 10) + 'T00:00:00-03:00').getTime()
export const eventDate = (e: { date: string }) => new Date(e.date)

/** Prefijo corto para los códigos de entrada */
export const EVENT_CODE: Record<string, string> = {
  'get-out-of-the-city-2027': 'GO', 'happy-new-year-2027-javier-bussola': 'NY',
}

export const MAX_PER_PURCHASE = 4
