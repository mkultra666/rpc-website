/**
 * VIDEOS DE YOUTUBE — la galería de RPC HQ (/hq).
 * Títulos tal como están publicados en YouTube (leídos el 15/12/2026). El primero es el destacado.
 * Para sumar uno: agregá { id, title, kind } con el id del link (youtu.be/<id>).
 */
export const YT_CHANNEL = { name: 'Rave Parties Corp', handle: '@RavePartiesCorp', url: 'https://www.youtube.com/ravepartiescorp' }

export type VideoKind = 'set' | 'docu' | 'teaser'
export interface YtVideo { id: string; title: string; kind: VideoKind; /** canal, si no es el de RPC */ channel?: string }

export const YT_VIDEOS: YtVideo[] = [
  { id: 'zbt0fSQocDk', title: 'Vegas 3 hour set @ Get Out of the City, Buenos Aires', kind: 'set' },
  { id: 'Osx8fxTIzu4', title: 'Z-Cat @ Get Out of the City, Buenos Aires', kind: 'set' },
  { id: 'hMXXY9Vfi-s', title: '[Mini-docu] DJ Hunter: John Askew', kind: 'docu' },
  { id: 'JXAAmKEmkOo', title: 'Ace Ventura live set @ Psychedelic Temple, Groove Buenos Aires', kind: 'set' },
  { id: '96ZYVwMU_Uk', title: 'Javier Bússola 10 hour set @ Estadio Malvinas Argentinas', kind: 'set' },
  { id: 'lceJdjHmpYE', title: 'Become One: Teaser', kind: 'teaser' },
  { id: 'w1Q4Lg6bYyI', title: 'Buenos Aires Trance EP:5', kind: 'docu' },
  { id: '9EuVwQqnl3A', title: 'Buenos Aires Trance EP:3', kind: 'docu' },
  { id: 'CI0ECA4AwHE', title: 'Javier Bússola live @ Get Out of the City · 21/2/26', kind: 'set', channel: 'Javier Bussola' },
  { id: 'fmb-xTmoKdU', title: 'John Askew live from Magic at Niceto Buenos Aires · 23.03.26', kind: 'set', channel: 'John Askew' },
  { id: '6VXS8EYF8kQ', title: 'Sharknado B2B Constantine @ Get Out (RPC debut)', kind: 'set', channel: 'Neo Portals' },
  { id: 'IiiMGtQIcfA', title: 'Javier Bússola // Argentum album mix live @ RPC Night, Groove', kind: 'set', channel: 'Javier Bussola' },
]

export const VIDEO_KINDS: { id: VideoKind | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'set', label: 'Sets' },
  { id: 'docu', label: 'Docs y series' },
  { id: 'teaser', label: 'Teasers' },
]

export const ytThumb = (id: string, hq = false) => `https://i.ytimg.com/vi/${id}/${hq ? 'maxresdefault' : 'hqdefault'}.jpg`
export const ytEmbed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`
export const ytWatch = (id: string) => `https://www.youtube.com/watch?v=${id}`
