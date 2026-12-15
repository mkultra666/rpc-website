import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { BellRing, Check, Download, Plus, Share, Smartphone, Store, X } from 'lucide-react'
import { askPush, pushPermission, systemNotify, useInstall } from '../lib/app'
import { hhmm, timeAgo } from '../lib/format'
import { eventById } from '../data/events'
import { useDemo } from '../store/demo'
import { toast } from '../store/toast'
import { Btn, Modal, SectionHead } from './ui'
import { StoreBadges } from './StoreBadges'
import { rootFile } from '../lib/assets'

// ---------- banner: así cae el aviso en el celu ----------

/** Aparece arriba cuando llega un aviso de la noche (fuera del backstage, que ya muestra el celu). */
export function LiveBanner() {
  const incoming = useDemo((s) => s.incoming)
  const clear = useDemo((s) => s.clearIncoming)
  const loc = useLocation()
  const nav = useNavigate()
  const show = !!incoming && !loc.pathname.startsWith('/backstage')
  useEffect(() => {
    if (!incoming) return
    const t = setTimeout(clear, 8000)
    return () => clearTimeout(t)
  }, [incoming, clear])
  return (
    <AnimatePresence>
      {show && incoming && (
        <motion.button key={incoming.id} initial={{ y: -120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -120, opacity: 0 }} transition={{ type: 'spring', damping: 20 }}
          drag="y" dragConstraints={{ top: -200, bottom: 0 }} onDragEnd={(_, i) => { if (i.offset.y < -30) clear() }}
          onClick={() => { clear(); nav('/tribu') }}
          className="fixed top-3 left-1/2 z-[400] flex w-[min(420px,calc(100vw-20px))] -translate-x-1/2 gap-3 rounded-[18px] border border-white/10 bg-[#141a26]/95 p-3 text-left shadow-[0_20px_60px_-10px_rgba(0,0,0,.9)] backdrop-blur-xl"
          role="status" aria-live="assertive">
          <img src={rootFile('icons/icon-192.png')} alt="" className="size-10 shrink-0 rounded-[10px]" />
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2"><b className="text-[12px] tracking-wide">RPC</b><span className="text-[11px] text-white/50">ahora</span></span>
            <span className="block text-[14px] leading-snug font-bold">{incoming.title}</span>
            <span className="block text-[13px] leading-snug text-white/75">{incoming.body}</span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  )
}

// ---------- premios y avisos en la billetera ----------

export function NightInbox() {
  const { inbox, redeemPrize } = useDemo()
  if (!inbox.length) return null
  const prizes = inbox.filter((p) => p.kind === 'premio')
  const notices = inbox.filter((p) => p.kind === 'aviso').slice(0, 4)
  return (
    <section className="mb-10" data-tour="prizes">
      <SectionHead title="Premios de la noche" eyebrow={`${prizes.filter((p) => !p.prize?.redeemed).length} para retirar`} />
      <div className="grid gap-3 lg:grid-cols-2">
        {prizes.map((p) => {
          const done = !!p.prize?.redeemed
          return (
            <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
              className={`flex flex-col gap-3 border p-5 ${done ? 'border-line opacity-60' : 'border-lime shadow-[0_0_40px_-12px_rgba(157,255,0,.6)]'}`}>
              <span className="label text-[9.5px]! text-lime">{done ? 'Retirado' : 'Ganaste'} · {eventById(p.eventId)?.name} · solo en la app</span>
              <b className="text-3xl leading-none font-black uppercase tracking-tight">{p.prize?.emoji} {p.prize?.item}</b>
              <span className="flex items-center gap-2 text-sm text-[#C2D2E2]"><Store size={15} className="shrink-0 text-lime" /> {p.prize?.where}. Mostrá esta pantalla.</span>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                <span className="mono text-[10.5px] text-muted">{done ? `Retirado a las ${hhmm(new Date(p.prize!.redeemed!))}` : `Llegó ${timeAgo(p.ts)}`}</span>
                {!done && <Btn size="sm" variant="ghost" onClick={() => { redeemPrize(p.id); toast('Premio retirado en el puesto de merch. ¡Salud!', 'ok') }}>Ya lo retiré</Btn>}
              </div>
            </motion.div>
          )
        })}
      </div>
      {notices.length > 0 && (
        <ul className="mt-4 divide-y divide-line border border-line">
          {notices.map((n) => <li key={n.id} className="flex gap-3 px-4 py-3 text-sm"><BellRing size={15} className="mt-0.5 shrink-0 text-acc" /><span className="flex-1"><b>{n.title}</b> <span className="text-muted">{n.body}</span></span><span className="mono shrink-0 text-[10px] text-muted">{timeAgo(n.ts)}</span></li>)}
        </ul>
      )}
    </section>
  )
}

// ---------- instalar la app + activar avisos ----------

export function InstallCard() {
  const { installed, canPrompt, ios, prompt } = useInstall()
  const { setNotify } = useDemo()
  const [perm, setPerm] = useState(pushPermission())
  const [how, setHow] = useState(false)
  const [hidden, setHidden] = useState(() => localStorage.getItem('rpc-v6-install-card') === '0')
  if (hidden || (installed && perm === 'granted')) return null

  const install = async () => {
    if (canPrompt) { if (await prompt()) toast('Listo: RPC quedó en tu pantalla de inicio', 'ok') }
    else setHow(true)
  }
  const enable = async () => {
    const p = await askPush()
    setPerm(p)
    if (p === 'granted') { setNotify('push', true); systemNotify('Avisos activados', 'Te avisamos de premios, horarios y cambios durante la noche.') }
    else if (p === 'unsupported' && ios) setHow(true)
    else if (p === 'denied') toast('Los avisos quedaron bloqueados. Se activan desde los ajustes del navegador.', 'warn')
  }

  return (
    <div className="relative mb-8 grid gap-4 border border-acc bg-[rgba(var(--acc-rgb),.06)] p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center" data-tour="install">
      <button onClick={() => { localStorage.setItem('rpc-v6-install-card', '0'); setHidden(true) }} className="absolute top-2.5 right-2.5 text-muted hover:text-paper" aria-label="Ocultar"><X size={15} /></button>
      <img src={rootFile('icons/icon-192.png')} alt="" className="size-14 rounded-[14px]" />
      <div>
        <b className="block text-lg leading-tight font-black uppercase">{installed ? 'Activá los avisos de la noche' : 'Se viene la app de RPC'}</b>
        <p className="text-sm text-muted">{installed ? 'Premios, sorteos y set times te llegan al celu durante la fiesta.' : 'Preventas exclusivas, sin service charge y sorteos en plena fiesta. Llega pronto: te avisamos.'}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {!installed && <StoreBadges size="sm" />}
        {!installed && <button onClick={install} className="mono text-[10.5px] text-muted underline hover:text-paper">Probar la demo instalada</button>}
        {perm !== 'granted' && <Btn size="sm" variant="subtle" icon={<BellRing size={13} />} onClick={enable}>Activar avisos</Btn>}
        {perm === 'granted' && <span className="mono flex items-center gap-1 text-[10.5px] text-ok"><Check size={13} /> Avisos activados</span>}
      </div>
      <Modal open={how} onClose={() => setHow(false)} title="Instalá RPC en tu celu">
        <div className="space-y-4 p-1">
          {ios ? (
            <ol className="space-y-3 text-sm">
              <li className="flex items-center gap-3"><span className="grid size-8 shrink-0 place-items-center border border-line-2"><Share size={15} /></span>Abrí esta página en Safari y tocá <b>Compartir</b>, abajo al medio.</li>
              <li className="flex items-center gap-3"><span className="grid size-8 shrink-0 place-items-center border border-line-2"><Plus size={15} /></span>Elegí <b>Agregar a inicio</b>.</li>
              <li className="flex items-center gap-3"><span className="grid size-8 shrink-0 place-items-center border border-line-2"><Smartphone size={15} /></span>Abrí RPC desde el ícono y tocá <b>Activar avisos</b>.</li>
            </ol>
          ) : (
            <ol className="space-y-3 text-sm">
              <li className="flex items-center gap-3"><span className="grid size-8 shrink-0 place-items-center border border-line-2"><Download size={15} /></span>En el celu: menú del navegador → <b>Instalar app</b> o <b>Agregar a pantalla de inicio</b>.</li>
              <li className="flex items-center gap-3"><span className="grid size-8 shrink-0 place-items-center border border-line-2"><Smartphone size={15} /></span>En la compu: el ícono de instalar a la derecha de la barra de direcciones.</li>
            </ol>
          )}
          <p className="mono text-[10.5px] text-muted">Queda con el ícono de RPC, abre a pantalla completa y no ocupa casi nada.</p>
        </div>
      </Modal>
    </div>
  )
}
