/**
 * RRPP — 6 relacionistas públicos de ejemplo (nombres ficticios).
 * Cada uno tiene su link, su código y su comisión.
 * Las ventas salen del público simulado (canal "rrpp") + las ventas en vivo.
 * TODO PRODUCCIÓN: tabla `rrpp` + `orders.rrpp_code`; liquidación mensual desde Finanzas.
 */
export interface Rrpp { code: string; name: string; handle: string; commission: number; avatarHue: number; joined: string }

export const RRPP: Rrpp[] = [
  { code: 'DEY10', name: 'Dey Morales', handle: '@dey.rpc', commission: 0.08, avatarHue: 320, joined: '2019' },
  { code: 'FLOR', name: 'Flor Quiroga', handle: '@flor.rpc', commission: 0.08, avatarHue: 40, joined: '2021' },
  { code: 'MICA', name: 'Mica Salvatierra', handle: '@mica.rpc', commission: 0.07, avatarHue: 190, joined: '2022' },
  { code: 'MAXI', name: 'Maxi Ledesma', handle: '@maxi.rpc', commission: 0.07, avatarHue: 95, joined: '2023' },
  { code: 'AGUS', name: 'Agus Peralta', handle: '@agus.rpc', commission: 0.06, avatarHue: 260, joined: '2024' },
  { code: 'SABRI', name: 'Sabri Ocampo', handle: '@sabri.rpc', commission: 0.06, avatarHue: 10, joined: '2025' },
]

export const rrppLink = (code: string, eventId: string) => `rpc.ar/e/${eventId}?r=${code.toLowerCase()}`
