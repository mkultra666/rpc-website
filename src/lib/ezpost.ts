import { ARTISTS, type RpcEvent, type Tier } from '../data/events'
import { brandBySlug, brandFullName } from '../data/brands'
import { money, shortDate, longDate, DAY } from './format'
import { now as clock } from './clock'

/**
 * EZPOST — generador de campañas.
 * A partir de una fecha arma las 6 piezas del cronograma con copy en tono
 * manifiesto (voseo, emojis, arrobas de artistas y hashtags al final),
 * historia 9:16, guion de reel y texto para WhatsApp.
 *
 * TODO PRODUCCIÓN: conectar con la API real de ezpost para renderizar las
 * piezas y programarlas; publicación vía la API de la red social.
 */

export type PieceKey = 'anuncio' | 'lineup' | 'preventa' | 'timetable' | 'hoy' | 'gracias'
export type PieceFormat = 'feed' | 'story' | 'reel'

export interface Piece {
  id: string
  key: PieceKey | 'trigger-80' | 'trigger-soldout' | 'segment'
  title: string
  offset: number
  date: Date
  format: PieceFormat
  caption: string
  story: string
  reel: string[]
  whatsapp: string
  badge?: string
}

const EMOJI: Record<string, string[]> = {
  temple: ['🔮', '🌀', '🍄', '👁️'],
  magic: ['✨', '🌟', '💫', '🪄'],
  gooc: ['🌲', '🌄', '🌙', '🔥'],
  jb: ['⏱️', '🎧', '🖤', '♾️'],
  trance: ['⚡', '🔥', '⛓️', '🖤'],
  rpc: ['🎉', '💙', '🔊', '✨'],
}

const handles = (ev: RpcEvent) =>
  ev.lineup.map((id) => ARTISTS[id]).filter((a) => a && a.ig).map((a) => '@' + a!.ig).join(' ')

const names = (ev: RpcEvent) => ev.lineup.map((id) => ARTISTS[id]?.name).filter((n) => n && n !== 'Por anunciar') as string[]

export function buildCampaign(ev: RpcEvent): Piece[] {
  const b = brandBySlug(ev.brand)
  const e = EMOJI[ev.brand] ?? EMOJI.rpc
  const d = new Date(ev.date)
  const tags = [...b.hashtags, '#RavePartiesCorp', '#BuenosAires'].join(' ')
  const when = `${shortDate(d)} · ${ev.venue}`
  const lineup = names(ev).join(' · ')
  const at = handles(ev)
  const mk = (key: PieceKey, title: string, offset: number, format: PieceFormat, caption: string, story: string, reel: string[], whatsapp: string, badge?: string): Piece => ({
    id: `${ev.id}:${key}`, key, title, offset, date: new Date(d.getTime() + offset * DAY), format, caption: `${caption}\n\n${tags}`, story, reel, whatsapp, badge,
  })
  return [
    mk('anuncio', 'Anuncio', -30, 'feed',
      `${e[0]} ${ev.name.toUpperCase()} VUELVE ${e[0]}\n\n${b.manifesto}\n\n📅 ${longDate(d)}\n📍 ${ev.venue}${ev.addr.includes('CABA') ? ' · ' + ev.addr : ''}\n\nNo venimos del pasado, nos adelantamos al futuro. Activá las notificaciones: el lineup sale en una semana ${e[1]}`,
      `${ev.name}\n${shortDate(d)}\nActivá el recordatorio`,
      ['0–2 s: negro total, golpe de bombo', `2–5 s: aparece el logo de ${b.short} con la textura de la marca`, '5–9 s: planos de pista del archivo, cortes al ritmo', `9–12 s: fecha + "${ev.venue}" en tipografía gigante`, '12–15 s: "Activá el recordatorio" + EST. 1996'],
      `${e[0]} Se viene ${ev.name}: ${when}. El lineup sale en una semana. Guardá la fecha.`),
    mk('lineup', 'Lineup', -21, 'feed',
      `${e[2]} LINEUP ${e[2]}\n\n${names(ev).map((n) => `▸ ${n}`).join('\n')}\n\n${ev.lede}\n\n${at}\n\n🎟️ Preventa en 7 días. Link en bio.`,
      `LINEUP\n${lineup}`,
      ['0–3 s: "LINEUP" en glitch', ...names(ev).map((n, i) => `${3 + i * 3}–${6 + i * 3} s: ${n} + 3 segundos de su set`), 'Cierre: fecha + "Preventa en 7 días"'],
      `${e[2]} Lineup de ${ev.name}: ${lineup}. Preventa en 7 días, avisame y te paso el link.`),
    mk('preventa', 'Preventa', -14, 'story',
      `${e[3]} PREVENTA ABIERTA ${e[3]}\n\nGeneral ${money(35000)} · All Access ${money(50000)}\nSin cargo por servicio. Entradas nominales con QR.\n\nCuando se agota, se agota. Link en bio ${e[1]}`,
      `PREVENTA\nABIERTA\nDesde ${money(35000)}\nDeslizá ↑`,
      ['0–2 s: "PREVENTA" a pantalla completa', '2–6 s: precios con contador bajando', '6–10 s: gente en la pista (archivo)', '10–12 s: "Link en bio"'],
      `🎟️ Abrió la preventa de ${ev.name}. Desde ${money(35000)} sin cargo por servicio. Comprá acá: rpc.ar/e/${ev.id}`, 'Preventa'),
    mk('timetable', 'Set Times', 0, 'story',
      `🕐 SET TIMES · HOY 🕐\n\n${ev.timetable.map((s) => `${s.start} → ${ARTISTS[s.artist]?.name}`).join('\n')}\n\nArmá tu recorrido en la web y te avisamos 10 minutos antes. ${at}`,
      `SET TIMES\n${ev.timetable.map((s) => `${s.start} ${ARTISTS[s.artist]?.name}`).join('\n')}`,
      ['0–2 s: reloj girando', ...ev.timetable.map((s) => `${s.start}: ${ARTISTS[s.artist]?.name}`), 'Cierre: "Armá tu recorrido"'],
      `🕐 Set times de hoy en ${ev.name}: ${ev.timetable.map((s) => `${s.start} ${ARTISTS[s.artist]?.name}`).join(' / ')}`),
    mk('hoy', 'Hoy', 0, 'story',
      `${e[0]} HOY ${e[0]}\n\nPuertas ${ev.hours.split(' — ')[0]}. Traé DNI y tu QR (funciona sin señal).\nTomá agua, cuidate y cuidá al de al lado.\n\nNos vemos en la pista.`,
      `HOY\n${ev.name}\nPuertas ${ev.hours.split(' — ')[0]}`,
      ['0–3 s: cuenta regresiva de horas', '3–7 s: armado del venue, prueba de luces', '7–10 s: "HOY" gigante + hora de puertas'],
      `${e[0]} ¡Hoy es ${ev.name}! Puertas ${ev.hours.split(' — ')[0]}. DNI + QR. Nos vemos adentro.`),
    mk('gracias', 'Gracias', 1, 'feed',
      `🖤 GRACIAS 🖤\n\nAnoche fue otra noche de las que se cuentan. Gracias a cada uno que estuvo en la pista, a ${at} y a todo el equipo.\n\nEn tu pasaporte ya está el sello. Fotos el jueves en la tribu ${e[1]}`,
      `GRACIAS\n${ev.name}\nFotos el jueves`,
      ['0–4 s: amanecer, última canción', '4–10 s: caras, abrazos, manos arriba', '10–14 s: "GRACIAS" + próxima fecha'],
      `🖤 Gracias por venir a ${ev.name}. Las fotos salen el jueves en la tribu: rpc.ar/tribu`),
  ]
}

/** Disparadores automáticos por ventas */
export function triggerPieces(ev: RpcEvent, tiers: Tier[]): Piece[] {
  const b = brandBySlug(ev.brand)
  const tags = [...b.hashtags, '#RavePartiesCorp'].join(' ')
  const out: Piece[] = []
  for (const t of tiers) {
    if (t.kind !== 'general') continue
    const pct = t.sold / t.stock
    if (t.status === 'active' && pct >= 0.8) {
      out.push({ id: `${ev.id}:trigger-80:${t.id}`, key: 'trigger-80', title: `Últimas entradas · ${t.name}`, offset: 0, date: new Date(clock()), format: 'story',
        caption: `⚠️ ÚLTIMAS ENTRADAS A ${money(t.price)} ⚠️\n\nQuedan ${t.stock - t.sold} de ${t.name}. Después sube.\n\n${tags}`, story: `ÚLTIMAS\nENTRADAS\nA ${money(t.price)}\nQuedan ${t.stock - t.sold}`,
        reel: ['Contador bajando en vivo', `"Quedan ${t.stock - t.sold}"`, 'Link en bio'], whatsapp: `⚠️ Últimas ${t.stock - t.sold} entradas de ${ev.name} a ${money(t.price)}. Después sube.`, badge: `Se activó al ${Math.round(pct * 100)}%` })
    }
    if (t.status === 'soldout' && t.phase > 0) {
      out.push({ id: `${ev.id}:trigger-soldout:${t.id}`, key: 'trigger-soldout', title: `SOLD OUT · ${t.name}`, offset: 0, date: new Date(clock()), format: 'feed',
        caption: `🔥 SOLD OUT ${t.name.toUpperCase()} 🔥\n\nGracias tribu. Abrió la siguiente tanda.\n\n${tags}`, story: `SOLD OUT\n${t.name}`, reel: ['Sello SOLD OUT golpeando', 'Precio de la nueva tanda'], whatsapp: `🔥 Se agotó ${t.name} de ${ev.name}. Abrió la siguiente.`, badge: 'Se activó al agotarse' })
    }
  }
  return out
}

/** Campaña para un segmento del backstage */
export function segmentPiece(ev: RpcEvent, segName: string, idea: string): Piece {
  const b = brandBySlug(ev.brand)
  return {
    id: `${ev.id}:segment`, key: 'segment', title: `Segmento · ${segName}`, offset: 0, date: new Date(clock()), format: 'story',
    caption: `${idea}\n\n${ev.name} · ${shortDate(new Date(ev.date))}\n\n${b.hashtags.join(' ')}`,
    story: `PARA VOS\n${ev.name}\n${shortDate(new Date(ev.date))}`, reel: [], whatsapp: `Hola! ${idea}. ${ev.name}, ${shortDate(new Date(ev.date))}: rpc.ar/e/${ev.id}`,
  }
}

/** Estado por defecto según la fecha: lo que ya pasó figura como publicado. */
export function defaultStatus(p: Piece): 'borrador' | 'aprobado' | 'programado' | 'publicado' {
  const now = clock()
  if (p.date.getTime() < now - DAY) return 'publicado'
  if (p.date.getTime() < now + 3 * DAY) return 'aprobado'
  return 'borrador'
}

export const brandName = (slug: string) => brandFullName(brandBySlug(slug))
