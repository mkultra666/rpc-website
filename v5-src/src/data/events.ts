import type { BrandSlug } from './brands'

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
  korrosiv: {
    id: 'korrosiv', name: 'Korrosiv', role: 'Residente de DURX', real: true,
    ig: 'korrosiv', origin: 'Buenos Aires',
    set: { kind: 'sim', bpm: 148, title: 'DURX session · tech trance' },
  },
  'tba-1': {
    id: 'tba-1', name: 'Por anunciar', role: 'Warm-up elegido por la tribu', real: false, origin: '—',
    set: { kind: 'sim', bpm: 142, title: 'Se revela pronto' },
  },
  'tba-2': {
    id: 'tba-2', name: 'Por anunciar', role: 'Invitado especial', real: false, origin: '—',
    set: { kind: 'sim', bpm: 146, title: 'Se revela pronto' },
  },
  'lumen-drift': {
    id: 'lumen-drift', name: 'Lumen Drift', role: 'Progressive psy · ejemplo', real: false,
    ig: 'lumendrift', origin: 'Lisboa (ficticio)',
    set: { kind: 'sim', bpm: 136, title: 'Golden hour progressive' },
  },
  'sol-varela': {
    id: 'sol-varela', name: 'Sol Varela', role: 'Deep psy · ejemplo', real: false,
    ig: 'solvarela.dj', origin: 'Córdoba (ficticio)',
    set: { kind: 'sim', bpm: 132, title: 'Hipnosis lenta' },
  },
  'astral-koan': {
    id: 'astral-koan', name: 'Astral Koan', role: 'Full on · artista de ejemplo', real: false,
    ig: 'astralkoan', origin: 'Tel Aviv (ficticio)',
    set: { kind: 'sim', bpm: 145, title: 'Full on ritual' },
  },
  'nebula-sur': {
    id: 'nebula-sur', name: 'Nébula Sur', role: 'Night psy · artista de ejemplo', real: false,
    ig: 'nebulasur', origin: 'Santiago (ficticio)',
    set: { kind: 'sim', bpm: 148, title: 'Night psy · 3 AM' },
  },
  'fractal-monk': {
    id: 'fractal-monk', name: 'Fractal Monk', role: 'Progressive · artista de ejemplo', real: false,
    ig: 'fractalmonk', origin: 'Buenos Aires (ficticio)',
    set: { kind: 'sim', bpm: 138, title: 'Mandala progressive' },
  },
  bruma: {
    id: 'bruma', name: 'Bruma', role: 'Atardecer · ejemplo', real: false,
    ig: 'bruma.live', origin: 'Mar del Plata (ficticio)',
    set: { kind: 'sim', bpm: 126, title: 'Sunset organic' },
  },
  'cerro-alto': {
    id: 'cerro-alto', name: 'Cerro Alto', role: 'Day psy · ejemplo', real: false,
    ig: 'cerroalto', origin: 'Bariloche (ficticio)',
    set: { kind: 'sim', bpm: 140, title: 'Day psy en el pasto' },
  },
  'delta-norte': {
    id: 'delta-norte', name: 'Delta Norte', role: 'Amanecer · ejemplo', real: false,
    ig: 'deltanorte', origin: 'Tigre (ficticio)',
    set: { kind: 'sim', bpm: 134, title: 'Amanecer en el delta' },
  },
  'headliner-30': {
    id: 'headliner-30', name: 'Headliner internacional', role: 'Se anuncia en febrero', real: false, origin: '—',
    set: { kind: 'sim', bpm: 145, title: 'Se revela pronto' },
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

/** Tandas de la V4 + la 2ª tanda que se ve "próxima". */
function baseTiers(sold: { pg: number; pa: number; g1: number; a1: number; b: number }): Tier[] {
  return [
    { id: 'pre-gral', name: 'Preventa · General', kind: 'general', phase: 0, price: 35000, stock: 120, sold: 120, status: 'soldout', desc: 'Acceso general · +18' },
    { id: 'pre-aa', name: 'Preventa · All Access', kind: 'allaccess', phase: 0, price: 50000, stock: 60, sold: 60, status: 'soldout', desc: 'Experiencia completa' },
    { id: 'gral-1', name: 'General · 1ª tanda', kind: 'general', phase: 1, price: 45000, stock: 400, sold: sold.g1, status: 'active', desc: 'Acceso general · +18' },
    { id: 'aa-1', name: 'All Access · 1ª tanda', kind: 'allaccess', phase: 1, price: 60000, stock: 150, sold: sold.a1, status: 'active', desc: 'Experiencia completa · todas las áreas' },
    { id: 'boiler', name: 'Stage Boiler', kind: 'boiler', phase: 1, price: 70000, stock: 60, sold: sold.b, status: 'active', desc: 'Acceso al escenario' },
    { id: 'gral-2', name: 'General · 2ª tanda', kind: 'general', phase: 2, price: 55000, stock: 450, sold: 0, status: 'next', desc: 'Abre cuando se agote la 1ª' },
    { id: 'aa-2', name: 'All Access · 2ª tanda', kind: 'allaccess', phase: 2, price: 72000, stock: 160, sold: 0, status: 'next', desc: 'Abre cuando se agote la 1ª' },
  ]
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
  /** el timetable se publica 48 h antes; en la demo, uno ya está visible */
  timetablePublished: boolean
  /** día en que se abrió la venta (para la curva) */
  onSale: string
  capacity: number
  tiers: Tier[]
  /** edición anterior de la misma marca, para comparar */
  prevEdition?: string
  note?: string
  collectible?: boolean
}

const GROOVE = { venue: 'Groove', addr: 'Av. Santa Fe 4389, CABA', mapsQuery: 'Groove Av. Santa Fe 4389 Buenos Aires' }

export const EVENTS: RpcEvent[] = [
  {
    id: 'tr-ene27', brand: 'trance', name: 'Trance Resistance', sub: 'All Night Long',
    date: '2027-01-16T23:59:00-03:00', hours: '23:59 — 06:00', ...GROOVE,
    art: 'trance resistance emi korro FEED.png',
    lede: 'Emiliano Pavón y Korrosiv. Dos nombres, una cabina y seis horas de fuego sostenido. De principio a fin, sin cortes, sin concesiones. Más dos invitados que se revelan pronto.',
    lineup: ['emiliano-pavon', 'korrosiv', 'tba-1', 'tba-2'],
    timetable: [
      { start: '23:59', end: '01:00', artist: 'tba-1' },
      { start: '01:00', end: '02:30', artist: 'tba-2' },
      { start: '02:30', end: '04:15', artist: 'korrosiv' },
      { start: '04:15', end: '06:00', artist: 'emiliano-pavon' },
    ],
    timetablePublished: true,
    onSale: '2026-11-10T12:00:00-03:00', capacity: 1500,
    tiers: baseTiers({ pg: 120, pa: 60, g1: 363, a1: 118, b: 41 }),
    prevEdition: 'past-tr-26',
  },
  {
    id: 'magic-feb27', brand: 'magic', name: 'Magic', sub: 'Edición Aniversario',
    date: '2027-02-06T23:59:00-03:00', hours: '23:59 — 07:00', ...GROOVE,
    photo: 'recap-magic.jpg',
    lede: 'La primera Magic fue en el año 2000 en Niceto Club. Veintisiete años después volvemos a encender la misma pista, con la misma gente y con los que llegaron después. Noche de aniversario.',
    lineup: ['javier-bussola', 'lumen-drift', 'sol-varela'],
    timetable: [
      { start: '23:59', end: '01:30', artist: 'sol-varela' },
      { start: '01:30', end: '03:30', artist: 'lumen-drift' },
      { start: '03:30', end: '07:00', artist: 'javier-bussola' },
    ],
    timetablePublished: false,
    onSale: '2026-11-20T12:00:00-03:00', capacity: 1500,
    tiers: baseTiers({ pg: 120, pa: 60, g1: 110, a1: 50, b: 18 }),
    prevEdition: 'past-magic-25',
    note: 'Guiño a los que estuvieron: si fuiste a la primera Magic en Niceto (2000), escribinos. Tenemos algo para vos.',
  },
  {
    id: 'temple-mar27', brand: 'temple', name: 'Psychedelic Temple', sub: 'Full On Ritual',
    date: '2027-03-06T23:59:00-03:00', hours: '23:59 — 07:00', ...GROOVE,
    lede: 'Tres viajes, una noche. El Templo vuelve con full on, night psy y progressive para que la pista aguante hasta que salga el sol. (Lineup de ejemplo para la demo.)',
    lineup: ['astral-koan', 'nebula-sur', 'fractal-monk'],
    timetable: [
      { start: '23:59', end: '02:00', artist: 'fractal-monk' },
      { start: '02:00', end: '04:30', artist: 'astral-koan' },
      { start: '04:30', end: '07:00', artist: 'nebula-sur' },
    ],
    timetablePublished: false,
    onSale: '2026-12-01T12:00:00-03:00', capacity: 1500,
    tiers: baseTiers({ pg: 120, pa: 60, g1: 88, a1: 31, b: 9 }),
    prevEdition: 'past-temple-ace',
  },
  {
    id: 'jb-mar27', brand: 'jb', name: 'Javier Bússola', sub: 'Open to Close',
    date: '2027-03-27T23:59:00-03:00', hours: '23:59 — 07:59', ...GROOVE,
    photo: 'javi.jpg',
    lede: 'Ocho horas en cabina, sin soporte. Javier Bússola de la apertura al cierre, recorriendo todos los sonidos y épocas que construyeron su historia.',
    lineup: ['javier-bussola'],
    timetable: [{ start: '23:59', end: '07:59', artist: 'javier-bussola' }],
    timetablePublished: false,
    onSale: '2026-12-05T12:00:00-03:00', capacity: 1500,
    tiers: baseTiers({ pg: 120, pa: 60, g1: 54, a1: 22, b: 12 }),
    prevEdition: 'past-jb-26',
  },
  {
    id: 'gooc-abr27', brand: 'gooc', name: 'Get Out of the City', sub: 'Open Air · Atardecer a Amanecer',
    date: '2027-04-10T16:00:00-03:00', hours: '16:00 — 08:00',
    venue: 'Locación a confirmar', addr: 'Provincia de Buenos Aires · se revela 72 h antes', mapsQuery: 'Provincia de Buenos Aires',
    lede: 'Salimos de la ciudad. Dieciséis horas al aire libre, del atardecer al amanecer, con traslado opcional desde Palermo. La locación se revela 72 horas antes a los que tienen entrada.',
    lineup: ['bruma', 'cerro-alto', 'delta-norte'],
    timetable: [
      { start: '16:00', end: '20:00', artist: 'bruma' },
      { start: '20:00', end: '02:00', artist: 'cerro-alto' },
      { start: '02:00', end: '08:00', artist: 'delta-norte' },
    ],
    timetablePublished: false,
    onSale: '2026-12-08T12:00:00-03:00', capacity: 1200,
    tiers: baseTiers({ pg: 120, pa: 60, g1: 21, a1: 9, b: 3 }),
    prevEdition: 'past-gooc-25',
  },
  {
    id: 'rpc30-abr27', brand: 'rpc', name: 'RPC 30 Años', sub: 'La Noche de las Cinco Marcas',
    date: '2027-04-24T23:59:00-03:00', hours: '23:59 — 08:00', ...GROOVE,
    photo: 'notas_magic15-2000pista.jpg',
    lede: 'Treinta años en una noche. Las cinco marcas, sus residentes y un headliner internacional que anunciamos en febrero. Entrada coleccionable numerada para los que quieran llevarse un pedazo de la historia.',
    lineup: ['javier-bussola', 'emiliano-pavon', 'korrosiv', 'headliner-30'],
    timetable: [
      { start: '23:59', end: '01:30', artist: 'korrosiv' },
      { start: '01:30', end: '03:00', artist: 'emiliano-pavon' },
      { start: '03:00', end: '05:00', artist: 'headliner-30' },
      { start: '05:00', end: '08:00', artist: 'javier-bussola' },
    ],
    timetablePublished: false,
    onSale: '2026-12-01T12:00:00-03:00', capacity: 1500,
    collectible: true,
    tiers: [
      ...baseTiers({ pg: 120, pa: 60, g1: 132, a1: 58, b: 26 }),
      { id: 'collect', name: 'Coleccionable numerada', kind: 'collect', phase: 1, price: 80000, stock: 300, sold: 117, status: 'active', desc: 'Entrada física numerada #001–#300 + póster 30 años' },
    ],
  },
]

export const eventById = (id: string) => EVENTS.find((e) => e.id === id)
export const eventDate = (e: { date: string }) => new Date(e.date)

/** Prefijo corto para los códigos de entrada */
export const EVENT_CODE: Record<string, string> = {
  'tr-ene27': 'TR', 'magic-feb27': 'MAG', 'temple-mar27': 'TMP', 'jb-mar27': 'OTC', 'gooc-abr27': 'GO', 'rpc30-abr27': '30',
}

export const MAX_PER_PURCHASE = 4
