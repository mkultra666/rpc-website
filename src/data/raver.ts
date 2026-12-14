/**
 * RAVER DEMO — la cuenta con la que se entra a La Tribu en la presentación.
 * Persona ficticia. Viene desde 2008 (logro Founder) y fue a 4 de las propuestas de la demo:
 * le falta Get Out of the City para desbloquear "Full Spectrum" en vivo.
 * TODO PRODUCCIÓN: Supabase Auth (link mágico por mail, Google, código por WhatsApp).
 */
import type { BrandSlug } from './brands'

export interface Stamp { id: string; brand: BrandSlug; label: string; year: string; pastId?: string }

export const RAVER = {
  name: 'Martina Ríos',
  first: 'Martina',
  email: 'martina.demo@ejemplo.com',
  dni: '38.104.552',
  area: 'Villa Crespo',
  since: '2008',
  inviteCode: 'MARTI-RPC',
}

/** Sellos del pasaporte: las ediciones a las que fue */
export const STAMPS: Stamp[] = [
  { id: 's-magic-08', brand: 'magic', label: 'Magic', year: '2008' },
  { id: 's-temple-09', brand: 'temple', label: 'Psychedelic Temple', year: '2009' },
  { id: 's-temple-23', brand: 'temple', label: 'Winter Ritual', year: '2023', pastId: 'past-temple-23' },
  { id: 's-magic-24', brand: 'magic', label: 'Magic Primavera', year: '2024', pastId: 'past-magic-24' },
  { id: 's-tr-25', brand: 'trance', label: 'Resistance Vol. 3', year: '2025', pastId: 'past-tr-25' },
  { id: 's-magic-25', brand: 'magic', label: '25 años de Magic', year: '2025', pastId: 'past-magic-25' },
  { id: 's-temple-im', brand: 'temple', label: 'Autumn Ritual', year: '2026', pastId: 'past-temple-im' },
  { id: 's-tr-26', brand: 'trance', label: 'Resistance Vol. 4', year: '2026', pastId: 'past-tr-26' },
  { id: 's-jb-26', brand: 'jb', label: 'Birthday 2025', year: '2025', pastId: 'past-jb-26' },
  { id: 's-temple-ace', brand: 'temple', label: 'Summer Gathering', year: '2026', pastId: 'past-temple-ace' },
]

/** Sello extra que se "escanea" en la demo para desbloquear Full Spectrum */
export const DEMO_UNLOCK_STAMP: Stamp = { id: 's-gooc-25', brand: 'gooc', label: 'Open Air · Otoño', year: '2025', pastId: 'past-gooc-25' }

export const LEVELS = [
  { id: 'newcomer', name: 'Newcomer', min: 0, perks: ['Preventa general', 'Pasaporte digital'] },
  { id: 'raver', name: 'Raver', min: 400, perks: ['Preventa 12 h antes', 'Descuento en merch 10%'] },
  { id: 'resistance', name: 'Resistance', min: 1000, perks: ['Preventa secreta 24 h antes', 'Fila rápida en puerta', 'Sets inéditos'] },
  { id: 'founder', name: 'Founder', min: 2000, perks: ['Entrada +1 por año', 'Acceso a pruebas de sonido', 'Tu nombre en el muro de RPC'] },
] as const

export const pointsFor = (stamps: number, referrals: number) => stamps * 120 + referrals * 50

export const ACHIEVEMENTS = [
  { id: 'full-spectrum', name: 'Full Spectrum', desc: 'Fuiste a todas las propuestas de RPC' },
  { id: 'founder', name: 'Founder', desc: 'Venís desde antes de 2010' },
  { id: 'resistance', name: 'Resistance', desc: '5 Trance Resistance' },
] as const

/** Candidatos de la votación del warm-up (ficticios) */
export const WARMUP_CANDIDATES = [
  { id: 'mara-volt', name: 'Mara Volt', from: 'Lanús', style: 'Hard trance melódico', base: 212 },
  { id: 'kairo', name: 'Kairo', from: 'San Telmo', style: 'Tech trance oscuro', base: 268 },
  { id: 'tess-ruido', name: 'Tess Ruido', from: 'La Plata', style: 'Bouncy / hard groove', base: 187 },
]

export const MERCH = [
  { id: 'remera-30', name: 'Remera RPC 30 años', price: 28000, img: 'merch/remera-30.webp', tag: 'Edición limitada · 300 u.' },
  { id: 'remera-temple', name: 'Remera Psychedelic Temple', price: 28000, img: 'merch/remera-temple.webp', tag: 'Mandala' },
  { id: 'remera-resistance', name: 'Remera Trance Resistance', price: 28000, img: 'merch/remera-resistance.webp', tag: 'Fotocopia print' },
  { id: 'buzo-rpc', name: 'Buzo RPC', price: 52000, img: 'merch/buzo-rpc.webp', tag: 'Alien / azul' },
  { id: 'gorra-rpc', name: 'Gorra RPC', price: 22000, img: 'merch/gorra-rpc.webp', tag: 'Alien bordado' },
  { id: 'llavero-alien', name: 'Llavero Alien', price: 9000, img: 'merch/llavero-alien.webp', tag: 'Cromado' },
  { id: 'bandana-temple', name: 'Bandana Psychedelic Temple', price: 14000, img: 'merch/bandana-temple.webp', tag: 'Mandala' },
  { id: 'tote-rpc', name: 'Tote RPC', price: 16000, img: 'merch/tote-rpc.webp', tag: 'Logo original' },
  { id: 'pulsera-boiler', name: 'Pulsera Stage Boiler', price: 6000, img: 'merch/pulsera-boiler.webp', tag: 'All night long' },
  { id: 'stickers', name: 'Pack de stickers', price: 5000, img: 'merch/stickers.webp', tag: 'Las cinco fiestas' },
  { id: 'vaso-rpc', name: 'Vaso RPC', price: 7000, img: 'merch/vaso-rpc.webp', tag: 'Reutilizable' },
  { id: 'poster-magic', name: 'Póster Magic 2000', price: 18000, img: 'merch/poster-magic.webp', tag: 'Niceto Club' },
]
