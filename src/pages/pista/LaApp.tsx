import { motion } from 'framer-motion'
import { useState } from 'react'
import { BadgePercent, BellRing, Clock, Gift, Lock, Ticket, WifiOff, Zap } from 'lucide-react'
import { useCountdown } from '../../components/widgets'
import { now as clock } from '../../lib/clock'
import { Phone } from '../../components/widgets'
import { StoreBadges } from '../../components/StoreBadges'
import { rootFile } from '../../lib/assets'
import { toast } from '../../store/toast'

/**
 * LA APP DE RPC — PRÓXIMAMENTE. La web sale primero; esta sección vende la app que viene:
 * todo en futuro ("vas a poder…") y un "Avisame cuando salga" para juntar interesados.
 * Se usa en la portada y como página propia (/app).
 */

const easeOut = [0.16, 1, 0.3, 1] as const

export const APP_BENEFITS = [
  { icon: Ticket, title: 'Tus entradas', text: 'Vas a comprar en dos toques y a tu nombre. Quedan guardadas en el celu.' },
  { icon: Lock, title: 'Preventas exclusivas', text: 'Vas a enterarte antes que nadie y comprar al mejor precio, solo en la app.' },
  { icon: Zap, title: 'Happy hours', text: 'Ventanas cortas con descuento, solo en la app. Te va a llegar una notificación cuando arranquen.' },
  { icon: BadgePercent, title: 'Sin service charge', text: 'Comprando en la app no vas a pagar cargo por servicio. Nunca.' },
  { icon: Gift, title: 'Sorteos en plena fiesta', text: 'Solo para quienes tengan la app: cerveza, helado, remera, upgrade al Boiler. Lo vas a retirar en el puesto de merch.' },
  { icon: Clock, title: 'Set times y avisos', text: 'Los set times el día de la fecha y una noti 10 minutos antes de los que no te querés perder.' },
  { icon: WifiOff, title: 'Tu entrada sin señal', text: 'Vas a abrir la app en la puerta y entrar, aunque en el lugar no haya señal.' },
  { icon: BellRing, title: 'Todo por notificación', text: 'Preventas, happy hours, sorteos y set times: te va a llegar al celu, aunque lo tengas en el bolsillo.' },
]

function LockScreen() {
  const notis = [
    ['¡Te ganaste una cerveza!', 'Saliste sorteado/a entre los 25 fieles de RPC que están en la pista. Pasá por el puesto de merch y mostrá la app 🍺', 'ahora'],
    ['⏰ En 10 minutos: Blazy', 'Arranca en el main stage. Acercate.', 'hace 4 min'],
    ['⚡ Happy hour en la app', 'Comprando en las próximas 3 h tenés 20% OFF en la próxima fecha.', 'hace 12 min'],
  ]
  return (
    <Phone className="shadow-[0_40px_120px_-20px_rgba(22,139,255,.5)]">
      <div className="absolute inset-0 flex flex-col bg-[radial-gradient(circle_at_50%_0%,#0f4585_0%,#061426_45%,#02040A_80%)] px-2.5 pt-12">
        <div className="text-center">
          <div className="text-[11px] text-white/70">Sábado 20 de febrero</div>
          <div className="text-[52px] leading-none font-semibold tracking-tight tabular-nums">21:12</div>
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

/**
 * HAPPY HOUR — ventana corta con descuento, solo comprando en la app.
 * Vista previa de cómo va a ser (no es una promo real).
 * TODO PRODUCCIÓN: los arma el equipo desde su app (fecha, % y duración) y salen por notificación.
 */
export function HappyHour() {
  const [end] = useState(() => clock() + 3 * 3600_000 - 60_000)
  const c = useCountdown(new Date(end))
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    <div className="relative overflow-hidden border border-lime bg-lime/[.07] p-5 shadow-[0_0_50px_-16px_rgba(157,255,0,.7)] sm:p-6" data-tour="happy-hour">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center bg-lime text-ink"><Zap size={24} fill="currentColor" /></span>
          <div>
            <div className="label text-[10px]! text-lime">Así va a ser un happy hour · solo en la app</div>
            <div className="mt-1 text-[clamp(22px,2.6vw,32px)] leading-none font-black uppercase tracking-tight">20% OFF en la próxima fecha</div>
            <p className="mt-1.5 text-sm text-[#C2D2E2]">Te llega la noti y tenés 3 horas para comprar con descuento desde la app.</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="eyebrow text-[9px]!">Termina en</div>
            <div className="text-3xl leading-none font-black tabular-nums">{pad(c.h)}:{pad(c.m)}:{pad(c.s)}</div>
          </div>
        </div>
      </div>
    </div>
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
          <p className="mt-6 max-w-[52ch] text-lg text-[#C2D2E2]">Vas a poder comprar tus entradas en dos toques, enterarte primero de las preventas, aprovechar happy hours y no pagar service charge. Y en plena fiesta, sorteos que te llegan por notificación: <b className="text-paper">esa noti que te la sube.</b></p>
          <div data-tour="app-badges" className="mt-8 w-fit"><StoreBadges /></div>
          <p className="mono mt-3 text-[10.5px] text-muted">iPhone y Android · gratis · llega pronto</p>
          <Notify className="mt-8" />

          <div className="mt-12"><HappyHour /></div>

          <div className="mt-6 grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-4">
            {APP_BENEFITS.map((b, i) => (
              <motion.div key={b.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05, duration: 0.6, ease: easeOut }}
                className="bg-ink/85 p-5 backdrop-blur">
                <b.icon size={22} className="text-acc" />
                <div className="mt-3 text-lg leading-tight font-black uppercase tracking-tight">{b.title}</div>
                <p className="mt-1.5 text-sm text-muted">{b.text}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mx-auto">
          <div className="mb-6 text-center">
            <span className="eyebrow text-acc2!">Estás bailando y te llega…</span>
            <div className="mt-2 text-[clamp(26px,3vw,36px)] leading-none font-black uppercase tracking-tight">¡Esa noti que <span className="text-acc">te la sube!</span></div>
          </div>
          <motion.div initial={{ opacity: 0, y: 40, rotate: 3 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: easeOut }}>
            <LockScreen />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/** "Avisame cuando salga": deja WhatsApp o mail para el lanzamiento de la app.
 * TODO PRODUCCIÓN: guardar en la base (tabla app_waitlist) y mandar el aviso el día del lanzamiento. */
function Notify({ className = '' }: { className?: string }) {
  const [v, setV] = useState('')
  const [done, setDone] = useState(() => !!localStorage.getItem('rpc-app-avisame'))
  const ok = /\S+@\S+\.\S+/.test(v) || v.replace(/\D/g, '').length >= 8
  const send = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ok) return
    localStorage.setItem('rpc-app-avisame', v)
    setDone(true)
    toast('¡Listo! Vas a ser de los primeros en tener la app de RPC.', 'ok')
  }
  return (
    <div id="avisame" className={`border border-lime/60 bg-lime/[.06] p-5 ${className}`}>
      <div className="label text-[10px]! text-lime">Avisame cuando salga</div>
      {done
        ? <p className="mt-2 text-sm text-[#C2D2E2]"><b className="text-paper">Ya estás en la lista.</b> Te avisamos apenas la app de RPC esté en las tiendas, con una preventa de bienvenida.</p>
        : (
          <form onSubmit={send} className="mt-3 flex flex-col gap-2 sm:flex-row">
            <label className="sr-only" htmlFor="avisame-in">Tu WhatsApp o mail</label>
            <input id="avisame-in" value={v} onChange={(e) => setV(e.target.value)} placeholder="Tu WhatsApp o mail" autoComplete="email"
              className="min-w-0 flex-1 border border-line-2 bg-ink px-4 py-3 text-sm outline-none focus:border-lime" />
            <button disabled={!ok} className="label clip-cut bg-lime px-5 py-3 text-[11px]! font-bold text-ink disabled:opacity-40">Avisame</button>
          </form>
        )}
      <p className="mono mt-2 text-[10px] text-muted">Los primeros en la lista van a tener una preventa de bienvenida.</p>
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
            ['Happy hours', 'De golpe, por unas horas, una fecha con descuento. Te llega la noti y tenés 3 horas para aprovecharlo.'],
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
