/** Real event. Flyer supplied by RPC; schedule/artists verified on CentralTicket, 2026-12-15.
 * Kept separate from the simulated inventory, checkout and demo clock.
 */
export const GET_OUT_2027 = {
  route: '/evento/get-out-of-the-city-2027',
  tickets: 'https://centralticket.net/event/getoutofthecityfestival',
  maps: 'https://www.google.com/maps/search/?api=1&query=-35.0780044%2C-58.5667244',
  dates: '20 & 21 de febrero de 2027',
  venue: 'Estancia Shibumi',
  address: 'Ruta 6 km 74 · San Vicente · Buenos Aires',
  startsAt: '2027-02-20T14:00:00-03:00',
  endsAt: '2027-02-21T08:00:00-03:00',
} as const

/** Entradas publicadas en CentralTicket (leído el 2026-12-15). Precio por entrada, sin el service charge de la ticketera.
 * Si cambian las tandas, actualizar acá: alimenta la landing y la fecha en la agenda y en Ventas. */
export const GET_OUT_TICKETS = [
  { id: 'pre-gral', name: 'Preventa · Entrada general', price: 60000, kind: 'entrada' as const },
  { id: 'pre-tr-13', name: 'Preventa · General + traslado 13 h', price: 90000, kind: 'traslado' as const, desc: 'Ida y vuelta · sale 13:00' },
  { id: 'pre-tr-16', name: 'Preventa · General + traslado 16 h', price: 90000, kind: 'traslado' as const, desc: 'Ida y vuelta · sale 16:00' },
  { id: 'pre-tr-20', name: 'Preventa · General + traslado 20 h', price: 90000, kind: 'traslado' as const, desc: 'Ida y vuelta · sale 20:00' },
  { id: 'pre-tr-lp', name: 'Preventa · General + traslado La Plata', price: 90000, kind: 'traslado' as const, desc: 'Ida y vuelta desde La Plata' },
  { id: 'parking', name: 'Estacionamiento', price: 20000, kind: 'extra' as const, desc: 'Por auto' },
]
export const GET_OUT_PRICES_CHECKED = '15/12/2026'

/** RRPP oficiales, tal como los publicó RPC en Instagram (2026-12-15).
 * Comprando con ellos no se paga service charge. wa = número argentino para wa.me (54 9 + área + número). */
export const GET_OUT_RRPP = [
  { name: 'Dey', phone: '11 2673-5220' },
  { name: 'Flor', phone: '11 3799-3567' },
  { name: 'Caro', phone: '11 2263-1269' },
  { name: 'Mica Godoy', phone: '11 6647-4073' },
  { name: 'Max', phone: '11 4448-9969' },
  { name: 'Agustina', phone: '11 7015-8239' },
  { name: 'Sabrina', phone: '11 2508-2508' },
  { name: 'Daiu', phone: '11 3611-8660' },
].map((r) => ({ ...r, wa: `https://wa.me/549${r.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`¡Hola ${r.name.split(' ')[0]}! Quiero entradas para Get Out of the City, 20 y 21 de febrero en Estancia Shibumi.`)}` }))
