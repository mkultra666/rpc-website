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
