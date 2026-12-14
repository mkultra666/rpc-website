import { now as clock } from './clock'
export const money = (n: number) => '$' + Math.round(n).toLocaleString('es-AR')

/** $1,2 M · $850 k — para KPIs */
export function moneyShort(n: number): string {
  const a = Math.abs(n)
  if (a >= 1_000_000) return (n < 0 ? '-' : '') + '$' + (a / 1_000_000).toLocaleString('es-AR', { maximumFractionDigits: 1 }) + ' M'
  if (a >= 1_000) return (n < 0 ? '-' : '') + '$' + Math.round(a / 1_000).toLocaleString('es-AR') + ' k'
  return money(n)
}

export const num = (n: number) => Math.round(n).toLocaleString('es-AR')
export const pct = (n: number, digits = 0) => (n * 100).toLocaleString('es-AR', { maximumFractionDigits: digits }) + '%'

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const DIAS_L = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MESES_L = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export const shortDate = (d: Date) => `${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()]}`
export const longDate = (d: Date) => `${DIAS_L[d.getDay()]} ${d.getDate()} de ${MESES_L[d.getMonth()]} de ${d.getFullYear()}`
export const dayMonth = (d: Date) => `${d.getDate()} ${MESES[d.getMonth()]}`
export const monthName = (m: number) => MESES_L[m]
export const monthShort = (m: number) => MESES[m]
export const hhmm = (d: Date) => d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })

export const DAY = 86_400_000
export const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY)

export function timeAgo(ts: number): string {
  const s = Math.max(1, Math.round((clock() - ts) / 1000))
  if (s < 60) return `hace ${s} s`
  const m = Math.round(s / 60)
  if (m < 60) return `hace ${m} min`
  const h = Math.round(m / 60)
  if (h < 24) return `hace ${h} h`
  return `hace ${Math.round(h / 24)} d`
}

export function waLink(text: string, phone = ''): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
}
