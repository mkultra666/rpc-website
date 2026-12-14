/**
 * RADIO RPC — programación de ejemplo.
 * Cada set sale con su nombre: artista · propuesta · lugar · año.
 *
 * TODO PRODUCCIÓN: los sets viven en un servicio externo (por ejemplo,
 * Mixcloud, que además se ocupa de los derechos de los DJ sets) o en un
 * servidor de radio (AzuraCast) con los archivos en un almacenamiento
 * externo. Los datos de cada set salen del nombre del archivo, con este
 * formato: "AAAA-MM-DD · Propuesta · Lugar · Artista.mp3".
 */
export interface RadioSet {
  id: string
  artist: string
  party: string
  venue: string
  year: string
  /** duración en minutos */
  min: number
  art: string
}

export const RADIO: RadioSet[] = [
  { id: 'r1', artist: 'Javier Bússola', party: 'Magic', venue: 'Niceto Club', year: '2003', min: 124, art: 'notas_magic15-2000pista.jpg' },
  { id: 'r2', artist: 'Emiliano Pavón', party: 'Trance Resistance', venue: 'Uniclub', year: '2026', min: 104, art: 'trance resistance emi korro FEED.png' },
  { id: 'r3', artist: 'Ace Ventura', party: 'Psychedelic Temple · Open to Close', venue: 'Groove', year: '2026', min: 118, art: 'Ace26Posteo.jpg' },
  { id: 'r4', artist: 'Korrosiv', party: 'Trance Resistance', venue: 'Uniclub', year: '2025', min: 96, art: 'trance resistance emi korro FEED.png' },
  { id: 'r5', artist: 'Javier Bússola', party: 'Birthday · Boiler Edition', venue: 'Groove', year: '2026', min: 132, art: 'javicumple26-posteo.jpg' },
  { id: 'r6', artist: 'Infected Mushroom', party: 'Psychedelic Temple · Live Band & DJ Set', venue: 'Groove', year: '2026', min: 88, art: 'INFECTED 2026.png' },
  { id: 'r7', artist: 'NAX', party: 'Psychedelic Temple · closing', venue: 'Groove', year: '2026', min: 92, art: 'INFECTED 2026.png' },
  { id: 'r8', artist: 'Javier Bússola', party: 'Magic · sunrise', venue: 'Groove', year: '2025', min: 140, art: 'recap-magic.jpg' },
  { id: 'r9', artist: 'INA', party: 'Psychedelic Temple · warm up', venue: 'Groove', year: '2026', min: 78, art: 'INFECTED 2026.png' },
  { id: 'r10', artist: 'Javier Bússola', party: 'Open to Close', venue: 'Groove', year: '2024', min: 480, art: 'javi.jpg' },
  { id: 'r11', artist: 'Javier Bússola', party: 'Magic · backstage', venue: 'Niceto Club', year: '2000', min: 110, art: 'Backstage; Javier Bussola & Darren Shambhala @ Magic (BQ).jpg' },
  { id: 'r12', artist: 'Emiliano Pavón b2b Korrosiv', party: 'Trance Resistance · All Night Long', venue: 'Uniclub', year: '2026', min: 390, art: 'trance resistance emi korro FEED.png' },
]

export const PROGRAM = [
  { when: 'Lunes a viernes · 18 a 22', name: 'Warm up', text: 'Para arrancar la noche: progressive y deep.' },
  { when: 'Viernes · 22 a 02', name: 'Noche Temple', text: 'Full on y night psy del Templo.' },
  { when: 'Sábados · 00 a 06', name: 'Resistance', text: 'Hard trance, tech y bouncy sin cortes.' },
  { when: 'Domingos · todo el día', name: 'Open to Close', text: 'Sets completos de principio a fin.' },
]

export const setTitle = (s: RadioSet) => `${s.party} · ${s.venue} · ${s.year}`
