import { EVENTS, type RpcEvent, type Tier } from '../data/events'
import { PAST_EVENTS, cumulativeAt, pastById } from '../data/pastEvents'
import { ALL_PURCHASES, AREAS, CHANNELS, PEOPLE, type Channel } from '../data/audience'
import { RRPP } from '../data/rrpp'
import { DAY } from './format'
import { rng } from './rand'
import type { Sale } from '../store/demo'
import { soldOf, revenueOf } from '../store/demo'
import { now as clock } from './clock'

/**
 * MÉTRICAS DEL BACKSTAGE — todo derivado de los datos de ejemplo + el store.
 * TODO PRODUCCIÓN: vistas materializadas en Supabase (ventas por día, por canal,
 * por RRPP) + eventos de analítica (visitas a ficha, checkout) para el embudo.
 */

export const capacityOf = (tiers: Tier[]) => tiers.reduce((a, t) => a + t.stock, 0)

export function kpis(ev: RpcEvent, tiers: Tier[], sales: Sale[]) {
  const sold = soldOf(tiers)
  const revenue = revenueOf(tiers)
  const last24 = sales.filter((s) => s.eventId === ev.id && s.ts > clock() - DAY).reduce((a, s) => a + s.qty, 0)
  return { sold, revenue, avg: sold ? revenue / sold : 0, pctCap: sold / ev.capacity, last24, capacity: ev.capacity }
}

export interface CurvePoint { d: number; label: string; actual?: number; prev?: number; forecast?: number }

/** Curva acumulada de esta edición vs. la anterior de la misma marca, + pronóstico. */
export function salesCurve(ev: RpcEvent, tiers: Tier[]) {
  const date = new Date(ev.date).getTime()
  const saleDays = Math.max(1, Math.round((date - new Date(ev.onSale).getTime()) / DAY))
  const nowD = Math.max(0, Math.round((date - clock()) / DAY))
  const soldNow = soldOf(tiers)
  const sellable = Math.min(ev.capacity, capacityOf(tiers))
  const prev = ev.prevEdition ? pastById(ev.prevEdition) : undefined
  const prevAt = (d: number) => (prev ? cumulativeAt(prev.sold, prev.saleDays, prev.curve, d) : 0)
  const elapsed = Math.max(1, saleDays - nowD)
  const actualAt = (d: number) => Math.round(soldNow * Math.pow(Math.max(0, saleDays - d) / elapsed, 1.25))
  const prevNow = prevAt(nowD)
  const maxD = Math.max(saleDays, prev?.saleDays ?? 0)
  const points: CurvePoint[] = []
  let soldOutDay: number | null = null
  for (let d = maxD; d >= 0; d--) {
    const p: CurvePoint = { d, label: d === 0 ? 'Día D' : `−${d}` }
    if (prev && d <= prev.saleDays) p.prev = prevAt(d)
    if (d >= nowD && d <= saleDays) p.actual = d === nowD ? soldNow : actualAt(d)
    if (d <= nowD) {
      const base = prevNow > 0 && prev ? soldNow * (prevAt(d) / prevNow) : soldNow + (soldNow / elapsed) * (nowD - d) * 1.4
      p.forecast = Math.min(sellable, Math.round(base))
      if (soldOutDay === null && p.forecast >= sellable) soldOutDay = d
    }
    points.push(p)
  }
  const vsPrev = prevNow > 0 ? soldNow / prevNow - 1 : null
  const week = soldNow - actualAt(nowD + 7)
  const rate = Math.max(1, week / 7)
  const g1 = tiers.find((t) => t.kind === 'general' && t.status === 'active')
  const daysToTier = g1 ? Math.max(0, Math.round((g1.stock - g1.sold) / (rate * 0.62))) : 0
  return {
    points, nowD, soldNow, prev, prevNow, vsPrev, rate, sellable,
    soldOutDate: soldOutDay !== null ? new Date(date - soldOutDay * DAY) : null,
    soldOutDay,
    tierDays: daysToTier,
    activeTier: g1,
  }
}

/** Embudo de los últimos 30 días (visitas estimadas a partir de las ventas). */
export function funnel(ev: RpcEvent, tiers: Tier[]) {
  const r = rng(ev.id.length * 97)
  const paid = Math.round(soldOf(tiers) * 0.55)
  const checkout = Math.round(paid / (0.58 + r.next() * 0.08))
  const ficha = Math.round(checkout / (0.17 + r.next() * 0.04))
  const visits = Math.round(ficha / (0.4 + r.next() * 0.06))
  const steps = [
    { k: 'Visitas al sitio', v: visits },
    { k: 'Abrieron la ficha', v: ficha },
    { k: 'Iniciaron checkout', v: checkout },
    { k: 'Pagaron', v: paid },
  ]
  let worst = 1
  let worstRate = 1
  for (let i = 1; i < steps.length; i++) {
    const rate = steps[i].v / steps[i - 1].v
    if (rate < worstRate) { worstRate = rate; worst = i }
  }
  return { steps, worst, worstRate }
}

/** Ventas por canal (UTM): público simulado + ventas en vivo de la demo. */
export function byChannel(eventId: string, sales: Sale[]) {
  const map = new Map<Channel, number>()
  for (const p of ALL_PURCHASES) if (p.eventId === eventId) map.set(p.channel, (map.get(p.channel) ?? 0) + p.qty)
  for (const s of sales) if (s.eventId === eventId && s.live) map.set(s.channel, (map.get(s.channel) ?? 0) + s.qty)
  const total = [...map.values()].reduce((a, b) => a + b, 0) || 1
  return CHANNELS.map((c) => ({ ...c, value: map.get(c.id) ?? 0, share: (map.get(c.id) ?? 0) / total }))
}

/** Ranking de RRPP (todas las fechas o una). */
export function rrppRanking(sales: Sale[], eventId?: string, avgPrice = 48_000) {
  const rows = RRPP.map((r) => {
    let qty = 0
    for (const p of ALL_PURCHASES) if (p.rrpp === r.code && (!eventId || p.eventId === eventId)) qty += p.qty
    let live = 0
    for (const s of sales) if (s.rrpp === r.code && (!eventId || s.eventId === eventId)) { qty += s.qty; if (s.live) live += s.qty }
    const revenue = qty * avgPrice
    return { ...r, qty, live, revenue, commissionArs: revenue * r.commission }
  })
  return rows.sort((a, b) => b.qty - a.qty)
}

/** Público por barrio para el mapa. */
export function byArea(eventId?: string) {
  const m = new Map<string, number>()
  for (const p of ALL_PURCHASES) if (!eventId || p.eventId === eventId) m.set(p.person.area, (m.get(p.person.area) ?? 0) + p.qty)
  return AREAS.map((a) => ({ ...a, value: m.get(a.name) ?? 0 })).filter((a) => a.value > 0).sort((a, b) => b.value - a.value)
}

/** Edades del público */
export function ageBuckets(eventId?: string) {
  const b = [['18–21', 18, 21], ['22–25', 22, 25], ['26–30', 26, 30], ['31–35', 31, 35], ['36–45', 36, 45], ['46+', 46, 99]] as const
  return b.map(([k, lo, hi]) => ({ k, v: ALL_PURCHASES.filter((p) => (!eventId || p.eventId === eventId) && p.person.age >= lo && p.person.age <= hi).length }))
}

/** Segmentos listos para campañas */
export function segments() {
  const now = clock()
  const trNotTemple = PEOPLE.filter((p) => p.brands.includes('trance') && !p.brands.includes('temple'))
  const dormant = PEOPLE.filter((p) => p.lastPurchase < now - 180 * DAY)
  const allAccess = PEOPLE.filter((p) => p.purchases.length > 0 && p.purchases.every((x) => x.kind === 'allaccess'))
  const founders = PEOPLE.filter((p) => p.editions.length >= 4)
  const magicNoTicket = PEOPLE.filter((p) => p.brands.includes('temple') && !p.purchases.some((x) => x.eventId === 'happy-new-year-2027-javier-bussola'))
  return [
    { id: 'tr-no-temple', name: 'Fue a Trance Resistance pero nunca a Psychedelic Temple', size: trNotTemple.length, idea: 'Cruzarlos a Temple con un set de muestra', brand: 'temple' as const },
    { id: 'dormant', name: 'No compra hace 6 meses', size: dormant.length, idea: '"Te extrañamos": preventa con precio de 1ª tanda', brand: 'rpc' as const },
    { id: 'all-access', name: 'Siempre compra All Access', size: allAccess.length, idea: 'Upgrade a Stage Boiler antes que nadie', brand: 'magic' as const },
    { id: 'temple-loyal', name: 'Fueron al Templo y todavía no compraron Año Nuevo', size: magicNoTicket.length, idea: 'Aviso: la 1ª tanda está por agotarse', brand: 'temple' as const },
    { id: 'core', name: 'Núcleo duro: 4 o más ediciones', size: founders.length, idea: 'Invitarlos a la preventa de Get Out of the City', brand: 'rpc' as const },
  ]
}

/** Carritos abandonados (ejemplo determinista por fecha) */
export function abandonedCarts(eventId: string) {
  const r = rng(eventId.length * 13 + 5)
  const names = PEOPLE.slice(0, 400)
  return Array.from({ length: 9 }, (_, i) => {
    const p = names[r.int(0, names.length - 1)]
    return {
      id: `${eventId}-cart-${i}`,
      name: p.name, area: p.area,
      tier: r.pick(['General · 1ª tanda', 'All Access · 1ª tanda', 'Stage Boiler']),
      qty: r.int(1, 4),
      minutes: [8, 23, 41, 66, 95, 140, 210, 380, 720][i],
      step: r.pick(['Datos de asistentes', 'Pago', 'Pago', 'Elegir tanda']),
    }
  })
}

/** Rentabilidad por marca (ediciones pasadas) */
export function profitByBrand() {
  const m = new Map<string, { income: number; costs: number; n: number }>()
  for (const p of PAST_EVENTS) {
    const inc = p.income.tickets + p.income.bar + p.income.sponsors
    const cost = Object.values(p.costs).reduce((a, b) => a + b, 0)
    const cur = m.get(p.brand) ?? { income: 0, costs: 0, n: 0 }
    m.set(p.brand, { income: cur.income + inc, costs: cur.costs + cost, n: cur.n + 1 })
  }
  return [...m.entries()].map(([brand, v]) => ({ brand, ...v, result: v.income - v.costs, margin: (v.income - v.costs) / v.income, perEdition: (v.income - v.costs) / v.n }))
}

/** Ingreso por hora en puerta (curva simulada + escaneos reales de la demo) */
export function doorCurve(sold: number, entered: number) {
  const hours = ['23:00', '00:00', '01:00', '02:00', '03:00', '04:00', '05:00', '06:00']
  const shape = [0.02, 0.12, 0.27, 0.24, 0.17, 0.1, 0.05, 0.03]
  const expected = sold * 0.95
  let cum = 0
  return hours.map((h, i) => {
    cum += shape[i] * expected
    const now = i <= 2
    return { h, esperado: Math.round(cum), real: now ? Math.round(Math.min(cum, entered + (i < 2 ? -(2 - i) * 90 : 0))) : undefined }
  })
}

export const allEvents = EVENTS
