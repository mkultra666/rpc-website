/**
 * SETS — los embebidos que ya estaban en la V4 + sets de ejemplo.
 * kind 'sc' = SoundCloud · 'yt' = YouTube · 'sim' = reproductor simulado (demo)
 * Para sumar uno real: pegá la URL de SoundCloud o YouTube en `url`.
 */
import type { BrandSlug } from './brands'

export interface DjSet {
  id: string
  artist: string
  title: string
  brand: BrandSlug
  kind: 'sc' | 'yt' | 'sim'
  url?: string
  duration: string
  year: string
  art: string
  /** solo para los que estuvieron en esa edición (La Tribu) */
  exclusiveFor?: string
}

export const SETS: DjSet[] = [
  { id: 'jb-perfil', artist: 'Javier Bússola', title: 'Todos los sets', brand: 'jb', kind: 'sc', url: 'https://soundcloud.com/javier-bussola', duration: 'Perfil completo', year: '—', art: 'javi.jpg' },
  { id: 'jb-otc-26', artist: 'Javier Bússola', title: 'Birthday Open to Close · hora 1', brand: 'jb', kind: 'sim', duration: '1:02:14', year: '2026', art: 'javicumple26-posteo.jpg' },
  { id: 'ace-otc', artist: 'Ace Ventura', title: 'Open to Close · Psychedelic Temple (fragmento)', brand: 'temple', kind: 'sim', duration: '58:40', year: '2026', art: 'Ace26Posteo.jpg' },
  { id: 'tr-emi', artist: 'Emiliano Pavón', title: 'Trance Resistance · closing', brand: 'trance', kind: 'sim', duration: '1:44:10', year: '2026', art: 'trance resistance emi korro FEED.png' },
  { id: 'magic-25', artist: 'Javier Bússola', title: 'Magic 25 años · sunrise', brand: 'magic', kind: 'sim', duration: '2:10:05', year: '2025', art: 'recap-magic.jpg' },
  { id: 'inedito-jb', artist: 'Javier Bússola', title: 'Set inédito · la última hora del cumple', brand: 'jb', kind: 'sim', duration: '1:00:00', year: '2026', art: 'javicumple26-HIST.jpg', exclusiveFor: 'past-jb-26' },
  { id: 'inedito-im', artist: 'Infected Mushroom', title: 'Registro de cabina · Groove 2026', brand: 'temple', kind: 'sim', duration: '1:31:22', year: '2026', art: 'INFECTED 2026.png', exclusiveFor: 'past-temple-im' },
]

export const YT_CHANNELS = [
  { label: 'YouTube · Rave Parties Corp', url: 'https://www.youtube.com/@RavePartiesCorp' },
  { label: 'YouTube · Javier Bússola', url: 'https://www.youtube.com/c/JavierBussola' },
  { label: 'SoundCloud · Javier Bússola', url: 'https://soundcloud.com/javier-bussola' },
]

export const scEmbed = (url: string) =>
  'https://w.soundcloud.com/player/?url=' + encodeURIComponent(url) + '&color=%23ffffff&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&visual=true'
