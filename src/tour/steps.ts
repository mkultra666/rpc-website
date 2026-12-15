import { useDemo } from '../store/demo'
import { POOLS, PRIZES, prizeCode } from '../data/live'
import { RAVER } from '../data/raver'
import { rootFile } from '../lib/assets'

/**
 * PASOS DEL TOUR
 * Hay dos: el del sitio público (lo que ve el que va a la fiesta) y el de la
 * app del equipo. Cada paso navega, prepara el estado y resalta un bloque.
 */
export interface Step {
  to: string
  title: string
  text: string
  focus?: string
  prep?: () => void
  /** paso de login: el tour espera que la persona toque el botón y avanza solo */
  waitFor?: () => boolean
  /** botón para saltar a la otra app */
  link?: { href: string; label: string }
}

const S = () => useDemo.getState()

/** Si no se sorteó nada todavía, el tour deja un premio de ejemplo. */
function ensurePrize() {
  if (!S().raverIn) S().loginRaver()
  if (S().inbox.some((p) => p.kind === 'premio')) return
  const pr = PRIZES[0]
  S().sendLive(
    { kind: 'sorteo', eventId: 'happy-new-year-2027-javier-bussola', title: `${pr.emoji} ${pr.item}`, audience: POOLS[0].label, reach: 1, winners: [RAVER.name] },
    { kind: 'premio', eventId: 'happy-new-year-2027-javier-bussola', title: pr.title, body: pr.body.replace('{n}', '25'), prize: { item: pr.item, emoji: pr.emoji, where: pr.where, code: prizeCode() } },
  )
}

export const PUBLIC_STEPS: Step[] = [
  { to: '/', title: 'La portada', text: 'Las fechas reales pasan en el hero: año nuevo con Javier Bússola en Groove y Get Out of the City con Blazy. Cada una tiene su landing con precios, RRPP y compra. Abajo, la agenda de RPC.', focus: 'hero-cta' },
  { to: '/app', title: 'La app de RPC', text: 'Próximamente: la app de RPC. Vas a comprar entradas, tener preventas exclusivas, cero service charge, sorteos y regalos en plena fiesta, y saber qué DJ está en la cabina. Cuándo sale, te enterás en el Instagram @ravepartiescorp.', focus: 'app-badges' },
  { to: '/agenda', title: 'La agenda', text: 'Todas las fechas, la más próxima primero. Tocá una y se despliega con todos sus precios y el botón de compra.' },
  { to: '/evento/happy-new-year-2027-javier-bussola', title: 'La landing', text: 'Cada fecha tiene la suya: lineup, cómo llegar, precios, y los RRPP oficiales para comprar sin service charge. Si no sabés a quién, Random RRPP.', focus: 'hero-cta' },
  { to: '/tribu', title: 'Ingresá a tu cuenta', text: 'Sin contraseña: link al mail, Google o código por WhatsApp. Tocá "Entrar como raver demo".', focus: 'raver-demo', prep: () => S().logoutRaver(), waitFor: () => S().raverIn },
  { to: '/tribu', title: 'Tus entradas', text: 'Tu entrada vive en la app de RPC y funciona sin señal. Cuando salga la app de RPC: preventas exclusivas y sin service charge.', focus: 'wallet', prep: () => { if (!S().raverIn) S().loginRaver() } },
  { to: '/tribu/pasaporte', title: 'El pasaporte', text: 'Un sello por cada noche, niveles y beneficios para los que vienen siempre.', focus: 'unlock-stamp', prep: () => { if (!S().raverIn) S().loginRaver() } },
  { to: '/tribu', title: 'Premios en plena fiesta', text: 'Estás bailando y te llega por notificación: "¡Te ganaste una cerveza!". Esa noti que te la sube. Es solo para quienes tienen la app y se retira en el puesto de merch. Los sorteos los manda el equipo desde su app.', focus: 'prizes', prep: ensurePrize },
  { to: '/', title: 'La app del equipo', text: 'Lo interno va en una app aparte: Javi, Caro, Isa y Jimmy, un solo panel con acceso a todo. Ventas, producción, finanzas, comunicación, puerta y sorteos.', link: { href: rootFile('staff/'), label: 'Abrir la app del equipo' } },
]

export const STAFF_STEPS: Step[] = [
  { to: '/backstage', title: 'Entrá', text: 'Los cuatro entran con su nombre y ven exactamente lo mismo. Tocá "Javi".', focus: 'login-javi', prep: () => S().logoutAdmin(), waitFor: () => S().role !== null },
  { to: '/backstage', title: 'Un solo panel', text: 'Alertas, las fechas activas, la plata de cada una y lo que hizo cada uno del equipo.', focus: 'alerts', prep: () => { if (!S().role) S().loginAdmin('javi'); S().setEvent('happy-new-year-2027-javier-bussola') } },
  { to: '/backstage/ventas', title: 'Ventas', text: 'Año Nuevo con Javier Bússola contra la edición anterior, pronóstico de sold out y cuándo abrir la 2ª tanda. Se mueve en vivo.', focus: 'curve', prep: () => { if (!S().role) S().loginAdmin('javi'); S().setEvent('happy-new-year-2027-javier-bussola') } },
  { to: '/backstage/produccion', title: 'Producción', text: 'Cada fecha es un proyecto con su lista de tareas. Lo atrasado se marca y se avisa por WhatsApp.', focus: 'kanban', prep: () => { if (!S().role) S().loginAdmin('javi'); S().setEvent('get-out-of-the-city-2027') } },
  { to: '/backstage/ezpost', title: 'Comunicación', text: 'Tocá "Generar campaña": flyer, historia, textos y WhatsApp de toda la fecha, en segundos.', focus: 'ezpost-generate', prep: () => { if (!S().role) S().loginAdmin('javi'); S().setEvent('get-out-of-the-city-2027') } },
  { to: '/backstage/puerta', title: 'La puerta', text: 'La noche de la fiesta: escaneás el QR y la pantalla se pone verde, amarilla o roja. Funciona sin conexión.', focus: 'door', prep: () => { if (!S().role) S().loginAdmin('javi'); S().setEvent('happy-new-year-2027-javier-bussola') } },
  { to: '/backstage/envivo', title: 'Sorteos en vivo', text: 'Tocá "Sortear y avisar": una cerveza entre los 25 más fieles que están adentro. Si tenés el sitio abierto en otra pestaña con la cuenta demo, le llega ahí.', focus: 'raffle-go', prep: () => { if (!S().role) S().loginAdmin('javi'); S().setEvent('happy-new-year-2027-javier-bussola') } },
  { to: '/backstage', title: 'Listo', text: 'Esta app se instala aparte en el celu de cada uno (Compartir → Agregar a inicio). El sitio público es otra app, la de la gente.', link: { href: rootFile(''), label: 'Ver el sitio público' } },
]
