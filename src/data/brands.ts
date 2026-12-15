/**
 * PROPUESTAS DE RPC (las de la demo; hay más) + la marca madre RPC
 * ------------------------------------------------------------
 * Cada marca tiene su color de acento (`c`), un segundo tono (`c2`) y una
 * textura (`texture`) que se dibuja en <BrandTexture/>. Todo lo demás de la
 * interfaz toma el color de acá.
 *
 * TODO PRODUCCIÓN: tabla `brands` en Supabase (los textos los edita Comunicación).
 */

export type BrandSlug = 'temple' | 'magic' | 'gooc' | 'jb' | 'trance' | 'rpc'
export type Texture = 'mandala' | 'sparkle' | 'night' | 'minimal' | 'glitch' | 'chrome'

export interface Brand {
  slug: BrandSlug
  name: string
  /** segunda línea del nombre en titulares grandes */
  name2?: string
  short: string
  c: string
  c2: string
  texture: Texture
  logo?: string
  kicker: string
  manifesto: string
  history: string
  facts: [string, string][]
  sound: string[]
  hero: string
  photos: string[]
  hashtags: string[]
}

export const BRANDS: Brand[] = [
  {
    slug: 'temple',
    name: 'Psychedelic', name2: 'Temple', short: 'Temple',
    c: '#B46CFF', c2: '#F141D2', texture: 'mandala',
    logo: 'psychedelic temple.png',
    kicker: 'Psytrance · full on · night psy',
    manifesto: 'El templo no es un lugar, es un estado. Entrás a las doce y salís a las siete con otra cabeza. Traemos a los nombres grandes del psytrance mundial y armamos la pista para que aguante toda la noche.',
    history: 'Se consolidó en los 2000 como la marca internacional de RPC: la que trae a Buenos Aires a los referentes del psytrance. Leyendas como Infected Mushroom y viajes de principio a fin como el Open to Close de Ace Ventura pasaron por el Templo.',
    facts: [['Ediciones', '14'], ['Sonido', 'Full on · night psy'], ['Venue habitual', 'Groove'], ['Formato', 'Internacional']],
    sound: ['Full on', 'Night psy', 'Progressive'],
    hero: 'INFECTED 2026.png',
    photos: ['INFECTED 2026.png', 'Ace26Posteo.jpg', 'ace261580.jpg', 'ace800x800.jpg'],
    hashtags: ['#PsychedelicTemple', '#psytrance', '#fullon', '#nightpsy'],
  },
  {
    slug: 'magic',
    name: 'Magic', short: 'Magic',
    c: '#FFB627', c2: '#FFE08A', texture: 'sparkle',
    logo: 'Magic logo.png',
    kicker: 'Progressive psy · desde 2000',
    manifesto: 'La fiesta fundadora. La que empezó todo en Niceto Club en el año 2000 y la que sigue juntando a la misma gente, y a sus hijos, en la misma pista. Brillo, profundidad y un público que vuelve.',
    history: 'La primera Magic fue en el año 2000 en Niceto Club y marcó el punto de partida de todo lo que vino después. Progressive psy, pista profunda y un público que volvió durante décadas.',
    facts: [['Ediciones', '9'], ['Primera', '2000 · Niceto Club'], ['Sonido', 'Progressive psy'], ['Rol', 'Marca fundadora']],
    sound: ['Progressive', 'Deep psy', 'Hypnotic'],
    hero: 'recap-magic.jpg',
    photos: ['recap-magic.jpg', 'notas_magic15-2000pista.jpg', 'Backstage; Javier Bussola & Darren Shambhala @ Magic (BQ).jpg'],
    hashtags: ['#MagicBA', '#progressivepsy', '#desde2000', '#NicetoClub'],
  },
  {
    slug: 'gooc',
    name: 'Get Out', name2: 'of the City', short: 'Get Out',
    c: '#B6FF3B', c2: '#3DDC84', texture: 'night',
    logo: 'get out of the city logo.png',
    kicker: 'Open air · afuera de la ciudad',
    manifesto: 'Salir. Dejar el cemento atrás y bailar con el pasto abajo y las estrellas arriba. Otro cuerpo, otra pista, la misma búsqueda.',
    history: 'La marca open air de RPC: afuera de la ciudad, con el cielo como techo y el amanecer como parte del line up. Cinco ediciones de otra manera de bailar.',
    facts: [['Ediciones', '5'], ['Formato', 'Open air'], ['Horario', 'Atardecer → amanecer'], ['Dónde', 'Provincia de Bs. As.']],
    sound: ['Open air', 'Day psy', 'Groove'],
    hero: 'javicumple26-800x380jpg.jpg',
    photos: ['javicumple26-800x380jpg.jpg', 'recap-magic.jpg'],
    hashtags: ['#GetOutOfTheCity', '#openair', '#psytrance', '#amanecer'],
  },
  {
    slug: 'jb',
    name: 'Javier Bússola', name2: 'Open to Close', short: 'Open to Close',
    c: '#FFFFFF', c2: '#FF2A2A', texture: 'minimal',
    logo: 'JBwhite.png',
    kicker: 'Un artista · ocho horas',
    manifesto: 'Ocho horas. Un artista. Cero soporte. No es un set: es una historia completa contada de la apertura al cierre.',
    history: 'Nace en los 2020 como el formato más exigente que producimos: Javier Bússola solo en cabina, recorriendo todos los sonidos y épocas que construyeron su historia.',
    facts: [['Formato', 'Open to Close'], ['Duración', '8 horas'], ['Soporte', 'Ninguno'], ['Artista', 'Javier Bússola']],
    sound: ['Open to Close', 'Progressive', 'Todo el arco'],
    hero: 'javi.jpg',
    photos: ['javi.jpg', 'javicumple26-posteo.jpg', 'javicumple26-HIST.jpg', 'javicumple26-1583.jpg'],
    hashtags: ['#OpenToClose', '#JavierBussola', '#8horas', '#sinsoporte'],
  },
  {
    slug: 'trance',
    name: 'Trance', name2: 'Resistance', short: 'Resistance',
    c: '#FF3B1F', c2: '#B7410E', texture: 'glitch',
    kicker: 'Hard trance · tech · bouncy',
    manifesto: 'La resistencia. Hard trance, tech y bouncy sin concesiones. Fotocopia, sudor y BPM altos. Si buscás comodidad, esta no es tu noche.',
    history: 'Creada y sostenida por Emiliano Pavón, con Korrosiv como residente. All night long, precio de puerta pensado para que la pista se llene temprano y una comunidad que crece edición a edición.',
    facts: [['Creador', 'Emiliano Pavón'], ['Residente', 'Korrosiv'], ['Sonido', 'Hard trance · tech'], ['Formato', 'All night long']],
    sound: ['Hard trance', 'Tech trance', 'Bouncy'],
    hero: 'trance resistance emi korro FEED.png',
    photos: ['trance resistance emi korro FEED.png'],
    hashtags: ['#TranceResistance', '#hardtrance', '#techtrance', '#bouncy'],
  },
  {
    slug: 'rpc',
    name: 'RPC', name2: '+30 años en la escena', short: 'RPC',
    c: '#168BFF', c2: '#9DFF00', texture: 'chrome',
    logo: 'RPC LOGO BLANCO.png',
    kicker: 'Rave Parties Corp · est. 1996',
    manifesto: 'No venimos del pasado, nos adelantamos al futuro.',
    history: 'Más de treinta años construyendo pistas, rituales y recuerdos en Buenos Aires.',
    facts: [['Desde', '1996'], ['Base', 'Buenos Aires']],
    sound: ['Todo el arco'],
    hero: 'recap-magic.jpg',
    photos: ['recap-magic.jpg'],
    hashtags: ['#RPC2027', '#RavePartiesCorp', '#desde1996'],
  },
]

/** Las propuestas de la demo (sin la marca madre). Hay más: se agregan acá. */
export const PARTY_BRANDS = BRANDS.filter((b) => b.slug !== 'rpc')

export const brandBySlug = (slug: string) => BRANDS.find((b) => b.slug === slug) ?? BRANDS[5]

export const brandFullName = (b: Brand) => (b.name2 ? `${b.name} ${b.name2}` : b.name)

export function hexRgb(hex: string): string {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16)
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`
}
