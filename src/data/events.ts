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

const GROOVE = { venue: 'Groove', addr: 'Av. Santa Fe 4389, CABA', mapsQuery: 'Groove Av. Santa Fe 4389 Buenos Aires' }
const UNICLUB = { venue: 'Uniclub', addr: 'Guardia Vieja 3360, CABA', mapsQuery: 'Uniclub Guardia Vieja 3360 Buenos Aires' }

import { REAL_EVENTS, type RealEvent } from './realEvents'

type T = Omit<Tier, 'desc'> & { desc?: string }
const tiers = (list: T[]): Tier[] => list.map((t) => ({ desc: 'Acceso general · +18', ...t }))

/**
 * Las cuatro fechas de la versión original (V4), con sus flyers.
 * Las tandas vendidas son de ejemplo, al "hoy" de la demo (ver lib/clock.ts).
 */
export const EVENTS: RpcEvent[] = [
  {
    id: 'infected-ago26', brand: 'temple', name: 'Infected Mushroom', sub: 'Live Band & DJ Set',
    date: '2026-08-22T23:59:00-03:00', hours: '23:59 — 07:00', ...GROOVE,
    art: 'INFECTED 2026.png',
    lede: 'Live Band & DJ Set. Leyendas y pioneros del psychedelic en el Templo, con el sonido que marcó generaciones.',
    lineup: ['infected-mushroom', 'nax', 'ina'],
    timetable: [
      { start: '23:59', end: '02:00', artist: 'ina' },
      { start: '02:00', end: '04:30', artist: 'infected-mushroom' },
      { start: '04:30', end: '07:00', artist: 'nax' },
    ],
    onSale: '2026-05-20T12:00:00-03:00', capacity: 1500,
    tiers: tiers([
      { id: 'pre-gral', name: 'Preventa · General', kind: 'general', phase: 0, price: 45000, stock: 200, sold: 200, status: 'soldout' },
      { id: 'gral-1', name: 'General', kind: 'general', phase: 1, price: 55000, stock: 700, sold: 671, status: 'active' },
      { id: 'aa-1', name: 'All Access', kind: 'allaccess', phase: 1, price: 75000, stock: 300, sold: 258, status: 'active', desc: 'Experiencia completa · todas las áreas' },
      { id: 'gral-2', name: 'General · 2ª tanda', kind: 'general', phase: 2, price: 65000, stock: 300, sold: 0, status: 'next', desc: 'Abre cuando se agote la General' },
    ]),
    prevEdition: 'past-temple-ace',
    note: 'Line up: Infected Mushroom · NAX closing set · INA warm up.',
  },
  {
    id: 'tr-ago26', brand: 'trance', name: 'Trance Resistance', sub: 'All Night Long',
    date: '2026-08-29T23:59:00-03:00', hours: '23:59 — 06:00', ...UNICLUB,
    art: 'trance resistance emi korro FEED.png',
    lede: 'Emiliano Pavón y Korrosiv. Dos nombres, una cabina y seis horas y media de fuego sostenido. De principio a fin, sin cortes, sin concesiones.',
    lineup: ['emiliano-pavon', 'korrosiv'],
    timetable: [
      { start: '23:59', end: '03:00', artist: 'korrosiv' },
      { start: '03:00', end: '06:00', artist: 'emiliano-pavon' },
    ],
    onSale: '2026-07-15T12:00:00-03:00', capacity: 800,
    tiers: tiers([
      { id: 'gral-1', name: 'General', kind: 'general', phase: 1, price: 10000, stock: 550, sold: 236, status: 'active' },
      { id: 'aa-1', name: 'VIP', kind: 'allaccess', phase: 1, price: 15000, stock: 150, sold: 64, status: 'active', desc: 'Sector VIP · barra propia' },
    ]),
    prevEdition: 'past-tr-26',
    note: 'Entrada free hasta las 02:00.',
  },
  {
    id: 'jb-sep26', brand: 'jb', name: 'Javier Bússola', sub: 'Birthday · Boiler Edition',
    date: '2026-09-05T23:59:00-03:00', hours: '23:59 — 07:00', ...GROOVE,
    art: 'javicumple26-posteo.jpg',
    lede: 'Javier Bússola de principio a fin, recorriendo todos los sonidos y épocas que construyeron su historia.',
    lineup: ['javier-bussola'],
    timetable: [{ start: '23:59', end: '07:00', artist: 'javier-bussola' }],
    onSale: '2026-07-01T12:00:00-03:00', capacity: 1500,
    tiers: tiers([
      { id: 'gral-1', name: 'General', kind: 'general', phase: 1, price: 20000, stock: 700, sold: 214, status: 'active' },
      { id: 'aa-1', name: 'All Access', kind: 'allaccess', phase: 1, price: 30000, stock: 250, sold: 79, status: 'active', desc: 'Experiencia completa · todas las áreas' },
      { id: 'boiler', name: 'Stage / Boiler', kind: 'boiler', phase: 1, price: 40000, stock: 60, sold: 23, status: 'active', desc: 'Acceso al escenario' },
      { id: 'gral-4x3', name: 'General 4×3', kind: 'general', phase: 1, price: 60000, stock: 80, sold: 17, status: 'active', desc: 'Cuatro entradas generales, pagás tres' },
      { id: 'aa-4x3', name: 'All Access 4×3', kind: 'allaccess', phase: 1, price: 90000, stock: 40, sold: 6, status: 'active', desc: 'Cuatro All Access, pagás tres' },
    ]),
    prevEdition: 'past-jb-26',
    note: 'Dos noches, una entrada: con tu ticket de Indecent Noise entrás sin cargo al cumpleaños de Javier.',
  },
  {
    id: 'ace-oct26', brand: 'temple', name: 'Ace Ventura', sub: 'Open to Close',
    date: '2026-10-03T23:59:00-03:00', hours: '23:59 — 07:00', ...GROOVE,
    art: 'Ace26Posteo.jpg',
    lede: 'Un viaje potente, profundo, hipnótico y completamente psicodélico, conducido de principio a fin por uno de los grandes referentes mundiales del psy.',
    lineup: ['ace-ventura'],
    timetable: [{ start: '23:59', end: '07:00', artist: 'ace-ventura' }],
    onSale: '2026-06-10T12:00:00-03:00', capacity: 1500,
    tiers: tiers([
      { id: 'pre-gral', name: 'Preventa · General', kind: 'general', phase: 0, price: 35000, stock: 150, sold: 150, status: 'soldout' },
      { id: 'pre-aa', name: 'Preventa · All Access', kind: 'allaccess', phase: 0, price: 50000, stock: 80, sold: 80, status: 'soldout', desc: 'Experiencia completa' },
      { id: 'gral-1', name: 'General · 1ª tanda', kind: 'general', phase: 1, price: 45000, stock: 500, sold: 211, status: 'active' },
      { id: 'aa-1', name: 'All Access · 1ª tanda', kind: 'allaccess', phase: 1, price: 60000, stock: 200, sold: 74, status: 'active', desc: 'Experiencia completa · todas las áreas' },
      { id: 'boiler', name: 'Stage / Boiler', kind: 'boiler', phase: 1, price: 70000, stock: 60, sold: 19, status: 'active', desc: 'Acceso al escenario' },
      { id: 'gral-2', name: 'General · 2ª tanda', kind: 'general', phase: 2, price: 55000, stock: 450, sold: 0, status: 'next', desc: 'Abre cuando se agote la 1ª' },
      { id: 'aa-2', name: 'All Access · 2ª tanda', kind: 'allaccess', phase: 2, price: 72000, stock: 160, sold: 0, status: 'next', desc: 'Abre cuando se agote la 1ª' },
    ]),
    prevEdition: 'past-temple-im',
  },
]

/** Una fecha real (data/realEvents.ts) como fecha del sistema. Precios reales; las vendidas son de ejemplo para la app del equipo. */
function fromReal(r: RealEvent, k: number): RpcEvent {
  const sellable = r.tickets.filter((t) => t.kind !== 'extra')
  return {
    id: r.id, real: true, ticketsUrl: r.ticketsUrl, ticketsVendor: r.ticketsVendor, brand: r.brand, name: r.name, sub: r.sub,
    date: r.startsAt, dayLabel: r.dayLabel, hours: r.hours, venue: r.venue, addr: r.address.replace(/ · /g, ', '), mapsQuery: r.mapsQuery,
    art: `events/${r.folder}/${r.flyer ?? 'flyer.webp'}`, lede: r.lede, lineup: r.lineup, timetable: [],
    onSale: '2026-07-20T12:00:00-03:00', capacity: r.capacity,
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
  'infected-ago26': 'IM', 'tr-ago26': 'TR', 'jb-sep26': 'JB', 'ace-oct26': 'ACE', 'get-out-of-the-city-2027': 'GO', 'happy-new-year-2027-javier-bussola': 'NY',
}

export const MAX_PER_PURCHASE = 4
