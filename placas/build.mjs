/**
 * PLACAS RPC — se generan con Satori (HTML/CSS → SVG) y resvg (SVG → PNG).
 *   node build.mjs            → todas
 *   node build.mjs instagram  → solo el carrusel de Instagram
 *   node build.mjs jefe       → solo las 5 para presentar
 *   node build.mjs web        → las 10 del lanzamiento de la web (placas/web/)
 * Salida: placas/instagram/*.png y placas/jefe/*.png (1080×1350).
 * Todo es referencial: la app de RPC todavía no está en las tiendas.
 */
import fs from 'node:fs'
import path from 'node:path'
import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'

const ROOT = path.dirname(new URL(import.meta.url).pathname)
const ASSETS = path.resolve(ROOT, '../assets')
const W = 1080, H = 1350

// ---------- marca ----------
const C = { ink: '#02040A', ink2: '#07101D', paper: '#F7FBFF', muted: '#8EA3B8', line: 'rgba(160,196,235,.16)', blue: '#168BFF', lime: '#9DFF00', violet: '#B46CFF', warn: '#FFC83D' }
const font = (f) => fs.readFileSync(path.join(ROOT, 'fonts', f))
const FONTS = [
  { name: 'Display', data: font('montserrat-500.woff'), weight: 500, style: 'normal' },
  { name: 'Display', data: font('montserrat-700.woff'), weight: 700, style: 'normal' },
  { name: 'Display', data: font('montserrat-900.woff'), weight: 900, style: 'normal' },
  { name: 'Mono', data: font('plexmono-500.woff'), weight: 500, style: 'normal' },
  { name: 'Mono', data: font('plexmono-600.woff'), weight: 600, style: 'normal' },
]
const img = (file) => {
  const ext = path.extname(file).slice(1).toLowerCase().replace('jpg', 'jpeg')
  return `data:image/${ext};base64,${fs.readFileSync(path.join(ASSETS, file)).toString('base64')}`
}
const svg = (s) => `data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}`

// ---------- mini "JSX" ----------
const h = (type, props = {}, ...children) => ({ type, props: { ...props, children: children.flat().filter((c) => c !== null && c !== false && c !== undefined) } })
const box = (style, ...children) => h('div', { style: { display: 'flex', ...style } }, ...children)
const text = (style, t) => h('div', { style: { display: 'flex', ...style } }, t)
const mono = (t, style = {}) => text({ fontFamily: 'Mono', fontWeight: 600, fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', color: C.muted, ...style }, t)
const display = (t, style = {}) => text({ fontFamily: 'Display', fontWeight: 900, textTransform: 'uppercase', letterSpacing: -3, lineHeight: 0.92, color: C.paper, ...style }, t)
/** Título en dos tonos: "parte blanca" + "parte de color" */
const title = (a, b, size = 112, color = C.blue, extra = {}) => h('div', { style: { display: 'flex', flexWrap: 'wrap', fontFamily: 'Display', fontWeight: 900, textTransform: 'uppercase', letterSpacing: -4, lineHeight: 0.9, fontSize: size, color: C.paper, ...extra } },
  ...a.split(' ').map((w) => h('span', { style: { marginRight: size * 0.24 } }, w)),
  ...(b ? b.split(' ').map((w) => h('span', { style: { marginRight: size * 0.24, color } }, w)) : []))
const body = (t, style = {}) => text({ fontFamily: 'Display', fontWeight: 500, fontSize: 36, lineHeight: 1.4, color: '#C2D2E2', ...style }, t)
const tag = (t, color = C.lime, filled = false) => box({ alignSelf: 'flex-start', border: `2px solid ${color}`, background: filled ? color : 'transparent', padding: '10px 18px' },
  mono(t, { color: filled ? C.ink : color, fontSize: 20 }))

const LOGO = img('RPC LOGO BLANCO.png')
const RPCPNG = img('RPC.png')
function appIcon() { return `data:image/png;base64,${fs.readFileSync(path.resolve(ROOT, '../public/icons/icon-192.png')).toString('base64')}` }
const APPICON = appIcon()

/** Cabeza del alien cromado (RPC.png 1000×800, cabeza en x 165–456 · y 188–587) */
const alien = (w) => {
  const hgt = w * 400 / 292
  return box({ position: 'relative', width: w, height: hgt, overflow: 'hidden' },
    h('img', { src: RPCPNG, style: { position: 'absolute', left: -w * 165 / 292, top: -hgt * 188 / 400, width: w * 1000 / 292, height: w * 1000 / 292 * 0.8 } }))
}

/** Fondo: grilla cromada + resplandor, como la web */
const background = (glow = C.blue, glow2 = C.lime) => [
  box({ position: 'absolute', inset: 0, background: C.ink }),
  box({ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(rgba(22,139,255,.10) 2px, transparent 2px), linear-gradient(90deg, rgba(22,139,255,.10) 2px, transparent 2px)`, backgroundSize: '72px 72px' }),
  box({ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(circle at 78% 18%, ${glow}55 0%, transparent 45%), radial-gradient(circle at 10% 95%, ${glow2}22 0%, transparent 40%)` }),
]

const frame = ({ n, total, kind }, ...content) =>
  box({ width: W, height: H, position: 'relative', fontFamily: 'Display', color: C.paper, overflow: 'hidden' },
    ...background(),
    box({ position: 'absolute', inset: 0, flexDirection: 'column', padding: '64px 72px' },
      box({ justifyContent: 'space-between', alignItems: 'center' },
        h('img', { src: LOGO, style: { width: 150, height: 80 } }),
        mono(kind === 'jefe' ? `RPC · App · ${n}/${total}` : `${n}/${total}`, { color: C.muted, fontSize: 22 })),
      box({ flexDirection: 'column', flexGrow: 1, justifyContent: 'center' }, ...content),
      box({ justifyContent: 'space-between', alignItems: 'center', borderTop: `2px solid ${C.line}`, paddingTop: 26 },
        mono(kind === 'jefe' ? 'Propuesta · temporada 2027' : '@ravepartiescorp', { fontSize: 20 }),
        kind !== 'jefe' && n < total
          ? box({ alignItems: 'center', gap: 12 }, mono('Deslizá', { fontSize: 20, color: C.lime }), h('img', { src: ARROW, style: { width: 30, height: 30 } }))
          : mono(kind === 'jefe' ? 'Rave Parties Corp' : 'Since 1996', { fontSize: 20, color: kind === 'jefe' ? C.muted : C.lime }))))

// ---------- piezas reutilizables ----------
const APPLE = svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#fff" d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.32.8-.69 0-1.74-.78-2.86-.76-1.47.02-2.83.86-3.59 2.17-1.53 2.66-.39 6.6 1.1 8.76.73 1.06 1.6 2.24 2.73 2.2 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.41 1.2-2.47-.03-.01-2.29-.88-2.31-3.51zM14.2 6.13c.6-.73 1.01-1.75.9-2.76-.87.04-1.92.58-2.54 1.31-.56.65-1.05 1.68-.92 2.67.97.08 1.96-.49 2.56-1.22z"/></svg>`)
const PLAY = svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M3.6 2.2 13.4 12 3.6 21.8c-.3-.2-.5-.6-.5-1.1V3.3c0-.5.2-.9.5-1.1z" fill="#00D7FE"/><path d="M16.7 8.7 13.4 12 3.6 2.2c.4-.2.9-.2 1.4.1l11.7 6.4z" fill="#00F076"/><path d="M16.7 15.3 5 21.7c-.5.3-1 .3-1.4.1l9.8-9.8 3.3 3.3z" fill="#FF3A44"/><path d="M20.6 10.9c.8.4.8 1.7 0 2.2l-3.9 2.2-3.3-3.3 3.3-3.3 3.9 2.2z" fill="#FFD400"/></svg>`)
const ARROW = svg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M3 12h16M13 5l7 7-7 7" fill="none" stroke="#9DFF00" stroke-width="2.6" stroke-linecap="square"/></svg>`)
const badge = (icon, small, big) => box({ alignItems: 'center', gap: 16, background: '#000', border: '2px solid rgba(255,255,255,.45)', borderRadius: 18, padding: '16px 28px' },
  h('img', { src: icon, style: { width: 48, height: 48 } }),
  box({ flexDirection: 'column' }, text({ fontSize: 18, fontWeight: 500, color: '#fff' }, small), text({ fontSize: 38, fontWeight: 700, color: '#fff', letterSpacing: -1, lineHeight: 1 }, big)))
const badges = () => box({ gap: 22, flexWrap: 'wrap' }, badge(APPLE, 'Descargalo en el', 'App Store'), badge(PLAY, 'DISPONIBLE EN', 'Google Play'))

const notif = (t, d, when = 'ahora', w = 760) => box({ width: w, boxSizing: 'border-box', gap: 22, alignItems: 'flex-start', background: 'rgba(255,255,255,.12)', border: '1px solid rgba(255,255,255,.14)', borderRadius: 30, padding: 26 },
  h('img', { src: APPICON, style: { width: 68, height: 68, borderRadius: 16 } }),
  box({ flexDirection: 'column', flexGrow: 1, width: w - 52 - 90 },
    box({ justifyContent: 'space-between' }, text({ fontSize: 22, fontWeight: 700, color: '#fff' }, 'RPC'), text({ fontSize: 20, fontWeight: 500, color: 'rgba(255,255,255,.55)' }, when)),
    text({ fontSize: 30, fontWeight: 700, color: '#fff', lineHeight: 1.2, marginTop: 4 }, t),
    text({ fontSize: 26, fontWeight: 500, color: 'rgba(255,255,255,.8)', lineHeight: 1.3, marginTop: 4 }, d)))

const bullet = (t, d, color = C.blue) => box({ gap: 22, alignItems: 'flex-start', borderTop: `2px solid ${C.line}`, paddingTop: 24, paddingBottom: 8 },
  box({ width: 18, height: 18, background: color, marginTop: 12, flexShrink: 0 }),
  box({ flexDirection: 'column', flexGrow: 1 },
    text({ fontSize: 38, fontWeight: 900, textTransform: 'uppercase', letterSpacing: -1, lineHeight: 1.05 }, t),
    d ? body(d, { fontSize: 28, marginTop: 6 }) : null))

// ---------- CARRUSEL INSTAGRAM (10) ----------
const IG = [
  // 1 · tapa
  () => [
    box({ alignItems: 'center', gap: 34 }, alien(200), box({ flexDirection: 'column', gap: 14 }, tag('Temporada 2027', C.lime, true), mono('Rave Parties Corp · since 1996', { color: C.lime }))),
    box({ marginTop: 56 }, title('Llega la', 'app de RPC', 150)),
    body('Entradas, preventas, happy hours y premios en plena fiesta. Todo RPC, en tu celu.', { marginTop: 40, fontSize: 40, maxWidth: 860 }),
  ],
  // 2 · entradas
  () => [
    tag('01 · Entradas'),
    box({ marginTop: 40 }, title('Comprá en', 'dos toques', 128)),
    body('Elegís la fecha, la tanda y listo. Las entradas quedan a tu nombre y guardadas en la app.', { marginTop: 40, maxWidth: 880 }),
    box({ marginTop: 60, gap: 28, alignItems: 'center' },
      h('img', { src: img('INFECTED 2026.png'), style: { width: 300, height: 367, objectFit: 'cover', border: `2px solid ${C.line}` } }),
      box({ flexDirection: 'column', gap: 10 }, mono('Próxima fecha', { color: C.violet }), display('Infected Mushroom', { fontSize: 54, maxWidth: 560 }), mono('Sáb 22 ago · Groove', { fontSize: 20 }),
        box({ marginTop: 18, background: C.blue, padding: '18px 30px', alignSelf: 'flex-start' }, mono('Comprar entradas', { color: C.ink, fontSize: 22 })))),
  ],
  // 3 · preventas
  () => [
    tag('02 · Preventas exclusivas'),
    box({ marginTop: 40 }, title('Antes que', 'nadie', 150)),
    body('Cada fecha abre primero en la app. Si la tenés, te enterás antes y pagás menos.', { marginTop: 40, maxWidth: 860 }),
    box({ marginTop: 70 }, notif('Preventa exclusiva', 'Ace Ventura · abre mañana a las 12, solo en la app de RPC.', 'hace 2 h', 936)),
  ],
  // 4 · sin service charge
  () => [
    tag('03 · Sin service charge'),
    box({ marginTop: 40 }, title('El precio', 'que ves', 150)),
    box({ marginTop: 10 }, title('es el que', 'pagás.', 150, C.lime)),
    body('Comprando desde la app no hay cargo por servicio. Nunca.', { marginTop: 44, maxWidth: 860 }),
  ],
  // 5 · happy hours
  () => [
    tag('04 · Happy hours'),
    box({ marginTop: 40 }, title('Happy', 'hour', 170, C.lime)),
    body('De golpe, por unas horas, una fecha con descuento. Solo en la app.', { marginTop: 36, maxWidth: 860 }),
    box({ marginTop: 56, flexDirection: 'column', border: `3px solid ${C.lime}`, background: 'rgba(157,255,0,.08)', padding: 40, gap: 12 },
      mono('Happy hour · solo en la app', { color: C.lime }),
      display('20% OFF en Infected Mushroom', { fontSize: 62, maxWidth: 860 }),
      box({ marginTop: 14, alignItems: 'baseline', gap: 20 }, mono('Termina en', { fontSize: 20 }), text({ fontFamily: 'Display', fontWeight: 900, fontSize: 76, letterSpacing: -2 }, '02:59:58'))),
  ],
  // 6 · la noti
  () => [
    mono('Estás bailando y te llega…', { color: C.lime, fontSize: 26 }),
    box({ marginTop: 30 }, title('¡Esa noti que', 'te la sube!', 128)),
    box({ marginTop: 70, flexDirection: 'column', gap: 22 },
      notif('¡Te ganaste una cerveza!', 'Saliste sorteado/a entre los 25 fieles de RPC que están en la pista. Pasá por el puesto de merch.', 'ahora', 936),
      notif('En 10 minutos: NAX', 'Closing set en el main. Acercate.', 'hace 8 min', 936)),
  ],
  // 7 · premios
  () => [
    tag('05 · Premios en plena fiesta'),
    box({ marginTop: 40 }, title('Solo con', 'la app', 150)),
    body('Durante la fiesta sorteamos entre los que están adentro y tienen la app de RPC.', { marginTop: 36, maxWidth: 880 }),
    box({ marginTop: 50, flexDirection: 'column' },
      bullet('Cerveza · helado · trago', null, C.lime), bullet('Remera RPC 2027', null, C.lime), bullet('Upgrade al Stage Boiler', null, C.lime)),
    mono('Lo retirás en el puesto de merch', { color: C.lime, marginTop: 34, fontSize: 22 }),
  ],
  // 8 · set times
  () => [
    tag('06 · Set times'),
    box({ marginTop: 40 }, title('Quién toca', 'y a qué hora', 128)),
    body('Los set times salen el día de la fecha. Marcás a quién no te querés perder y te avisamos 10 minutos antes.', { marginTop: 36, maxWidth: 900 }),
    box({ marginTop: 50, flexDirection: 'column' },
      ...[['23:59', 'INA', 'Warm up'], ['02:00', 'Infected Mushroom', 'Live Band & DJ Set'], ['04:30', 'NAX', 'Closing set']].map(([t, a, r]) =>
        box({ gap: 36, alignItems: 'center', borderTop: `2px solid ${C.line}`, padding: '22px 0' }, mono(t, { color: C.blue, fontSize: 30, width: 140 }), box({ flexDirection: 'column' }, display(a, { fontSize: 46 }), mono(r, { fontSize: 18, marginTop: 6 }))))),
  ],
  // 9 · sin señal
  () => [
    tag('07 · Tu entrada sin señal'),
    box({ marginTop: 40 }, title('Sin señal', 'igual entrás', 140)),
    body('Abrís la app en la puerta y listo. Aunque adentro no haya ni una raya.', { marginTop: 40, maxWidth: 880 }),
    box({ marginTop: 60, border: `2px solid ${C.blue}`, background: 'rgba(7,16,29,.85)', boxShadow: '0 0 60px rgba(22,139,255,.35)' },
      h('img', { src: img('INFECTED 2026.png'), style: { width: 260, height: 318, objectFit: 'cover' } }),
      box({ flexDirection: 'column', justifyContent: 'center', gap: 14, padding: '0 40px', flexGrow: 1 },
        mono('Tu entrada', { color: C.blue }),
        display('Infected Mushroom', { fontSize: 52 }),
        mono('General · Sáb 22 ago · Groove', { fontSize: 19 }),
        box({ marginTop: 14, alignItems: 'center', gap: 12, alignSelf: 'flex-start', border: `2px solid ${C.lime}`, padding: '10px 16px' },
          box({ width: 14, height: 14, borderRadius: 7, background: C.lime }), mono('Lista sin conexión', { color: C.lime, fontSize: 19 })))),
  ],
  // 10 · CTA
  () => [
    box({ alignItems: 'center', gap: 30 }, alien(150), tag('Muy pronto', C.lime, true)),
    box({ marginTop: 50 }, title('Bajate la', 'app de RPC', 140)),
    body('Entradas, preventas exclusivas, happy hours, cero service charge y premios en la fiesta.', { marginTop: 36, maxWidth: 900 }),
    box({ marginTop: 56 }, badges()),
    mono('Activá las notificaciones · la noti que te la sube', { color: C.lime, marginTop: 36, fontSize: 20 }),
  ],
]

// ---------- PARA EL JEFE (5) ----------
const BOSS = [
  () => [
    tag('Propuesta · temporada 2027', C.lime, true),
    box({ marginTop: 44 }, title('La app de RPC', 'vende más', 128)),
    body('Un canal de venta propio, directo al celular de cada persona que ya vino o quiere venir.', { marginTop: 40, maxWidth: 900 }),
    box({ marginTop: 56, flexDirection: 'column' },
      bullet('Venta directa', 'Sin intermediarios en cada entrada.'), bullet('Avisos gratis', 'Notificaciones en vez de pauta paga.'), bullet('Urgencia y fidelidad', 'Happy hours, preventas y premios que hacen volver.')),
  ],
  () => [
    tag('1 · Venta directa'),
    box({ marginTop: 40 }, title('Cada entrada', 'por casa', 128)),
    body('Comprando en la app no hay service charge para el público: el precio final baja y la diferencia no se la lleva un tercero.', { marginTop: 40, maxWidth: 920 }),
    box({ marginTop: 56, flexDirection: 'column' },
      bullet('Precio más competitivo', 'El mismo valor de entrada, sin el cargo extra.'),
      bullet('La relación queda en RPC', 'Sabemos quién compra, cuándo y para qué fecha.'),
      bullet('Menos dependencia de ticketeras', 'Las podemos seguir usando, pero no son el único canal.')),
  ],
  () => [
    tag('2 · Avisos sin pagar pauta'),
    box({ marginTop: 40 }, title('La noti', 'reemplaza al anuncio', 112)),
    body('Una notificación llega al celular de quien ya tiene la app. No hay que pagar alcance ni pelear con el algoritmo.', { marginTop: 40, maxWidth: 920 }),
    box({ marginTop: 56, flexDirection: 'column', gap: 20 },
      notif('Preventa exclusiva', 'Ace Ventura · abre mañana a las 12, solo en la app.', 'hace 2 h', 936),
      notif('Últimas entradas', 'Infected Mushroom: quedan 29 de la General.', 'ahora', 936)),
  ],
  () => [
    tag('3 · Urgencia que vende'),
    box({ marginTop: 40 }, title('Ventanas', 'cortas', 150, C.lime)),
    body('Happy hours y preventas exclusivas generan picos de venta en pocas horas, cuando el equipo lo decide.', { marginTop: 40, maxWidth: 920 }),
    box({ marginTop: 56, flexDirection: 'column' },
      bullet('Reactivar una fecha lenta', '"20% OFF por 3 horas" en el momento justo.', C.lime),
      bullet('Llenar la primera tanda rápido', 'Preventa solo para la comunidad de la app.', C.lime),
      bullet('Decidir con datos en vivo', 'La app del equipo muestra el ritmo de venta al minuto.', C.lime)),
  ],
  () => [
    tag('4 · Fidelidad y próximos pasos'),
    box({ marginTop: 40 }, title('Que vuelvan', 'cada fecha', 128)),
    body('Premios en la fiesta, pasaporte y beneficios: hay motivos para tener la app y volver a comprar.', { marginTop: 36, maxWidth: 920 }),
    box({ marginTop: 44, flexDirection: 'column' },
      mono('Qué medir desde el día uno', { color: C.blue, fontSize: 22 }),
      bullet('% de entradas vendidas por la app', null), bullet('Ventas que llegan después de cada noti', null), bullet('Cuántos vuelven a comprar', null)),
    mono('Siguiente paso: desarrollo de la app + sistema de ventas propio', { color: C.lime, marginTop: 36, fontSize: 20 }),
  ],
]

// ---------- LANZAMIENTO DE LA WEB (10) ----------
// Dominio tentativo: cambiarlo acá si queda otro.
const DOMAIN = 'ravepartiescorp.com.ar'
const ORANGE = '#FF6A1A'
const cap = (f) => `data:image/jpeg;base64,${fs.readFileSync(path.join(ROOT, 'capturas', f)).toString('base64')}`
/** Celular con una captura real del sitio adentro (390×844). */
const phone = (file, w = 380, style = {}) => {
  const ih = Math.round(w * 844 / 390)
  return box({ padding: 14, background: '#000', borderRadius: w * 0.16, border: '2px solid rgba(255,255,255,.22)', ...style },
    box({ width: w, height: ih, borderRadius: w * 0.12, overflow: 'hidden' }, h('img', { src: cap(file), style: { width: w, height: ih } })))
}
const capPng = (f) => `data:image/png;base64,${fs.readFileSync(path.join(ROOT, 'capturas', f)).toString('base64')}`
const appPhone = (file, w = 300, style = {}) => box({ width: w, height: Math.round(w * 1617 / 780), borderRadius: w * 0.146, overflow: 'hidden', ...style }, h('img', { src: capPng(file), style: { width: w, height: Math.round(w * 1617 / 780) } }))
const two = (left, right, glow = 'rgba(22,139,255,.30)') => box({ alignItems: 'center', justifyContent: 'space-between', gap: 40 }, box({ flexDirection: 'column', width: 520, gap: 30 }, ...left),
  box({ position: 'relative', alignItems: 'center', justifyContent: 'center' }, box({ position: 'absolute', top: -80, left: -120, right: -120, bottom: -80, backgroundImage: `radial-gradient(circle at 50% 50%, ${glow} 0%, transparent 62%)` }), right))
const domainPill = (size = 40, align = 'flex-start') => box({ alignSelf: align, alignItems: 'center', gap: 16, background: C.paper, padding: '18px 28px' },
  text({ fontFamily: 'Display', fontWeight: 900, fontSize: size, letterSpacing: -1, color: C.ink }, DOMAIN))
const check = (t, color = C.lime) => box({ alignItems: 'center', gap: 16 }, box({ width: 14, height: 14, background: color }), text({ fontFamily: 'Display', fontWeight: 700, fontSize: 30, color: C.paper }, t))
const blurPhone = (w = 400) => box({ width: w, height: w * 2.05, borderRadius: w * 0.16, border: '2px solid rgba(255,255,255,.22)', background: 'linear-gradient(160deg,#0f4585 0%,#061426 45%,#02040A 85%)', flexDirection: 'column', alignItems: 'center', paddingTop: 120 },
  text({ fontFamily: 'Display', fontWeight: 500, fontSize: 92, color: 'rgba(255,255,255,.9)', letterSpacing: -3 }, '04:41'),
  box({ marginTop: 50, flexDirection: 'column', gap: 18, width: w - 60 },
    ...[0, 1].map((k) => box({ background: 'rgba(255,255,255,.12)', borderRadius: 26, padding: 22, gap: 18, alignItems: 'center' },
      h('img', { src: APPICON, style: { width: 58, height: 58, borderRadius: 14 } }),
      box({ flexDirection: 'column', gap: 10, flexGrow: 1 },
        box({ justifyContent: 'space-between' }, mono('RPC', { fontSize: 18, color: '#fff', letterSpacing: 2 }), mono(k ? 'hace 6 min' : 'ahora', { fontSize: 16, letterSpacing: 1 })),
        box({ height: 16, width: '85%', background: 'rgba(255,255,255,.55)', borderRadius: 8 }),
        box({ height: 12, width: '95%', background: 'rgba(255,255,255,.28)', borderRadius: 6 }),
        box({ height: 12, width: '60%', background: 'rgba(255,255,255,.28)', borderRadius: 6 }))))),
  box({ marginTop: 'auto', marginBottom: 60, border: `2px solid ${C.lime}`, padding: '12px 22px', background: 'rgba(2,4,10,.7)' }, mono('Muy pronto', { color: C.lime, fontSize: 20 })))
const soonBadge = (icon, store) => box({ alignItems: 'center', gap: 16, background: '#000', border: '2px solid rgba(255,255,255,.45)', borderRadius: 18, padding: '16px 26px' },
  h('img', { src: icon, style: { width: 40, height: 40 } }),
  box({ flexDirection: 'column' }, text({ fontFamily: 'Display', fontWeight: 500, fontSize: 18, color: '#fff' }, 'Próximamente en'), text({ fontFamily: 'Display', fontWeight: 700, fontSize: 32, color: '#fff', letterSpacing: -1 }, store)))

const WEB = [
  // 1 · portada
  () => [two([
    tag('Nueva web', C.lime, true),
    title('RPC tiene', 'casa nueva.', 104, C.blue),
    body('Todas las fechas, las entradas y lo nuevo de RPC antes que nadie. En un solo lugar.'),
    domainPill(38),
  ], phone('home-getout.jpg', 360))],
  // 2 · tickets
  () => [two([
    tag('Comprá tus tickets', C.blue),
    title('Todas las', 'fechas.', 110, C.blue),
    body('Tocás una fecha y ves todas las entradas con su precio. Sin vueltas.'),
    box({ flexDirection: 'column', gap: 16 }, check('Passline o CentralTicket'), check('O con un RRPP oficial')),
  ], phone('tickets-precios.jpg', 360))],
  // 3 · RRPP
  () => [two([
    tag('RRPP oficiales', ORANGE),
    title('Sin service', 'charge.', 104, ORANGE),
    body('Escribile por WhatsApp a un RRPP oficial y te ahorrás el cargo.'),
    body('¿No sabés a quién? Tirate un Random RRPP.', { color: C.paper, fontWeight: 700 }),
  ], phone('rrpp-random.jpg', 360))],
  // 4 · landing Año Nuevo
  () => [two([
    tag('Cada fecha, su landing', ORANGE),
    title('Año nuevo', 'en Groove.', 100, ORANGE),
    body('Javier Bússola open to close. Lineup, cómo llegar, entradas y RRPP en su página.'),
    mono('31 DIC · Después del brindis', { color: ORANGE, fontSize: 22 }),
  ], phone('landing-ny-artista.jpg', 360))],
  // 5 · landing Get Out
  () => [two([
    tag('Get Out of the City', C.warn),
    title('Mirala antes', 'de ir.', 100, C.warn),
    body('Sets completos de ediciones anteriores, en video, dentro de la landing de Get Out.'),
    mono('20 & 21 FEB · Estancia Shibumi', { color: C.warn, fontSize: 22 }),
  ], phone('landing-go-videos.jpg', 360))],
  // 6 · enterate primero
  () => [two([
    tag('Antes que nadie', C.lime, true),
    title('Enterate', 'primero.', 90, C.lime),
    body('Cada fecha nueva se publica en la web con su landing: lineup, precios y RRPP, el mismo día que se anuncia.'),
    box({ flexDirection: 'column', gap: 16 }, check('Cada fecha, en el menú'), check('Precios y tandas al día'), check('@ravepartiescorp, siempre')),
  ], phone('menu.jpg', 360), 'rgba(157,255,0,.22)')],
  // 7 · conocenos (RPC HQ)
  () => [two([
    tag('RPC HQ', C.blue),
    title('Conocenos', 'más.', 80, C.blue),
    body('Sets completos, docus y series en video. +30 años en la escena, desde adentro.'),
    check('Del canal de YouTube de RPC', C.blue),
  ], phone('hq-videos.jpg', 360))],
  // 8 · la app: en vivo, quién está en la cabina
  () => [two([
    tag('La app de RPC · Muy pronto', C.lime, true),
    title('Se viene', 'la app.', 112, C.lime),
    body('Así se va a ver en plena fiesta: quién está en la cabina, ahora.'),
    body('Lo demás, muy pronto vas a descubrirlo.', { color: C.paper, fontWeight: 700 }),
  ], appPhone('app-live.png', 360), 'rgba(157,255,0,.22)')],
  // 9 · la app: el lema, con la pantalla bloqueada
  () => [
    box({ flexDirection: 'column', alignItems: 'center', gap: 26 },
      mono('Estás bailando y te llega…', { color: C.lime, fontSize: 24 }),
      title('Esa noti que', 'te la sube.', 92, C.lime, { justifyContent: 'center', lineHeight: 1.02 }),
      box({ position: 'relative', justifyContent: 'center' },
        box({ position: 'absolute', top: -40, left: -200, right: -200, bottom: -40, backgroundImage: 'radial-gradient(circle at 50% 45%, rgba(22,139,255,.35) 0%, transparent 60%)' }),
        appPhone('app-lock.png', 250)),
      box({ gap: 22 }, soonBadge(APPLE, 'App Store'), soonBadge(PLAY, 'Google Play'))),
  ],
  // 10 · cierre
  () => [
    box({ flexDirection: 'column', alignItems: 'center', gap: 34 },
      alien(220),
      title('Guardala en', 'favoritos.', 100, C.blue, { justifyContent: 'center' }),
      domainPill(52, 'center'),
      box({ gap: 14, flexWrap: 'wrap', justifyContent: 'center', width: 900 }, ...['Fechas', 'Tickets', 'RRPP', 'RPC HQ'].map((t) => box({ border: `2px solid ${C.line}`, padding: '10px 18px' }, mono(t, { color: C.paper, fontSize: 20 })))),
      text({ fontFamily: 'Display', fontWeight: 700, fontSize: 34, color: C.paper, textAlign: 'center' }, 'No venimos del pasado, nos adelantamos al futuro.'),
      mono('+30 años en la escena · Since 1996', { color: C.lime, fontSize: 20 })),
  ],
]

async function render(content, meta, out) {
  const tree = frame(meta, ...content())
  const svgStr = await satori(tree, { width: W, height: H, fonts: FONTS })
  const png = new Resvg(svgStr, { fitTo: { mode: 'width', value: W }, font: { loadSystemFonts: false } }).render().asPng()
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, png)
  console.log('✓', path.relative(ROOT, out))
}

const only = process.argv[2]
if (!only || only === 'instagram') for (let i = 0; i < IG.length; i++) await render(IG[i], { n: i + 1, total: IG.length, kind: 'ig' }, path.join(ROOT, 'instagram', `rpc-app-${String(i + 1).padStart(2, '0')}.png`))
if (!only || only === 'jefe') for (let i = 0; i < BOSS.length; i++) await render(BOSS[i], { n: i + 1, total: BOSS.length, kind: 'jefe' }, path.join(ROOT, 'jefe', `rpc-app-ventas-${i + 1}.png`))
if (!only || only === 'web') for (let i = 0; i < WEB.length; i++) await render(WEB[i], { n: i + 1, total: WEB.length, kind: 'ig' }, path.join(ROOT, 'web', `rpc-web-${String(i + 1).padStart(2, '0')}.png`))
if (only && only.startsWith('web:')) { const i = +only.split(':')[1] - 1; await render(WEB[i], { n: i + 1, total: WEB.length, kind: 'ig' }, path.join(ROOT, 'web', `rpc-web-${String(i + 1).padStart(2, '0')}.png`)) }
