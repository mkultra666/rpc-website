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
  { eventId: 'tr-ago26', costs: { venue: { budget: 4_200_000, real: 4_200_000 }, artists: { budget: 4_800_000, real: 5_100_000 }, sound: { budget: 4_200_000, real: 3_900_000 }, security: { budget: 3_000_000, real: 1_500_000 }, ads: { budget: 1_600_000, real: 1_350_000 }, staff: { budget: 2_600_000, real: 0 } }, bar: { budget: 15_000_000, real: 0 }, sponsors: { budget: 1_500_000, real: 1_200_000 } },
  { eventId: 'infected-ago26', costs: { venue: { budget: 11_500_000, real: 11_500_000 }, artists: { budget: 42_000_000, real: 42_000_000 }, sound: { budget: 5_900_000, real: 0 }, security: { budget: 3_900_000, real: 0 }, ads: { budget: 3_200_000, real: 1_100_000 }, staff: { budget: 3_500_000, real: 0 } }, bar: { budget: 19_000_000, real: 0 }, sponsors: { budget: 5_000_000, real: 2_500_000 } },
  { eventId: 'ace-oct26', costs: { venue: { budget: 11_200_000, real: 3_000_000 }, artists: { budget: 30_000_000, real: 15_000_000 }, sound: { budget: 7_000_000, real: 0 }, security: { budget: 4_300_000, real: 0 }, ads: { budget: 4_000_000, real: 600_000 }, staff: { budget: 3_800_000, real: 0 } }, bar: { budget: 21_000_000, real: 0 }, sponsors: { budget: 6_000_000, real: 0 } },
  { eventId: 'get-out-of-the-city-2027', costs: { venue: { budget: 14_000_000, real: 4_000_000 }, artists: { budget: 26_000_000, real: 8_000_000 }, sound: { budget: 9_500_000, real: 0 }, security: { budget: 6_200_000, real: 0 }, ads: { budget: 4_500_000, real: 900_000 }, staff: { budget: 5_000_000, real: 0 } }, bar: { budget: 30_000_000, real: 0 }, sponsors: { budget: 4_000_000, real: 0 } },
  { eventId: 'happy-new-year-2027-javier-bussola', costs: { venue: { budget: 9_800_000, real: 2_000_000 }, artists: { budget: 3_000_000, real: 0 }, sound: { budget: 5_400_000, real: 0 }, security: { budget: 3_800_000, real: 0 }, ads: { budget: 2_000_000, real: 400_000 }, staff: { budget: 3_400_000, real: 0 } }, bar: { budget: 18_000_000, real: 0 }, sponsors: { budget: 2_000_000, real: 0 } },
  { eventId: 'jb-sep26', costs: { venue: { budget: 9_800_000, real: 2_000_000 }, artists: { budget: 4_000_000, real: 0 }, sound: { budget: 5_400_000, real: 0 }, security: { budget: 3_400_000, real: 0 }, ads: { budget: 2_200_000, real: 300_000 }, staff: { budget: 3_100_000, real: 0 } }, bar: { budget: 16_000_000, real: 0 }, sponsors: { budget: 2_800_000, real: 0 } },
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
  { id: 'cerveceria', name: 'Cervecería Del Sur (ejemplo)', category: 'Bebidas', amount: 6_500_000, events: ['tr-ago26', 'infected-ago26'], activation: 'Barra propia + vasos reutilizables con logo', reach: 184_000, impressions: 612_000, scans: 1_840, photos: ['recap-magic.jpg', 'javi.jpg'] },
  { id: 'volt', name: 'Volt Energy (ejemplo)', category: 'Energizantes', amount: 3_800_000, events: ['ace-oct26'], activation: 'Sampling en la fila + zona de carga de celulares', reach: 121_000, impressions: 398_000, scans: 960, photos: ['INFECTED 2026.png'] },
  { id: 'pampa', name: 'Pampa Agua (ejemplo)', category: 'Hidratación', amount: 2_200_000, events: ['jb-sep26'], activation: 'Puntos de hidratación gratis', reach: 76_000, impressions: 210_000, scans: 410, photos: ['javicumple26-800x380jpg.jpg'] },
]

/** Gasto de barra promedio por persona, para proyectar */
export const BAR_PER_HEAD = 14_500
