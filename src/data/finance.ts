/**
 * FINANZAS — presupuesto vs. real de las próximas fechas y sponsors (ejemplo)
 * Los ingresos por entradas "reales" salen del store (vendidas × precio).
 * TODO PRODUCCIÓN: tabla `budget_lines` + conciliación con los pagos del
 * procesador (Mercado Pago) y la caja de barra.
 */

export type CostKey = 'venue' | 'artists' | 'sound' | 'security' | 'ads' | 'staff'

export const COST_LABELS: Record<CostKey, string> = {
  venue: 'Venue', artists: 'Artistas', sound: 'Sonido y luces', security: 'Seguridad', ads: 'Pauta', staff: 'Staff',
}

export interface Budget {
  eventId: string
  costs: Record<CostKey, { budget: number; real: number }>
  bar: { budget: number; real: number }
  sponsors: { budget: number; real: number }
}

export const BUDGETS: Budget[] = [
  { eventId: 'get-out-of-the-city-2027', costs: { venue: { budget: 14_000_000, real: 4_000_000 }, artists: { budget: 26_000_000, real: 8_000_000 }, sound: { budget: 9_500_000, real: 0 }, security: { budget: 6_200_000, real: 0 }, ads: { budget: 4_500_000, real: 900_000 }, staff: { budget: 5_000_000, real: 0 } }, bar: { budget: 30_000_000, real: 0 }, sponsors: { budget: 4_000_000, real: 0 } },
  { eventId: 'happy-new-year-2027-javier-bussola', costs: { venue: { budget: 9_800_000, real: 2_000_000 }, artists: { budget: 3_000_000, real: 0 }, sound: { budget: 5_400_000, real: 0 }, security: { budget: 3_800_000, real: 0 }, ads: { budget: 2_000_000, real: 400_000 }, staff: { budget: 3_400_000, real: 0 } }, bar: { budget: 18_000_000, real: 0 }, sponsors: { budget: 2_000_000, real: 0 } },
]

export interface Sponsor {
  id: string
  name: string
  category: string
  amount: number
  events: string[]
  activation: string
  reach: number
  impressions: number
  scans: number
  photos: string[]
}

export const SPONSORS: Sponsor[] = [
  { id: 'cerveceria', name: 'Cervecería Del Sur (ejemplo)', category: 'Bebidas', amount: 6_500_000, events: ['happy-new-year-2027-javier-bussola', 'get-out-of-the-city-2027'], activation: 'Barra propia + vasos reutilizables con logo', reach: 184_000, impressions: 612_000, scans: 1_840, photos: ['recap-magic.jpg', 'javi.jpg'] },
  { id: 'volt', name: 'Volt Energy (ejemplo)', category: 'Energizantes', amount: 3_800_000, events: ['get-out-of-the-city-2027'], activation: 'Sampling en la fila + zona de carga de celulares', reach: 121_000, impressions: 398_000, scans: 960, photos: ['INFECTED 2026.png'] },
  { id: 'pampa', name: 'Pampa Agua (ejemplo)', category: 'Hidratación', amount: 2_200_000, events: ['happy-new-year-2027-javier-bussola'], activation: 'Puntos de hidratación gratis', reach: 76_000, impressions: 210_000, scans: 410, photos: ['javicumple26-800x380jpg.jpg'] },
]

/** Gasto de barra promedio por persona, para proyectar */
export const BAR_PER_HEAD = 14_500
