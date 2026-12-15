import { motion } from 'framer-motion'
import { useState } from 'react'
import { BadgePercent, Bell, BellRing, Clock, Gift, Headphones, Lock, Ticket, WifiOff } from 'lucide-react'
import { Phone } from '../../components/widgets'
import { StoreBadges } from '../../components/StoreBadges'
import { asset, rootFile } from '../../lib/assets'
import { IgBanner } from '../../components/Instagram'

/**
 * LA APP DE RPC — PRÓXIMAMENTE. La web sale primero; esta sección vende la app que viene:
 * todo en futuro ("vas a poder…") y un "Avisame cuando salga" para juntar interesados.
 * Se usa en la portada y como página propia (/app).
 */

const easeOut = [0.16, 1, 0.3, 1] as const

export const APP_BENEFITS = [
  { icon: Ticket, title: 'Tus entradas', text: 'Vas a comprar en dos toques y a tu nombre. Quedan guardadas en el celu.' },
  { icon: Lock, title: 'Preventas exclusivas', text: 'Vas a enterarte antes que nadie y comprar al mejor precio, solo en la app.' },
  { icon: Headphones, title: 'Quién toca ahora', text: 'Te avisamos qué DJ está en la cabina y quién sigue, para que no te pierdas a nadie.' },
  { icon: BadgePercent, title: 'Sin service charge', text: 'Comprando en la app no vas a pagar cargo por servicio. Nunca.' },
  { icon: Gift, title: 'Sorteos en plena fiesta', text: 'Solo para quienes tengan la app: cerveza, helado, remera, upgrade al Boiler. Lo vas a retirar en el puesto de merch.' },
  { icon: Clock, title: 'Set times y avisos', text: 'Los set times el día de la fecha y una noti 10 minutos antes de los que no te querés perder.' },
  { icon: WifiOff, title: 'Tu entrada sin señal', text: 'Vas a abrir la app en la puerta y entrar, aunque en el lugar no haya señal.' },
  { icon: BellRing, title: 'Todo por notificación', text: 'Preventas, sorteos, regalos y quién está tocando: te va a llegar al celu, aunque lo tengas en el bolsillo.' },
]

function LockScreen() {
  const notis = [
    ['🔥 ¡Te regalamos el Boiler!', 'Acercate con 3 amigos a la entrada del Boiler y mostrá la app: los cuatro pasan gratis.', 'ahora'],
    ['¡Te ganaste una cerveza!', 'Saliste sorteado/a entre los 25 fieles de RPC que están en la pista. Pasá por el puesto de merch y mostrá la app 🍺', 'hace 6 min'],
  ]
  return (
    <Phone className="shadow-[0_40px_120px_-20px_rgba(22,139,255,.5)]">
      <div className="absolute inset-0 flex flex-col bg-[radial-gradient(circle_at_50%_0%,#0f4585_0%,#061426_45%,#02040A_80%)] px-2.5 pt-12">
        <div className="text-center">
          <div className="text-[11px] text-white/70">Domingo</div>
          <div className="text-[52px] leading-none font-semibold tracking-tight tabular-nums">04:41</div>
        </div>
        <div className="mt-6 space-y-2">
          {notis.map(([t, d, w], i) => (
            <motion.div key={t} initial={{ opacity: 0, y: -24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.5 + i * 0.45, type: 'spring', damping: 18 }}
              className="flex gap-2.5 rounded-[14px] bg-white/12 p-2.5 backdrop-blur-xl">
              <img src={rootFile('icons/icon-192.png')} alt="" className="size-8 shrink-0 rounded-[8px]" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2"><b className="text-[11px]">RPC</b><span className="text-[10px] text-white/50">{w}</span></div>
                <div className="text-[12.5px] leading-snug font-bold">{t}</div>
                <div className="text-[12px] leading-snug text-white/75">{d}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Phone>
  )
}

export function AppSection({ page = false }: { page?: boolean }) {
  return (
    <section id="app" className={`relative isolate overflow-hidden border-y border-line ${page ? '' : 'my-28'}`}>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_30%,rgba(22,139,255,.25),transparent_55%),radial-gradient(ellipse_at_10%_90%,rgba(157,255,0,.10),transparent_50%)]" />
      <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-[clamp(16px,4vw,56px)] py-20 lg:grid-cols-[1fr_auto]">
        <div>
          <span className="label flex w-fit items-center gap-2 border border-lime px-2.5 py-1 text-[10px]! text-lime"><BellRing size={12} /> La app de RPC · Próximamente</span>
          <motion.h2 initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: easeOut }}
            className="display mt-5 max-w-[14ch] text-[clamp(44px,7vw,104px)]">Se viene la app <span className="chrome-text">de RPC</span></motion.h2>
          <p className="mt-6 max-w-[52ch] text-lg text-[#C2D2E2]">Vas a poder comprar tus entradas en dos toques, enterarte primero de las preventas, saber qué DJ está en la cabina y no pagar service charge. Y en plena fiesta, sorteos que te llegan por notificación: <b className="text-paper">esa noti que te la sube.</b></p>
          <div data-tour="app-badges" className="mt-8 w-fit"><StoreBadges /></div>
          <p className="mono mt-3 text-[10.5px] text-muted">iPhone y Android · gratis · llega pronto</p>
          <Notify className="mt-8" />

          {/* entrada suave: la grilla aparece entera con un fundido lento y el contenido se enciende de a poco */}
          <motion.div className="mt-6 grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-4"
            initial="off" whileInView="on" viewport={{ once: true, amount: 0.25 }}
            variants={{ off: { opacity: 0 }, on: { opacity: 1, transition: { duration: 1.2, ease: 'easeOut', staggerChildren: 0.12, delayChildren: 0.25 } } }}>
            {APP_BENEFITS.map((b) => (
              <div key={b.title} className="bg-ink/85 p-5 backdrop-blur">
                <motion.div variants={{ off: { opacity: 0, y: 6 }, on: { opacity: 1, y: 0, transition: { duration: 1.3, ease: [0.25, 0.1, 0.25, 1] } } }}>
                  <b.icon size={22} className="text-acc" />
                  <div className="mt-3 text-lg leading-tight font-black uppercase tracking-tight">{b.title}</div>
                  <p className="mt-1.5 text-sm text-muted">{b.text}</p>
                </motion.div>
              </div>
            ))}
          </motion.div>
        </div>

        <div className="mx-auto">
          <div className="mb-6 text-center">
            <span className="eyebrow text-acc2!">Estás bailando y te llega…</span>
            <div className="mt-2 text-[clamp(26px,3vw,36px)] leading-none font-black uppercase tracking-tight">¡Esa noti que <span className="text-acc">te la sube!</span></div>
          </div>
          <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-start sm:gap-6">
            <motion.div initial={{ opacity: 0, y: 40, rotate: 3 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: easeOut }}>
              <LockScreen />
            </motion.div>
            <motion.div className="sm:mt-16" initial={{ opacity: 0, y: 60, rotate: -3 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.15, ease: easeOut }}>
              <LiveScreen />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Foto del DJ en cabina. Si todavía no está assets/artistas/nax.jpg, se ve una foto de pista. */
const NAX_PHOTO = 'artistas/nax.jpg'
const FALLBACK_PHOTO = 'notas_magic15-2000pista.jpg'

/** La app abierta en plena noche: quién está en la cabina ahora y quién sigue. */
function LiveScreen() {
  const [src, setSrc] = useState(asset(NAX_PHOTO))
  return (
    <Phone className="shadow-[0_40px_120px_-20px_rgba(157,255,0,.35)]">
      <div className="absolute inset-0 flex flex-col bg-ink" data-tour="app-live">
        <div className="flex items-center justify-between px-4 pt-10 pb-2">
          <img src={rootFile('icons/icon-192.png')} alt="" className="size-6 rounded-[6px]" />
          <span className="label flex items-center gap-1.5 text-[8.5px]! text-lime"><span className="pulse-dot" /> En vivo · Groove</span>
        </div>
        <div className="relative mx-3 overflow-hidden rounded-[18px]">
          <img src={src} onError={() => setSrc(asset(FALLBACK_PHOTO))} alt="NAX en la cabina" className="aspect-[4/5] w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-3.5">
            <div className="label flex items-center gap-1.5 text-[8.5px]! text-lime"><Headphones size={11} /> En la cabina ahora</div>
            <div className="display mt-1 text-[44px] leading-[.85]">NAX</div>
            <div className="mono mt-1.5 text-[9.5px] text-white/70">Closing set · 04:30 → 07:00</div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/15"><div className="h-full w-[16%] rounded-full bg-lime" /></div>
          </div>
        </div>
        <div className="mx-3 mt-2.5 flex items-center justify-between rounded-[14px] bg-white/8 px-3 py-2.5">
          <div><div className="mono text-[8.5px] text-white/50">Después</div><div className="text-[12px] font-bold">Cierre · luces arriba</div></div>
          <span className="mono text-[9px] text-white/60">07:00</span>
        </div>
        <div className="mx-3 mt-2 flex items-center gap-2 rounded-[14px] border border-lime/40 bg-lime/10 px-3 py-2.5">
          <Bell size={13} className="shrink-0 text-lime" />
          <span className="text-[10.5px] leading-snug">Te avisamos cuando cambia el DJ</span>
        </div>
      </div>
    </Phone>
  )
}

/** "¿Cuándo sale?": el lanzamiento de la app se anuncia en el Instagram de RPC. */
function Notify({ className = '' }: { className?: string }) {
  return (
    <div id="avisame" className={className}>
      <div className="label mb-2 text-[10px]! text-lime">¿Cuándo sale?</div>
      <IgBanner text="Te vas a enterar en el Instagram de Rave Parties Corp. Seguinos y sé de los primeros en tenerla." />
    </div>
  )
}

/** Página /app */
export default function LaApp() {
  return (
    <div>
      <AppSection page />
      <section className="mx-auto max-w-[1400px] px-[clamp(16px,4vw,56px)] py-16">
        <h2 className="display text-[clamp(32px,4.6vw,56px)]">Lo que vas a tener con la app</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            ['Preventas', 'Cada fecha va a abrir primero en la app. Con la app te enterás antes y pagás menos.'],
            ['Sorteos de la noche', 'Durante la fiesta vamos a sortear entre los que están adentro y tienen la app. El premio se retira en el puesto de merch.'],
            ['Regalos sorpresa', 'En plena noche te puede llegar: "Acercate con 3 amigos al Boiler, les regalamos el acceso". Solo con la app.'],
            ['Sin cargos extra', 'El precio que ves va a ser el que pagás. Sin service charge comprando desde la app.'],
          ].map(([t, d]) => (
            <div key={t} className="border border-line bg-ink-2/70 p-6"><div className="text-xl font-black uppercase tracking-tight">{t}</div><p className="mt-2 text-sm text-muted">{d}</p></div>
          ))}
        </div>
        <StoreBadges className="mt-10" />
      </section>
    </div>
  )
}
