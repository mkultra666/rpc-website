import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { BellRing, Check, Dices, Send, ShieldCheck, Smartphone, Users } from 'lucide-react'
import { ModuleHead, Panel } from '../../components/layout/Backstage'
import { Badge, Btn } from '../../components/ui'
import { Phone } from '../../components/widgets'
import { brandBySlug } from '../../data/brands'
import { DOOR_BASE_IN, POOLS, PRIZES, QUICK_NOTICES, loyalInside, poolSize, prizeCode } from '../../data/live'
import { RAVER } from '../../data/raver'
import { hhmm, num, timeAgo } from '../../lib/format'
import { askPush, pushPermission, systemNotify } from '../../lib/app'
import { useDemo, type Push } from '../../store/demo'
import { toast } from '../../store/toast'
import { useCurrentEvent } from './Ventas'
import { now as clock } from '../../lib/clock'
import { rootFile } from '../../lib/assets'

/**
 * LA NOCHE EN VIVO — sorteos y avisos al celular de los que están adentro.
 * TODO PRODUCCIÓN: el envío sale del servidor por Web Push a las suscripciones
 * de quienes escanearon su QR en la puerta y tienen los avisos activados.
 * Tope de 3 avisos por persona por noche para que no sea spam.
 */
export default function EnVivo() {
  const ev = useCurrentEvent()
  const b = brandBySlug(ev.brand)
  const { door, sendLive, liveSends, inbox } = useDemo()
  const inside = DOOR_BASE_IN + (door[ev.id]?.entered ?? 0)
  const [prizeId, setPrizeId] = useState('birra')
  const [poolId, setPoolId] = useState('fieles')
  const [count, setCount] = useState(1)
  const [phase, setPhase] = useState<'idle' | 'spin' | 'done'>('idle')
  const [reel, setReel] = useState('')
  const [winners, setWinners] = useState<string[]>([])
  const [perm, setPerm] = useState(pushPermission())
  const prize = PRIZES.find((p) => p.id === prizeId)!
  const pool = POOLS.find((p) => p.id === poolId)!
  const size = poolSize(poolId, inside)
  const names = useMemo(() => loyalInside(inside).map((x) => x.name), [inside])
  const timer = useRef<number | undefined>(undefined)
  const phoneRef = useRef<HTMLElement>(null)
  useEffect(() => () => clearInterval(timer.current), [])

  const body = prize.body.replace('{n}', poolId === 'fieles' ? String(size) : num(size)).replace('fieles de RPC que están en la pista', poolId === 'fieles' ? 'fieles de RPC que están en la pista' : 'ravers que están en la pista')
  const mine = inbox.filter((p) => p.eventId === ev.id)

  const draw = () => {
    if (phase === 'spin') return
    setPhase('spin')
    setWinners([])
    let i = 0
    timer.current = window.setInterval(() => { setReel(names[(i += 3) % names.length]); }, 70)
    setTimeout(() => {
      clearInterval(timer.current)
      // en la demo Martina siempre sale, para mostrar qué le llega
      const others = names.filter((n) => n !== RAVER.name).sort(() => Math.random() - 0.5).slice(0, count - 1)
      const w = [RAVER.name, ...others].sort(() => Math.random() - 0.5)
      setReel(RAVER.name)
      setWinners(w)
      setPhase('done')
      if (!matchMedia('(min-width: 1280px)').matches) setTimeout(() => phoneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500)
      const push: Omit<Push, 'id' | 'ts'> = {
        kind: 'premio', eventId: ev.id, title: `${prize.title}`, body,
        prize: { item: prize.item, emoji: prize.emoji, where: prize.where, code: prizeCode() },
      }
      sendLive({ kind: 'sorteo', eventId: ev.id, title: `${prize.emoji} ${prize.item}`, audience: pool.label, reach: w.length, winners: w }, push)
      systemNotify(push.title, push.body)
      toast(`Aviso enviado a ${w.length === 1 ? 'la ganadora' : `${w.length} ganadores`} · mirá el celu de ${RAVER.first}`, 'ok')
    }, 2200)
  }

  const quick = (q: (typeof QUICK_NOTICES)[number]) => {
    sendLive({ kind: 'aviso', eventId: ev.id, title: q.title, audience: 'Todos adentro', reach: inside }, { kind: 'aviso', eventId: ev.id, title: q.title, body: q.body })
    systemNotify(q.title, q.body)
    toast(`Mandado a ${num(inside)} celulares`, 'ok')
  }

  const enable = async () => {
    const p = await askPush()
    setPerm(p)
    if (p === 'granted') systemNotify('Listo, avisos activados', 'Así le llegan los premios y avisos de la noche a la tribu.')
    else if (p === 'denied') toast('El navegador bloqueó los avisos. Se activan desde los ajustes del sitio.', 'warn')
  }

  return (
    <div>
      <ModuleHead title="La noche en vivo" sub={<>Premios y avisos al celular de los que <b className="text-paper">ya pasaron por la puerta</b>. Le llegan aunque tengan el celu en el bolsillo.</>}
        right={<Badge tone="ok"><span className="pulse-dot" /> {num(inside)} adentro ahora</Badge>} />

      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
          <Panel title="Sorteo" tour="raffle" right={<span className="mono text-[10px] text-muted">{b.name}</span>}>
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="space-y-4">
                <div>
                  <span className="eyebrow">Qué se sortea</span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {PRIZES.map((p) => (
                      <button key={p.id} onClick={() => { setPrizeId(p.id); setPhase('idle') }} aria-pressed={p.id === prizeId}
                        className={`border px-3 py-2 text-sm ${p.id === prizeId ? 'border-acc bg-[rgba(var(--acc-rgb),.12)] font-bold' : 'border-line text-muted hover:text-paper'}`}>{p.emoji} {p.item}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="eyebrow">Entre quiénes</span>
                  <div className="mt-2 space-y-1.5">
                    {POOLS.map((p) => (
                      <button key={p.id} onClick={() => { setPoolId(p.id); setPhase('idle') }} aria-pressed={p.id === poolId}
                        className={`flex w-full items-center justify-between gap-3 border px-3 py-2.5 text-left ${p.id === poolId ? 'border-acc bg-[rgba(var(--acc-rgb),.08)]' : 'border-line hover:border-line-2'}`}>
                        <span><b className="block text-sm">{p.label}</b><span className="text-[12px] text-muted">{p.hint}</span></span>
                        <span className="mono shrink-0 text-[11px] text-acc">{num(poolSize(p.id, inside))}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="eyebrow">Ganadores</span>
                  {[1, 3, 5].map((n) => <button key={n} onClick={() => setCount(n)} aria-pressed={n === count} className={`mono size-9 border text-sm ${n === count ? 'border-acc bg-acc font-bold text-ink' : 'border-line'}`}>{n}</button>)}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <span className="eyebrow">Lo que les llega</span>
                <div className="border border-line-2 bg-ink-2 p-3">
                  <NotifRow title={prize.title} body={body} />
                </div>
                <div className="relative grid min-h-[120px] place-items-center overflow-hidden border border-dashed border-line-2 p-4 text-center">
                  <AnimatePresence mode="wait">
                    {phase === 'idle' && <motion.div key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-sm text-muted"><Dices className="mx-auto mb-2 text-acc" />{num(size)} {poolId === 'fieles' ? 'fieles adentro' : 'personas'} · {count} {count === 1 ? 'premio' : 'premios'}</motion.div>}
                    {phase === 'spin' && <motion.div key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-2xl font-semibold tabular-nums">{reel}</motion.div>}
                    {phase === 'done' && (
                      <motion.div key="d" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full">
                        <div className="mono mb-2 flex items-center justify-center gap-1.5 text-[10.5px] text-ok"><Check size={13} /> {winners.length === 1 ? 'Ganó' : 'Ganaron'} · aviso enviado</div>
                        <ul className="space-y-1">{winners.map((w) => <li key={w} className={`text-lg font-semibold ${w === RAVER.name ? 'text-acc' : ''}`}>{prize.emoji} {w}</li>)}</ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <Btn size="lg" className="w-full" onClick={draw} disabled={phase === 'spin'} icon={<Dices size={15} />} data-tour="raffle-go">{phase === 'spin' ? 'Sorteando…' : phase === 'done' ? 'Sortear otra vez' : 'Sortear y avisar'}</Btn>
                <p className="mono text-[10px] text-muted">En la demo siempre sale {RAVER.first} (la raver demo), para que veas qué le llega.</p>
              </div>
            </div>
          </Panel>

        {/* el celular de Martina: en la compu a la derecha, en el celu justo abajo del sorteo */}
        <aside ref={phoneRef} className="space-y-3 xl:sticky xl:top-20 xl:col-start-2 xl:row-span-4 xl:row-start-1 xl:self-start">
          <div className="eyebrow text-center">El celu de {RAVER.first} · bloqueado</div>
          <Phone>
            <LockScreen pushes={mine} />
          </Phone>
          {perm !== 'granted' && perm !== 'unsupported' && (
            <button onClick={enable} className="mono flex w-full items-center justify-center gap-2 border border-line px-3 py-2.5 text-[10.5px] hover:border-acc">
              <Smartphone size={13} /> Que me lleguen a este celu
            </button>
          )}
          {perm === 'granted' && <p className="mono text-center text-[10px] text-ok">Avisos activados en este dispositivo</p>}
        </aside>

          <Panel title="Aviso a todos los que están adentro">
            <div className="grid gap-2 sm:grid-cols-2">
              {QUICK_NOTICES.map((q) => (
                <button key={q.id} onClick={() => quick(q)} className="group flex items-start gap-3 border border-line p-3 text-left hover:border-acc">
                  <span className="flex-1"><b className="block text-sm">{q.title}</b><span className="text-[12.5px] text-muted">{q.body}</span></span>
                  <Send size={15} className="mt-0.5 shrink-0 text-muted group-hover:text-acc" />
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="Enviados esta noche" right={<span className="mono text-[10px] text-muted">{liveSends.filter((s) => s.eventId === ev.id).length}</span>}>
            {liveSends.filter((s) => s.eventId === ev.id).length === 0
              ? <p className="text-sm text-muted">Todavía nada. Probá un sorteo.</p>
              : (
                <ul className="divide-y divide-line">
                  {liveSends.filter((s) => s.eventId === ev.id).map((s) => (
                    <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5 text-sm">
                      <span className="mono w-12 text-[11px] text-muted">{hhmm(new Date(s.ts))}</span>
                      <Badge tone={s.kind === 'sorteo' ? 'ok' : 'muted'}>{s.kind}</Badge>
                      <b className="min-w-0 flex-1">{s.title}</b>
                      <span className="mono text-[11px] text-muted">{s.winners ? s.winners.join(', ') : `${num(s.reach)} celulares`}</span>
                    </li>
                  ))}
                </ul>
              )}
          </Panel>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border border-line bg-ink-2/60 p-4 text-sm text-muted">
            <span className="flex items-center gap-2"><ShieldCheck size={16} className="text-ok" /> Solo para quienes tienen la app de RPC</span>
            <span className="flex items-center gap-2"><Users size={16} className="text-ok" /> Solo a quienes ya entraron</span>
            <span className="flex items-center gap-2"><BellRing size={16} className="text-ok" /> Máximo 3 avisos por noche</span>
          </div>
      </div>
    </div>
  )
}

function NotifRow({ title, body, ts }: { title: string; body: string; ts?: number }) {
  return (
    <div className="flex gap-2.5">
      <img src={rootFile('icons/icon-192.png')} alt="" className="size-8 shrink-0 rounded-[8px]" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2"><b className="text-[12px]">RPC</b><span className="text-[10px] text-muted">{ts ? timeAgo(ts) : 'ahora'}</span></div>
        <div className="text-[12.5px] leading-snug font-bold">{title}</div>
        <div className="text-[12px] leading-snug text-[#C2D2E2]">{body}</div>
      </div>
    </div>
  )
}

function LockScreen({ pushes }: { pushes: Push[] }) {
  const [now, setNow] = useState(new Date(clock()))
  useEffect(() => { const t = setInterval(() => setNow(new Date(clock())), 15000); return () => clearInterval(t) }, [])
  return (
    <div className="absolute inset-0 flex flex-col bg-[radial-gradient(circle_at_50%_0%,#0f4585_0%,#061426_45%,#02040A_80%)] px-2.5 pt-12">
      <div className="text-center">
        <div className="text-[11px] text-white/70 first-letter:uppercase">{now.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        <div className="text-[52px] leading-none font-semibold tracking-tight tabular-nums">{hhmm(now)}</div>
      </div>
      <div className="mt-5 flex-1 space-y-1.5 overflow-hidden">
        <AnimatePresence initial={false}>
          {pushes.slice(0, 4).map((p) => (
            <motion.div key={p.id} layout initial={{ opacity: 0, y: -30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', damping: 18 }}
              className="rounded-[14px] bg-white/12 p-2.5 backdrop-blur-xl">
              <NotifRow title={p.title} body={p.body} ts={p.ts} />
            </motion.div>
          ))}
        </AnimatePresence>
        {!pushes.length && <p className="pt-10 text-center text-[11px] text-white/40">Sin notificaciones</p>}
      </div>
      <div className="mx-auto mb-2 h-1 w-24 rounded-full bg-white/60" />
    </div>
  )
}
