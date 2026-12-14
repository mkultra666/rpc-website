import { rng } from '../lib/rand'
import type { BrandSlug } from './brands'
import { EVENTS, type TierKind } from './events'
import { PAST_EVENTS } from './pastEvents'
import { now as clock } from '../lib/clock'

/**
 * PÚBLICO SIMULADO — ~2.000 compradores ficticios
 * ------------------------------------------------
 * Se generan con una semilla fija, así que siempre son los mismos.
 * No se guardan: se derivan al cargar la página. Alimentan el mapa,
 * los canales de origen, las edades y los segmentos del backstage.
 *
 * TODO PRODUCCIÓN: vista `buyers` en Supabase (compras + perfil), con UTM
 * guardado en cada orden.
 */

export type Channel = 'instagram' | 'historias' | 'tiktok' | 'rrpp' | 'qr' | 'directo'

/** Colores validados para fondo oscuro (paleta de referencia de dataviz, orden fijo) */
export const CHANNELS: { id: Channel; label: string; color: string }[] = [
  { id: 'instagram', label: 'Instagram · feed', color: '#338ced' },
  { id: 'historias', label: 'Historias', color: '#e76624' },
  { id: 'tiktok', label: 'TikTok', color: '#00a888' },
  { id: 'rrpp', label: 'RRPP', color: '#d28e05' },
  { id: 'qr', label: 'Flyer QR', color: '#e24d8b' },
  { id: 'directo', label: 'Directo', color: '#0aac23' },
]

export interface Area { name: string; zone: 'CABA' | 'GBA' | 'Interior'; lat: number; lon: number; w: number }

/** Barrios y localidades con su peso relativo en el público (lat/lon reales aproximadas) */
export const AREAS: Area[] = [
  { name: 'Palermo', zone: 'CABA', lat: -34.578, lon: -58.425, w: 15 },
  { name: 'Villa Crespo', zone: 'CABA', lat: -34.599, lon: -58.438, w: 9 },
  { name: 'Belgrano', zone: 'CABA', lat: -34.562, lon: -58.456, w: 8 },
  { name: 'Caballito', zone: 'CABA', lat: -34.618, lon: -58.441, w: 8 },
  { name: 'Almagro', zone: 'CABA', lat: -34.609, lon: -58.421, w: 6 },
  { name: 'Colegiales', zone: 'CABA', lat: -34.574, lon: -58.450, w: 5 },
  { name: 'Recoleta', zone: 'CABA', lat: -34.588, lon: -58.397, w: 5 },
  { name: 'Villa Urquiza', zone: 'CABA', lat: -34.572, lon: -58.488, w: 5 },
  { name: 'Núñez', zone: 'CABA', lat: -34.545, lon: -58.463, w: 4 },
  { name: 'Chacarita', zone: 'CABA', lat: -34.585, lon: -58.454, w: 3 },
  { name: 'San Telmo', zone: 'CABA', lat: -34.621, lon: -58.373, w: 3 },
  { name: 'Boedo', zone: 'CABA', lat: -34.630, lon: -58.418, w: 2 },
  { name: 'Flores', zone: 'CABA', lat: -34.629, lon: -58.463, w: 3 },
  { name: 'Villa Devoto', zone: 'CABA', lat: -34.600, lon: -58.513, w: 2 },
  { name: 'Balvanera', zone: 'CABA', lat: -34.609, lon: -58.403, w: 2 },
  { name: 'Saavedra', zone: 'CABA', lat: -34.554, lon: -58.486, w: 2 },
  { name: 'Barracas', zone: 'CABA', lat: -34.645, lon: -58.383, w: 1 },
  { name: 'Vicente López', zone: 'GBA', lat: -34.527, lon: -58.479, w: 5 },
  { name: 'Olivos', zone: 'GBA', lat: -34.509, lon: -58.492, w: 3 },
  { name: 'San Isidro', zone: 'GBA', lat: -34.471, lon: -58.527, w: 4 },
  { name: 'Tigre', zone: 'GBA', lat: -34.426, lon: -58.580, w: 3 },
  { name: 'San Martín', zone: 'GBA', lat: -34.574, lon: -58.537, w: 2 },
  { name: 'Hurlingham', zone: 'GBA', lat: -34.588, lon: -58.639, w: 1 },
  { name: 'Ramos Mejía', zone: 'GBA', lat: -34.640, lon: -58.565, w: 3 },
  { name: 'Morón', zone: 'GBA', lat: -34.653, lon: -58.619, w: 2 },
  { name: 'Avellaneda', zone: 'GBA', lat: -34.662, lon: -58.365, w: 2 },
  { name: 'Lanús', zone: 'GBA', lat: -34.706, lon: -58.392, w: 2 },
  { name: 'Lomas de Zamora', zone: 'GBA', lat: -34.761, lon: -58.406, w: 2 },
  { name: 'Quilmes', zone: 'GBA', lat: -34.724, lon: -58.254, w: 2 },
  { name: 'La Plata', zone: 'Interior', lat: -34.921, lon: -57.954, w: 2 },
  { name: 'Rosario', zone: 'Interior', lat: -32.944, lon: -60.650, w: 2 },
  { name: 'Córdoba', zone: 'Interior', lat: -31.420, lon: -64.188, w: 1 },
  { name: 'Mar del Plata', zone: 'Interior', lat: -38.005, lon: -57.542, w: 1 },
  { name: 'Montevideo (UY)', zone: 'Interior', lat: -34.901, lon: -56.164, w: 1 },
]

const FIRST = ['Sofía', 'Martina', 'Valentina', 'Camila', 'Lucía', 'Julieta', 'Agustina', 'Florencia', 'Micaela', 'Rocío', 'Abril', 'Delfina', 'Paula', 'Carla', 'Lara',
  'Mateo', 'Tomás', 'Santiago', 'Nicolás', 'Lucas', 'Joaquín', 'Facundo', 'Franco', 'Ignacio', 'Matías', 'Gonzalo', 'Federico', 'Bruno', 'Ezequiel', 'Leandro', 'Ramiro', 'Ian', 'Dante', 'Emilia', 'Noa']
const LAST = ['González', 'Rodríguez', 'Fernández', 'López', 'Martínez', 'García', 'Pérez', 'Romero', 'Sosa', 'Álvarez', 'Torres', 'Ruiz', 'Ramírez', 'Flores', 'Acosta',
  'Benítez', 'Medina', 'Herrera', 'Suárez', 'Aguirre', 'Giménez', 'Molina', 'Castro', 'Ortiz', 'Silva', 'Rossi', 'Ferrari', 'Bianchi', 'Iglesias', 'Vázquez']

export interface Purchase { eventId: string; kind: TierKind; qty: number; ts: number; channel: Channel; rrpp?: string }

export interface Person {
  id: string
  name: string
  area: string
  zone: Area['zone']
  age: number
  editions: string[]
  brands: BrandSlug[]
  purchases: Purchase[]
  lastPurchase: number
}

export const RRPP_CODES = ['DEY10', 'FLOR', 'MICA', 'MAXI', 'AGUS', 'SABRI']

function build(): Person[] {
  const r = rng(1996)
  const now = clock()
  const out: Person[] = []
  const areaPairs = AREAS.map((a) => [a, a.w] as const)
  const brandWeight: Record<BrandSlug, number> = { temple: 30, magic: 26, trance: 20, jb: 16, gooc: 10, rpc: 0 }

  for (let i = 0; i < 2000; i++) {
    const area = r.weighted(areaPairs)
    const age = Math.min(58, Math.max(18, Math.round(19 + Math.pow(r.next(), 1.9) * 34)))
    const nEd = r.weighted([[0, 22], [1, 30], [2, 20], [3, 13], [4, 8], [5, 5], [7, 2]] as const)
    const editions = new Set<string>()
    for (let k = 0; k < nEd; k++) {
      const pe = r.weighted(PAST_EVENTS.map((p) => [p, brandWeight[p.brand] * (p.attendance / 1000)] as const))
      editions.add(pe.id)
    }
    const eds = [...editions]
    const brands = [...new Set(eds.map((id) => PAST_EVENTS.find((p) => p.id === id)!.brand))]

    // canal: los más jóvenes llegan más por TikTok e historias
    const channel = r.weighted<Channel>([
      ['instagram', 26], ['historias', age < 26 ? 26 : 16], ['tiktok', age < 25 ? 18 : 4],
      ['rrpp', 20], ['qr', 6], ['directo', age > 35 ? 18 : 8],
    ])

    const purchases: Purchase[] = []
    let last = 0
    // compras en fechas pasadas (solo para "última compra")
    for (const id of eds) {
      const pe = PAST_EVENTS.find((p) => p.id === id)!
      const ts = new Date(pe.date).getTime() - r.int(2, 40) * 86400000
      if (ts > last) last = ts
    }
    // compras en las próximas fechas
    if (r.chance(0.5)) {
      const ev = r.weighted(EVENTS.map((e) => [e, e.tiers.reduce((s, t) => s + t.sold, 0)] as const))
      const start = new Date(ev.onSale).getTime()
      const ts = start + Math.pow(r.next(), 0.8) * (now - start)
      const allAccessLover = age > 30 && r.chance(0.5)
      const kind = r.weighted<TierKind>([['general', allAccessLover ? 15 : 62], ['allaccess', allAccessLover ? 60 : 24], ['boiler', 10], ...(ev.collectible ? [['collect', 14] as const] : [])])
      purchases.push({
        eventId: ev.id, kind, qty: r.weighted([[1, 34], [2, 42], [3, 12], [4, 12]] as const), ts, channel,
        rrpp: channel === 'rrpp' ? r.pick(RRPP_CODES) : undefined,
      })
      if (ts > last) last = ts
    }

    out.push({
      id: 'p' + i,
      name: `${r.pick(FIRST)} ${r.pick(LAST)}`,
      area: area.name, zone: area.zone, age,
      editions: eds, brands, purchases,
      lastPurchase: last || now - r.int(200, 900) * 86400000,
    })
  }
  return out
}

export const PEOPLE: Person[] = build()

export const ALL_PURCHASES: (Purchase & { person: Person })[] = PEOPLE.flatMap((p) => p.purchases.map((pu) => ({ ...pu, person: p })))

/** Barrios de donde salen las compras en vivo simuladas ("Alguien de Palermo…") */
export const LIVE_AREAS = AREAS.filter((a) => a.zone !== 'Interior').flatMap((a) => Array(a.w).fill(a.name)) as string[]
