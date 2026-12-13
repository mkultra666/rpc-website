import type { BrandSlug } from './brands'

/**
 * EDICIONES ANTERIORES — datos de ejemplo (2023–2026)
 * ----------------------------------------------------
 * Alimentan el archivo, las comparaciones "vs. la edición anterior",
 * la rentabilidad por marca y el pasaporte del raver.
 * Las cuatro de 2026 son las fechas que estaban en la V4.
 *
 * TODO PRODUCCIÓN: se arman solas al cerrar cada evento (ventas + puerta + finanzas).
 */

export interface PastEvent {
  id: string
  brand: BrandSlug
  name: string
  sub: string
  date: string
  venue: string
  capacity: number
  attendance: number
  /** entradas vendidas (la asistencia real siempre es un poco menor) */
  sold: number
  /** días antes de la fecha en que se abrió la venta */
  saleDays: number
  /** forma de la curva de ventas: < 1 vende temprano, > 1 vende sobre la hora */
  curve: number
  income: { tickets: number; bar: number; sponsors: number }
  costs: { venue: number; artists: number; sound: number; security: number; ads: number; staff: number }
  art?: string
  highlight: string
}

export const PAST_EVENTS: PastEvent[] = [
  {
    id: 'past-gooc-23', brand: 'gooc', name: 'Get Out of the City', sub: 'Open Air · Verano', date: '2023-02-18T16:00:00-03:00',
    venue: 'Quinta en Cañuelas', capacity: 900, attendance: 702, sold: 731, saleDays: 45, curve: 1.6,
    income: { tickets: 21_900_000, bar: 8_400_000, sponsors: 1_500_000 },
    costs: { venue: 5_200_000, artists: 7_100_000, sound: 3_900_000, security: 2_300_000, ads: 1_400_000, staff: 2_100_000 },
    highlight: 'Primera edición post pandemia al aire libre',
  },
  {
    id: 'past-temple-23', brand: 'temple', name: 'Psychedelic Temple', sub: 'Winter Ritual', date: '2023-07-15T23:59:00-03:00',
    venue: 'Groove', capacity: 1500, attendance: 1218, sold: 1262, saleDays: 60, curve: 1.2,
    income: { tickets: 38_700_000, bar: 14_100_000, sponsors: 2_500_000 },
    costs: { venue: 8_500_000, artists: 16_400_000, sound: 4_700_000, security: 3_100_000, ads: 2_300_000, staff: 2_800_000 },
    highlight: 'Headliner internacional con sold out de All Access',
  },
  {
    id: 'past-magic-24', brand: 'magic', name: 'Magic', sub: 'Edición Primavera', date: '2024-10-12T23:59:00-03:00',
    venue: 'Groove', capacity: 1500, attendance: 1067, sold: 1104, saleDays: 60, curve: 1.3,
    income: { tickets: 41_200_000, bar: 15_900_000, sponsors: 3_000_000 },
    costs: { venue: 9_200_000, artists: 12_800_000, sound: 5_100_000, security: 3_300_000, ads: 2_600_000, staff: 3_000_000 },
    highlight: 'Volvió el formato de pista única',
  },
  {
    id: 'past-gooc-25', brand: 'gooc', name: 'Get Out of the City', sub: 'Open Air · Otoño', date: '2025-03-22T16:00:00-03:00',
    venue: 'Estancia en Capilla del Señor', capacity: 1200, attendance: 884, sold: 921, saleDays: 50, curve: 1.5,
    income: { tickets: 36_800_000, bar: 13_200_000, sponsors: 4_200_000 },
    costs: { venue: 8_800_000, artists: 11_900_000, sound: 6_400_000, security: 3_900_000, ads: 2_900_000, staff: 3_600_000 },
    highlight: 'Amanecer con 600 personas todavía en la pista',
  },
  {
    id: 'past-tr-25', brand: 'trance', name: 'Trance Resistance', sub: 'Vol. 3', date: '2025-06-28T23:59:00-03:00',
    venue: 'Uniclub', capacity: 800, attendance: 655, sold: 672, saleDays: 30, curve: 1.8,
    income: { tickets: 8_100_000, bar: 9_800_000, sponsors: 600_000 },
    costs: { venue: 3_900_000, artists: 3_200_000, sound: 2_100_000, security: 1_600_000, ads: 900_000, staff: 1_300_000 },
    highlight: 'Free hasta las 02:00: pista llena a la 01:15',
  },
  {
    id: 'past-magic-25', brand: 'magic', name: 'Magic', sub: '25 años de Magic', date: '2025-11-29T23:59:00-03:00',
    venue: 'Groove', capacity: 1500, attendance: 1342, sold: 1388, saleDays: 75, curve: 1.15,
    income: { tickets: 56_300_000, bar: 19_700_000, sponsors: 5_500_000 },
    costs: { venue: 10_400_000, artists: 15_200_000, sound: 5_800_000, security: 3_900_000, ads: 3_400_000, staff: 3_500_000 },
    art: 'recap-magic.jpg',
    highlight: 'La mejor Magic de la historia en asistencia',
  },
  {
    id: 'past-temple-im', brand: 'temple', name: 'Infected Mushroom', sub: 'Live Band & DJ Set', date: '2026-08-22T23:59:00-03:00',
    venue: 'Groove', capacity: 1500, attendance: 1471, sold: 1500, saleDays: 90, curve: 0.9,
    income: { tickets: 84_000_000, bar: 22_600_000, sponsors: 7_000_000 },
    costs: { venue: 11_500_000, artists: 46_000_000, sound: 7_900_000, security: 4_600_000, ads: 4_800_000, staff: 4_100_000 },
    art: 'INFECTED 2026.png',
    highlight: 'SOLD OUT a 9 días de la fecha',
  },
  {
    id: 'past-tr-26', brand: 'trance', name: 'Trance Resistance', sub: 'All Night Long', date: '2026-08-29T23:59:00-03:00',
    venue: 'Uniclub', capacity: 800, attendance: 761, sold: 778, saleDays: 40, curve: 1.6,
    income: { tickets: 9_300_000, bar: 11_200_000, sponsors: 900_000 },
    costs: { venue: 4_300_000, artists: 3_900_000, sound: 2_400_000, security: 1_800_000, ads: 1_100_000, staff: 1_500_000 },
    art: 'trance resistance emi korro FEED.png',
    highlight: 'Emiliano Pavón y Korrosiv, seis horas y media',
  },
  {
    id: 'past-jb-26', brand: 'jb', name: 'Javier Bússola', sub: 'Birthday · Boiler Edition', date: '2026-09-05T23:59:00-03:00',
    venue: 'Groove', capacity: 1500, attendance: 1012, sold: 1060, saleDays: 45, curve: 1.4,
    income: { tickets: 27_500_000, bar: 16_100_000, sponsors: 2_800_000 },
    costs: { venue: 9_800_000, artists: 6_000_000, sound: 5_400_000, security: 3_400_000, ads: 2_200_000, staff: 3_100_000 },
    art: 'javicumple26-posteo.jpg',
    highlight: 'Dos noches, una entrada',
  },
  {
    id: 'past-temple-ace', brand: 'temple', name: 'Ace Ventura', sub: 'Open to Close', date: '2026-10-03T23:59:00-03:00',
    venue: 'Groove', capacity: 1500, attendance: 1389, sold: 1431, saleDays: 70, curve: 1.05,
    income: { tickets: 71_800_000, bar: 20_900_000, sponsors: 6_200_000 },
    costs: { venue: 11_200_000, artists: 34_500_000, sound: 7_200_000, security: 4_300_000, ads: 4_100_000, staff: 3_900_000 },
    art: 'Ace26Posteo.jpg',
    highlight: 'Primer Open to Close internacional del Templo',
  },
]

export const pastById = (id: string) => PAST_EVENTS.find((p) => p.id === id)

export const totalIncome = (p: PastEvent) => p.income.tickets + p.income.bar + p.income.sponsors
export const totalCosts = (p: PastEvent) => Object.values(p.costs).reduce((a, b) => a + b, 0)
export const result = (p: PastEvent) => totalIncome(p) - totalCosts(p)

/**
 * Curva de ventas acumulada: cuántas entradas se habían vendido
 * `daysBefore` días antes de la fecha. Forma de potencia: con curve > 1
 * la mayor parte de las ventas llega en los últimos días.
 */
export function cumulativeAt(total: number, saleDays: number, curve: number, daysBefore: number): number {
  if (daysBefore >= saleDays) return 0
  if (daysBefore <= 0) return total
  const x = 1 - daysBefore / saleDays
  return Math.round(total * Math.pow(x, curve))
}
