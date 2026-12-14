import { PEOPLE, type Person } from './audience'
import { RAVER, STAMPS } from './raver'

/**
 * LA NOCHE EN VIVO — premios y avisos que se mandan durante la fiesta
 * al celular de los que ya pasaron por la puerta.
 * Textos y premios de ejemplo: cambialos acá.
 * TODO PRODUCCIÓN: los "adentro" salen de los escaneos de puerta (tabla
 * `door_scans`) cruzados con quién activó las notificaciones.
 */

/** Gente que ya estaba adentro al abrir la demo (la misma base que Puerta) */
export const DOOR_BASE_IN = 418

export interface Prize { id: string; item: string; emoji: string; where: string; title: string; body: string }

export const PRIZES: Prize[] = [
  { id: 'birra', item: 'Una cerveza', emoji: '🍺', where: 'Canjeala en cualquier barra antes de las 6', title: '¡Te ganaste una cerveza!', body: 'Saliste sorteado/a entre los {n} fieles de RPC que están en la pista. Mostrá el QR en la barra 🍺' },
  { id: 'trago', item: 'Un trago', emoji: '🍹', where: 'Barra del Stage Boiler, antes de las 5', title: '¡Trago de regalo!', body: 'Ganaste un trago entre los {n} fieles de RPC que están adentro. El QR está en tu app 🍹' },
  { id: 'agua', item: 'Agua + fruta', emoji: '💧', where: 'Cualquier barra, toda la noche', title: 'Hidratate por nosotros', body: 'Te ganaste agua y fruta. Saliste entre los {n} fieles de RPC de esta noche 💧' },
  { id: 'remera', item: 'Remera 30 años', emoji: '👕', where: 'Stand de merch, al lado del guardarropa', title: '¡Ganaste la remera de los 30 años!', body: 'Saliste sorteado/a entre los {n} fieles de RPC. Pasá por el stand de merch con el QR 👕' },
  { id: 'upgrade', item: 'Pase al Stage Boiler', emoji: '🔥', where: 'Mostralo en la entrada del Boiler', title: 'Upgrade: pasás al Boiler', body: 'Saliste sorteado/a entre los {n} fieles de RPC. Tu entrada ahora tiene acceso al Stage Boiler 🔥' },
]

export interface Pool { id: string; label: string; hint: string }

export const POOLS: Pool[] = [
  { id: 'fieles', label: 'Los 25 más fieles adentro', hint: 'Los que más fiestas de RPC tienen en el pasaporte' },
  { id: 'todos', label: 'Todos los que están adentro', hint: 'Cualquiera que ya pasó por la puerta' },
  { id: 'nuevos', label: 'Primera vez en RPC', hint: 'Para darles la bienvenida' },
  { id: 'cumple', label: 'Cumplen años esta semana', hint: 'Un mimo en su noche' },
]

/** Avisos rápidos para todos los que están adentro */
export const QUICK_NOTICES = [
  { id: 'agua', title: '💧 Agua gratis en la barra 2', body: 'Durante los próximos 20 minutos. Hidratate y seguimos.' },
  { id: 'set', title: '⏰ En 10 minutos arranca el closing', body: 'Emiliano Pavón en el main. Acercate.' },
  { id: 'combi', title: '🚐 Última combi a Palermo: 6:30', body: 'Sale de la puerta de Groove. Sin cargo para la tribu.' },
  { id: 'perdidos', title: '🔎 ¿Perdiste algo?', body: 'Objetos perdidos en el guardarropa. Traé tu QR.' },
]

const MARTINA_EDITIONS = STAMPS.length + 1

/** Los más fieles entre los que ya entraron (Martina siempre está: tiene 11 sellos). */
export function loyalInside(inside: number, n = 25): { name: string; editions: number; isDemo?: boolean }[] {
  const present: Person[] = PEOPLE.slice(0, Math.min(PEOPLE.length, inside))
  const top = [...present].sort((a, b) => b.editions.length - a.editions.length).slice(0, n - 1)
  return [{ name: RAVER.name, editions: MARTINA_EDITIONS, isDemo: true }, ...top.map((p) => ({ name: p.name, editions: Math.max(3, p.editions.length + 3) }))]
}

export function poolSize(pool: string, inside: number) {
  if (pool === 'fieles') return Math.min(25, inside)
  if (pool === 'nuevos') return Math.round(inside * 0.22)
  if (pool === 'cumple') return Math.max(3, Math.round(inside * 0.019))
  return inside
}

export const prizeCode = () => 'PRZ-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 5).toUpperCase()
