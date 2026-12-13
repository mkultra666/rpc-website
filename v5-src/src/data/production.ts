import type { Role } from './admins'
import type { BrandSlug } from './brands'
import { EVENTS } from './events'
import { rng } from '../lib/rand'

/**
 * PRODUCCIÓN — checklist, booking, staff, bitácora y bóveda (ejemplo)
 * TODO PRODUCCIÓN: tablas `tasks`, `bookings`, `staff_shifts`, `logbook` y
 * Supabase Storage para la bóveda. Avisos por WhatsApp Business API.
 */

export type TaskStatus = 'pendiente' | 'en-curso' | 'hecho'

export interface TaskTemplate { key: string; title: string; area: string; offset: number; owner: Role }

/** Plantilla de −60 a −1 días. `offset` = días antes de la fecha. */
export const CHECKLIST: TaskTemplate[] = [
  { key: 'venue', title: 'Confirmar venue y seña', area: 'Venue', offset: 60, owner: 'direccion' },
  { key: 'booking', title: 'Cerrar booking de artistas', area: 'Booking', offset: 55, owner: 'direccion' },
  { key: 'contrato', title: 'Firmar contratos', area: 'Legal', offset: 50, owner: 'finanzas' },
  { key: 'rider', title: 'Recibir rider técnico y de hospitalidad', area: 'Booking', offset: 45, owner: 'produccion' },
  { key: 'flyer', title: 'Flyer y piezas de lanzamiento', area: 'Comunicación', offset: 35, owner: 'comunicacion' },
  { key: 'preventa', title: 'Abrir preventa', area: 'Ventas', offset: 30, owner: 'finanzas' },
  { key: 'prensa', title: 'Gacetilla y envío a prensa', area: 'Comunicación', offset: 21, owner: 'comunicacion' },
  { key: 'seguridad', title: 'Contratar seguridad y médicos', area: 'Operación', offset: 14, owner: 'produccion' },
  { key: 'habilitaciones', title: 'Habilitaciones y seguros', area: 'Legal', offset: 10, owner: 'direccion' },
  { key: 'sonido', title: 'Prueba de sonido y line check', area: 'Técnica', offset: 7, owner: 'produccion' },
  { key: 'luces', title: 'Diseño de luces y visuales', area: 'Técnica', offset: 7, owner: 'produccion' },
  { key: 'barra', title: 'Stock de barra y precios', area: 'Operación', offset: 5, owner: 'finanzas' },
  { key: 'staff', title: 'Grilla de staff confirmada', area: 'Operación', offset: 3, owner: 'produccion' },
  { key: 'timetable', title: 'Publicar timetable', area: 'Comunicación', offset: 2, owner: 'comunicacion' },
]

export interface Task extends TaskTemplate { id: string; eventId: string; due: string; status: TaskStatus }

/** Arma las tareas de un evento: lo que ya venció casi siempre está hecho, salvo algunas atrasadas. */
export function tasksFor(eventId: string, dateIso: string, seed = 7): Task[] {
  const r = rng(seed + eventId.length * 31)
  const d = new Date(dateIso).getTime()
  const now = Date.now()
  return CHECKLIST.map((t) => {
    const due = d - t.offset * 86400000
    const daysLeft = (due - now) / 86400000
    let status: TaskStatus = 'pendiente'
    if (daysLeft < -3) status = r.chance(0.82) ? 'hecho' : 'en-curso'
    else if (daysLeft < 0) status = r.chance(0.5) ? 'hecho' : 'pendiente'
    else if (daysLeft < 12) status = r.chance(0.45) ? 'en-curso' : 'pendiente'
    return { ...t, id: `${eventId}-${t.key}`, eventId, due: new Date(due).toISOString(), status }
  })
}

export const INITIAL_TASKS: Task[] = EVENTS.flatMap((e, i) => tasksFor(e.id, e.date, i * 13))

// ---------- booking ----------

export interface Booking {
  artistId: string
  eventId: string
  fee: string
  feeArs: number
  rider: string[]
  hospitality: string[]
  flight: string
  hotel: string
  contract: 'borrador' | 'enviado' | 'firmado'
  payment: 'pendiente' | 'seña 50%' | 'pagado'
}

export const BOOKINGS: Booking[] = [
  { artistId: 'emiliano-pavon', eventId: 'tr-ene27', fee: 'ARS 1.800.000', feeArs: 1_800_000, rider: ['2× CDJ-3000', 'Mixer DJM-V10', 'Monitores de cabina 2×', 'Mic inalámbrico'], hospitality: ['Agua sin gas ×12', 'Energizante ×6', 'Frutas', 'Camarín con espejo'], flight: 'Local · no aplica', hotel: 'No aplica', contract: 'firmado', payment: 'seña 50%' },
  { artistId: 'korrosiv', eventId: 'tr-ene27', fee: 'ARS 1.400.000', feeArs: 1_400_000, rider: ['2× CDJ-3000', 'Mixer DJM-A9', 'Sub extra en cabina'], hospitality: ['Agua ×8', 'Café', 'Toallas negras'], flight: 'Local · no aplica', hotel: 'No aplica', contract: 'firmado', payment: 'pagado' },
  { artistId: 'javier-bussola', eventId: 'magic-feb27', fee: 'ARS 3.200.000', feeArs: 3_200_000, rider: ['3× CDJ-3000', 'Mixer DJM-V10', 'Tornamesa Technics 1210', 'Monitores KS'], hospitality: ['Mate y termo', 'Agua ×12', 'Cena para 4'], flight: 'Local · no aplica', hotel: 'No aplica', contract: 'firmado', payment: 'seña 50%' },
  { artistId: 'lumen-drift', eventId: 'magic-feb27', fee: 'USD 4.500', feeArs: 5_400_000, rider: ['2× CDJ-3000', 'Mixer Xone:96'], hospitality: ['Vegano', 'Agua con gas ×6', 'Traslado aeropuerto'], flight: 'LIS → EZE · 4 feb · TP 0207', hotel: 'Palermo Soho · 3 noches', contract: 'enviado', payment: 'pendiente' },
  { artistId: 'sol-varela', eventId: 'magic-feb27', fee: 'ARS 900.000', feeArs: 900_000, rider: ['2× CDJ-3000', 'Mixer DJM-900NXS2'], hospitality: ['Agua ×6'], flight: 'COR → AEP · 6 feb', hotel: 'Palermo · 1 noche', contract: 'firmado', payment: 'pendiente' },
  { artistId: 'astral-koan', eventId: 'temple-mar27', fee: 'USD 9.000', feeArs: 10_800_000, rider: ['3× CDJ-3000', 'Mixer DJM-V10', 'Laptop stand'], hospitality: ['Sushi', 'Agua de coco ×6', 'Traslado 24 h'], flight: 'TLV → EZE · 3 mar', hotel: 'Recoleta · 4 noches', contract: 'borrador', payment: 'pendiente' },
  { artistId: 'nebula-sur', eventId: 'temple-mar27', fee: 'USD 3.000', feeArs: 3_600_000, rider: ['2× CDJ-3000', 'Mixer DJM-V10'], hospitality: ['Vino tinto', 'Agua ×6'], flight: 'SCL → EZE · 5 mar', hotel: 'Palermo · 2 noches', contract: 'enviado', payment: 'pendiente' },
  { artistId: 'fractal-monk', eventId: 'temple-mar27', fee: 'ARS 1.100.000', feeArs: 1_100_000, rider: ['2× CDJ-3000'], hospitality: ['Agua ×6'], flight: 'Local · no aplica', hotel: 'No aplica', contract: 'firmado', payment: 'pendiente' },
  { artistId: 'javier-bussola', eventId: 'jb-mar27', fee: 'ARS 4.000.000', feeArs: 4_000_000, rider: ['3× CDJ-3000', 'Mixer DJM-V10', 'Technics 1210 ×2', 'Silla alta (8 h)'], hospitality: ['Mate', 'Cena caliente a las 3 AM', 'Agua ×20'], flight: 'Local · no aplica', hotel: 'No aplica', contract: 'enviado', payment: 'pendiente' },
]

// ---------- staff ----------

export interface Shift { name: string; area: 'Puerta' | 'Barra' | 'Producción' | 'Seguridad' | 'Técnica'; from: string; to: string; phone: string }

export const STAFF: Shift[] = [
  { name: 'Romi Acuña', area: 'Puerta', from: '23:00', to: '04:00', phone: '11 5555-0101' },
  { name: 'Leo Brizuela', area: 'Puerta', from: '23:00', to: '06:00', phone: '11 5555-0102' },
  { name: 'Nati Cabral', area: 'Puerta', from: '01:00', to: '06:00', phone: '11 5555-0103' },
  { name: 'Gaby Funes', area: 'Barra', from: '23:30', to: '06:30', phone: '11 5555-0201' },
  { name: 'Juli Paz', area: 'Barra', from: '23:30', to: '06:30', phone: '11 5555-0202' },
  { name: 'Seba Rivas', area: 'Barra', from: '00:00', to: '07:00', phone: '11 5555-0203' },
  { name: 'Ale Toledo', area: 'Producción', from: '18:00', to: '08:00', phone: '11 5555-0301' },
  { name: 'Vicky Lugo', area: 'Producción', from: '20:00', to: '07:00', phone: '11 5555-0302' },
  { name: 'Hernán Ojeda', area: 'Técnica', from: '16:00', to: '07:30', phone: '11 5555-0401' },
  { name: 'Equipo Fénix (6)', area: 'Seguridad', from: '22:30', to: '07:30', phone: '11 5555-0501' },
]

// ---------- bitácora ----------

export interface LogNote { eventId: string; kind: 'bien' | 'mal' | 'idea'; text: string; by: Role }

export const LOGBOOK: LogNote[] = [
  { eventId: 'past-temple-ace', kind: 'bien', text: 'El ingreso con QR nominal bajó la fila a 6 minutos promedio.', by: 'produccion' },
  { eventId: 'past-temple-ace', kind: 'mal', text: 'Faltó agua en la barra 2 entre las 4 y las 5 AM.', by: 'finanzas' },
  { eventId: 'past-temple-ace', kind: 'idea', text: 'Sumar un punto de hidratación gratis al lado del Boiler.', by: 'direccion' },
  { eventId: 'past-tr-26', kind: 'bien', text: 'Free hasta las 02:00 llenó la pista temprano: barra +22% vs. Vol. 3.', by: 'finanzas' },
  { eventId: 'past-tr-26', kind: 'mal', text: 'El guardarropa colapsó a la salida. Necesitamos 2 personas más.', by: 'produccion' },
  { eventId: 'past-jb-26', kind: 'bien', text: 'La cena a las 3 AM para Javi fue clave para sostener las 8 horas.', by: 'produccion' },
  { eventId: 'past-jb-26', kind: 'idea', text: 'Grabar el set completo multicámara para el aftermovie de la tribu.', by: 'comunicacion' },
]

// ---------- bóveda ----------

export interface VaultFile { name: string; type: 'logo' | 'flyer' | 'foto' | 'contrato' | 'prensa' | 'video'; size: string; asset?: string }

export const VAULT: Record<BrandSlug, VaultFile[]> = {
  rpc: [
    { name: 'RPC LOGO BLANCO.png', type: 'logo', size: '24 KB', asset: 'RPC LOGO BLANCO.png' },
    { name: 'RPC.png', type: 'logo', size: '180 KB', asset: 'RPC.png' },
    { name: 'LOGO RPC.png', type: 'logo', size: '210 KB', asset: 'LOGO RPC.png' },
    { name: 'Manual de marca 2027.pdf', type: 'prensa', size: '4,2 MB' },
    { name: 'Gacetilla 30 años.docx', type: 'prensa', size: '86 KB' },
  ],
  temple: [
    { name: 'psychedelic temple.png', type: 'logo', size: '12 KB', asset: 'psychedelic temple.png' },
    { name: 'INFECTED 2026.png', type: 'flyer', size: '1,4 MB', asset: 'INFECTED 2026.png' },
    { name: 'Ace26Posteo.jpg', type: 'flyer', size: '385 KB', asset: 'Ace26Posteo.jpg' },
    { name: 'Contrato Astral Koan (borrador).pdf', type: 'contrato', size: '220 KB' },
  ],
  magic: [
    { name: 'Magic logo.png', type: 'logo', size: '139 KB', asset: 'Magic logo.png' },
    { name: 'recap-magic.jpg', type: 'foto', size: '295 KB', asset: 'recap-magic.jpg' },
    { name: 'notas_magic15-2000pista.jpg', type: 'foto', size: '47 KB', asset: 'notas_magic15-2000pista.jpg' },
    { name: 'Contrato Lumen Drift.pdf', type: 'contrato', size: '198 KB' },
  ],
  gooc: [
    { name: 'get out of the city logo.png', type: 'logo', size: '11 KB', asset: 'get out of the city logo.png' },
    { name: 'Permiso municipal Capilla del Señor.pdf', type: 'contrato', size: '1,1 MB' },
  ],
  jb: [
    { name: 'JBwhite.png', type: 'logo', size: '23 KB', asset: 'JBwhite.png' },
    { name: 'javi.jpg', type: 'foto', size: '592 KB', asset: 'javi.jpg' },
    { name: 'javi-otc.mp4', type: 'video', size: '63 MB' },
    { name: 'javicumple26-posteo.jpg', type: 'flyer', size: '533 KB', asset: 'javicumple26-posteo.jpg' },
  ],
  trance: [
    { name: 'trance resistance emi korro FEED.png', type: 'flyer', size: '2 MB', asset: 'trance resistance emi korro FEED.png' },
    { name: 'Rider Korrosiv.pdf', type: 'contrato', size: '140 KB' },
  ],
}

/** Invitados y prensa de la fecha (para Puerta) */
export const GUESTS = [
  { name: 'Revista Cultura Rave (ejemplo)', kind: 'Prensa', slots: 2 },
  { name: 'Radio Pista FM (ejemplo)', kind: 'Prensa', slots: 2 },
  { name: 'Familia Pavón', kind: 'Artista', slots: 4 },
  { name: 'Crew Korrosiv', kind: 'Artista', slots: 3 },
  { name: 'Sponsors · Cervecería Del Sur (ejemplo)', kind: 'Sponsor', slots: 6 },
  { name: 'Fotógrafo oficial', kind: 'Staff', slots: 2 },
  { name: 'Invitados de Dirección', kind: 'Invitado', slots: 10 },
]
