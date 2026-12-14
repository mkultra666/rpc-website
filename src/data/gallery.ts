/**
 * ARCHIVO VISUAL — imágenes de la V4 (en /assets).
 * kind: 'pista' = fotos reales · 'flyer' = gráfica
 * `you: true` marca las fotos donde "aparece" el raver demo (Mis fotos).
 */
import type { BrandSlug } from './brands'

export interface Photo {
  src: string
  cap: string
  yr: string
  kind: 'pista' | 'flyer'
  brand: BrandSlug
  /** recuadro (en %) donde la demo "reconoce" al raver en Mis fotos */
  face?: { x: number; y: number; w: number; h: number }
}

export const GALLERY: Photo[] = [
  { src: 'notas_magic15-2000pista.jpg', cap: 'Magic · pista · Niceto Club', yr: '2000', kind: 'pista', brand: 'magic', face: { x: 58, y: 38, w: 12, h: 22 } },
  { src: 'recap-magic.jpg', cap: 'Magic · recap', yr: '2025', kind: 'pista', brand: 'magic', face: { x: 34, y: 46, w: 7, h: 13 } },
  { src: 'Backstage; Javier Bussola & Darren Shambhala @ Magic (BQ).jpg', cap: 'Backstage · Javier Bússola y Darren Shambhala @ Magic', yr: 'Magic', kind: 'pista', brand: 'magic' },
  { src: 'javi.jpg', cap: 'Javier Bússola en cabina', yr: 'JB', kind: 'pista', brand: 'jb' },
  { src: 'javicumple26-HIST.jpg', cap: 'Javier Bússola · Birthday Open to Close', yr: '2026', kind: 'pista', brand: 'jb', face: { x: 18, y: 62, w: 16, h: 10 } },
  { src: 'Ace26Posteo.jpg', cap: 'Ace Ventura · Open to Close', yr: '2026', kind: 'flyer', brand: 'temple' },
  { src: 'ace800x800.jpg', cap: 'Ace Ventura · arte cuadrado', yr: '2026', kind: 'flyer', brand: 'temple' },
  { src: 'ace800passline.jpg', cap: 'Ace Ventura · arte horizontal', yr: '2026', kind: 'flyer', brand: 'temple' },
  { src: 'INFECTED 2026.png', cap: 'Infected Mushroom · Live Band & DJ Set', yr: '2026', kind: 'flyer', brand: 'temple' },
  { src: 'trance resistance emi korro FEED.png', cap: 'Trance Resistance · Emiliano Pavón y Korrosiv', yr: '2026', kind: 'flyer', brand: 'trance' },
  { src: 'javicumple26-posteo.jpg', cap: 'Javier Bússola · Birthday · posteo', yr: '2026', kind: 'flyer', brand: 'jb' },
  { src: 'javicumple26-800.jpg', cap: 'Javier Bússola · Birthday · cuadrado', yr: '2026', kind: 'flyer', brand: 'jb' },
  { src: 'javicumple26-1583.jpg', cap: 'Javier Bússola · Birthday · banner', yr: '2026', kind: 'flyer', brand: 'jb' },
  { src: 'javicumple26FBK.jpg', cap: 'Javier Bússola · Birthday · evento', yr: '2026', kind: 'flyer', brand: 'jb' },
]
