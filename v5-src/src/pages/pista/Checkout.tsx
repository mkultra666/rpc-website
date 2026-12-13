import { useMemo, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, CreditCard, Lock, Minus, Plus, Send, ShieldCheck, Wallet } from 'lucide-react'
import { EVENT_CODE, MAX_PER_PURCHASE, eventById } from '../../data/events'
import { brandBySlug } from '../../data/brands'
import { RAVER } from '../../data/raver'
import { RRPP } from '../../data/rrpp'
import { BrandScope, BrandTexture, useBrandTheme } from '../../components/brand'
import { EventArt } from '../../components/Flyer'
import { TierList } from '../../components/EventPanel'
import { Badge, Btn, DemoBadge } from '../../components/ui'
import { OfflineHint, QR } from '../../components/widgets'
import { money, shortDate, waLink } from '../../lib/format'
import { activeTier, useDemo, useEventTiers, type Ticket } from '../../store/demo'
import { toast } from '../../store/toast'

type Step = 1 | 2 | 'paying' | 'ok'

/**
 * CHECKOUT EN 2 PASOS (simulado)
 * 1 · Elegí entradas  →  2 · Datos de cada asistente + pago  →  pago aprobado  →  QR
 * TODO PRODUCCIÓN: crear la orden en Supabase, redirigir a Mercado Pago Checkout
 * Pro (o Bricks) y emitir los QR firmados recién con el webhook de pago aprobado.
 * Los mails con las entradas salen por Resend.
 */
export default function Checkout() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const ev = eventById(id)
  useBrandTheme(ev?.brand)
  const tiers = useEventTiers(id)
  const { buy, raverIn, loginRaver } = useDemo()
  const [step, setStep] = useState<Step>(1)
  const [tierId, setTierId] = useState(params.get('tier') ?? activeTier(tiers)?.id ?? '')
  const [qty, setQty] = useState(Math.min(MAX_PER_PURCHASE, Math.max(1, Number(params.get('qty') ?? 2))))
  const [rrpp, setRrpp] = useState('')
  const [holders, setHolders] = useState(() => Array.from({ length: MAX_PER_PURCHASE }, (_, i) => (i === 0 && raverIn ? { name: RAVER.name, dni: RAVER.dni, phone: '11 5555-1234' } : { name: '', dni: '', phone: '' })))
  const [email, setEmail] = useState(raverIn ? RAVER.email : '')
  const [issued, setIssued] = useState<Ticket[]>([])
  const [touched, setTouched] = useState(false)
  if (!ev) return <Navigate to="/agenda" replace />
  const b = brandBySlug(ev.brand)
  const tier = tiers.find((t) => t.id === tierId)
  const total = (tier?.price ?? 0) * qty
  const rrppOk = !rrpp || RRPP.some((r) => r.code === rrpp.toUpperCase())
  const list = holders.slice(0, qty)
  const valid = list.every((h) => h.name.trim().length > 3 && h.dni.replace(/\D/g, '').length >= 7) && /\S+@\S+\.\S+/.test(email)

  const pay = () => {
    setTouched(true)
    if (!valid || !tier) return
    setStep('paying')
    setTimeout(() => {
      const t = buy(ev.id, tier.id, list.map((h) => ({ name: h.name.trim(), dni: h.dni })), rrpp ? 'rrpp' : 'directo', rrpp ? rrpp.toUpperCase() : undefined)
      setIssued(t)
      setStep('ok')
      if (!raverIn) loginRaver()
    }, 2200)
  }

  const fill = () => {
    const demo = [
      { name: RAVER.name, dni: RAVER.dni, phone: '11 5555-1234' },
      { name: 'Tomás Herrera', dni: '40.221.873', phone: '11 5555-8899' },
      { name: 'Abril Castro', dni: '42.118.004', phone: '11 5555-3311' },
      { name: 'Dante Molina', dni: '39.874.120', phone: '11 5555-7720' },
    ]
    setHolders(demo)
    setEmail(RAVER.email)
  }

  return (
    <div className="mx-auto max-w-[1200px] px-[clamp(14px,4vw,56px)] py-10 md:py-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to={`/evento/${ev.id}`} className="mono text-[10.5px] tracking-[.16em] text-muted uppercase hover:text-acc">← {ev.name}</Link>
          <h1 className="display mt-2 text-[clamp(40px,6vw,72px)]">{step === 'ok' ? '¡Adentro!' : 'Tu entrada'}</h1>
        </div>
        <DemoBadge />
      </div>

      {step !== 'ok' && (
        <ol className="mb-8 grid grid-cols-3 gap-px bg-line text-center" aria-label="Pasos">
          {['Entradas', 'Asistentes y pago', 'Listo'].map((l, i) => {
            const n = i + 1
            const cur = step === n || (step === 'paying' && n === 2)
            const done = (typeof step === 'number' && step > n) || (step === 'paying' && n === 1)
            return <li key={l} className={`mono bg-ink px-2 py-3 text-[10px] tracking-[.14em] uppercase ${cur ? 'text-acc' : done ? 'text-paper' : 'text-muted'}`}>{done ? '✓' : n} · {l}</li>
          })}
        </ol>
      )}

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="s1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="grid gap-8 md:grid-cols-[1fr_340px]">
            <div>
              <div className="eyebrow mb-3">1 · Elegí la tanda</div>
              <TierList eventId={ev.id} selected={tierId} onSelect={setTierId} />
              <div className="mt-6 flex items-center justify-between border border-line p-4">
                <div><div className="font-bold uppercase">Cantidad</div><div className="mono text-[11px] text-muted">Hasta {MAX_PER_PURCHASE} por compra · cada una es nominal</div></div>
                <div className="flex items-center border border-line">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-3 hover:text-acc" aria-label="Quitar una"><Minus size={14} /></button>
                  <span className="w-8 text-center text-xl font-black tabular-nums">{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(MAX_PER_PURCHASE, q + 1))} className="p-3 hover:text-acc" aria-label="Agregar una"><Plus size={14} /></button>
                </div>
              </div>
              <label className="mt-4 block">
                <span className="eyebrow">Código de RRPP (opcional)</span>
                <input value={rrpp} onChange={(e) => setRrpp(e.target.value)} placeholder="Ej: FLOR" className="mt-2 w-full border border-line bg-transparent px-4 py-3 uppercase outline-none focus:border-acc" />
                {rrpp && <span className={`mono mt-1 block text-[11px] ${rrppOk ? 'text-ok' : 'text-warn'}`}>{rrppOk ? `✓ RRPP ${RRPP.find((r) => r.code === rrpp.toUpperCase())?.name}` : 'No encontramos ese código (no pasa nada, podés seguir)'}</span>}
              </label>
            </div>
            <Summary ev={ev} tierName={tier?.name} price={tier?.price} qty={qty} total={total}>
              <Btn size="lg" className="w-full" disabled={!tier || tier.status !== 'active'} onClick={() => setStep(2)}>Seguir</Btn>
            </Summary>
          </motion.div>
        )}

        {(step === 2 || step === 'paying') && (
          <motion.div key="s2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="grid gap-8 md:grid-cols-[1fr_340px]">
            <div className="space-y-6">
              <div>
                <div className="mb-3 flex items-center justify-between"><span className="eyebrow">2 · ¿Quiénes van?</span><button onClick={fill} className="mono text-[10px] tracking-[.14em] text-acc uppercase">Completar con datos demo</button></div>
                <p className="mb-4 text-sm text-muted">Las entradas son nominales: cada QR sale a nombre de quien entra y se pide DNI en la puerta. Así nadie te revende un QR trucho.</p>
                <div className="space-y-3">
                  {list.map((h, i) => (
                    <fieldset key={i} className="border border-line p-4">
                      <legend className="mono px-2 text-[10px] tracking-[.16em] text-acc uppercase">Entrada {i + 1}{i === 0 ? ' · vos' : ''}</legend>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <Field label="Nombre y apellido" value={h.name} bad={touched && h.name.trim().length <= 3} onChange={(v) => setHolders((hs) => hs.map((x, k) => (k === i ? { ...x, name: v } : x)))} />
                        <Field label="DNI" value={h.dni} inputMode="numeric" bad={touched && h.dni.replace(/\D/g, '').length < 7} onChange={(v) => setHolders((hs) => hs.map((x, k) => (k === i ? { ...x, dni: v } : x)))} />
                        <Field label={i === 0 ? 'Celular' : 'Celular (para mandarle su QR)'} value={h.phone} inputMode="tel" onChange={(v) => setHolders((hs) => hs.map((x, k) => (k === i ? { ...x, phone: v } : x)))} />
                      </div>
                    </fieldset>
                  ))}
                </div>
                <div className="mt-3"><Field label="Email · ahí te llegan los QR" value={email} type="email" bad={touched && !/\S+@\S+\.\S+/.test(email)} onChange={setEmail} /></div>
              </div>

              {/* pago simulado, estética de pasarela sin marca de terceros */}
              <div className="border border-line-2 bg-[#0B1626]">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <span className="flex items-center gap-2 text-sm font-bold"><ShieldCheck size={16} className="text-ok" /> Pago online seguro</span>
                  <Badge tone="demo">Simulado</Badge>
                </div>
                <div className="grid gap-2 p-4 sm:grid-cols-3">
                  {[{ icon: <CreditCard size={16} />, l: 'Tarjeta de crédito', s: 'Hasta 3 cuotas sin interés' }, { icon: <CreditCard size={16} />, l: 'Débito', s: 'Se acredita al instante' }, { icon: <Wallet size={16} />, l: 'Dinero en cuenta', s: 'Desde tu billetera virtual' }].map((m, i) => (
                    <label key={m.l} className="flex cursor-pointer gap-3 border border-line p-3 has-checked:border-acc">
                      <input type="radio" name="pm" defaultChecked={i === 0} className="mt-1 accent-[var(--acc)]" />
                      <span><span className="flex items-center gap-1.5 text-sm font-bold">{m.icon}{m.l}</span><span className="mono text-[10px] text-muted">{m.s}</span></span>
                    </label>
                  ))}
                </div>
                <div className="mono px-4 pb-4 text-[11px] text-muted">Tarjeta guardada •••• 4242 · vence 08/29</div>
              </div>
            </div>
            <Summary ev={ev} tierName={tier?.name} price={tier?.price} qty={qty} total={total}>
              <Btn size="lg" className="w-full" onClick={pay} disabled={step === 'paying'} icon={<Lock size={14} />}>{step === 'paying' ? 'Procesando…' : `Pagar ${money(total)}`}</Btn>
              <button onClick={() => setStep(1)} className="mono mt-3 w-full text-[10.5px] tracking-[.14em] text-muted uppercase hover:text-paper">← Volver</button>
              {touched && !valid && <p className="mono mt-2 text-[11px] text-warn">Revisá nombre, DNI y email de cada entrada.</p>}
            </Summary>
          </motion.div>
        )}
      </AnimatePresence>

      {/* procesando */}
      <AnimatePresence>
        {step === 'paying' && (
          <motion.div className="fixed inset-0 z-[220] grid place-items-center bg-ink/90 backdrop-blur-lg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="text-center">
              <motion.div className="mx-auto size-16 rounded-full border-4 border-white/10 border-t-[var(--acc)]" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }} />
              <div className="mt-6 text-xl font-black uppercase">Procesando el pago</div>
              <div className="mono mt-2 text-[11px] text-muted">No cierres esta pantalla</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {step === 'ok' && <Success tickets={issued} phones={list.map((h) => h.phone)} brandSlug={b.slug} />}
    </div>
  )
}

function Field({ label, value, onChange, bad, type = 'text', inputMode }: { label: string; value: string; onChange: (v: string) => void; bad?: boolean; type?: string; inputMode?: 'numeric' | 'tel' }) {
  return (
    <label className="block">
      <span className="eyebrow text-[9.5px]!">{label}</span>
      <input type={type} inputMode={inputMode} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={bad}
        className={`mt-1.5 w-full border bg-transparent px-3 py-2.5 outline-none focus:border-acc ${bad ? 'border-bad' : 'border-line'}`} />
    </label>
  )
}

function Summary({ ev, tierName, price, qty, total, children }: { ev: NonNullable<ReturnType<typeof eventById>>; tierName?: string; price?: number; qty: number; total: number; children: React.ReactNode }) {
  return (
    <aside className="md:sticky md:top-24 md:self-start">
      <div className="border border-line-2 bg-ink-2/80 p-5">
        <div className="mb-4 grid grid-cols-[88px_1fr] gap-4">
          <EventArt event={ev} />
          <div><div className="font-black uppercase leading-tight">{ev.name}</div><div className="mono mt-1 text-[11px] text-muted">{shortDate(new Date(ev.date))} · {ev.venue}</div></div>
        </div>
        <div className="space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><span>{tierName ?? '—'} × {qty}</span><span>{money((price ?? 0) * qty)}</span></div>
          <div className="flex justify-between text-muted"><span>Cargo por servicio</span><span className="text-acc">$0</span></div>
          <div className="flex items-end justify-between border-t border-line pt-3"><span className="eyebrow">Total</span><span className="text-3xl font-black">{money(total)}</span></div>
        </div>
        <div className="mt-5">{children}</div>
        <p className="mono mt-4 text-[10px] text-muted">Demostración: no se cobra ni se envían datos. Las entradas quedan guardadas en este navegador.</p>
      </div>
    </aside>
  )
}

function Success({ tickets, phones, brandSlug }: { tickets: Ticket[]; phones: string[]; brandSlug: string }) {
  const ev = eventById(tickets[0]?.eventId ?? '')!
  const b = brandBySlug(brandSlug)
  const bits = useMemo(() => Array.from({ length: 36 }, (_, i) => ({ x: (Math.random() - 0.5) * 900, y: -Math.random() * 500 - 100, r: Math.random() * 720, c: i % 2 ? b.c : b.c2, d: Math.random() * 0.3 })), [b.c, b.c2])
  return (
    <div className="relative">
      <div className="pointer-events-none absolute top-20 left-1/2 z-10" aria-hidden>
        {bits.map((p, i) => (
          <motion.span key={i} className="absolute block h-3 w-1.5" style={{ background: p.c }} initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }} animate={{ x: p.x, y: [p.y, p.y + 900], opacity: [1, 1, 0], rotate: p.r }} transition={{ duration: 2.6, delay: p.d, ease: 'easeOut' }} />
        ))}
      </div>
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', damping: 12 }} className="mx-auto mb-6 grid size-20 place-items-center rounded-full bg-ok text-ink shadow-[0_0_60px_rgba(61,255,139,.5)]">
        <Check size={40} strokeWidth={3} />
      </motion.div>
      <p className="mx-auto mb-2 max-w-[48ch] text-center text-lg"><b>Pago aprobado.</b> Ya estás adentro de {ev.name}.</p>
      <p className="mono mx-auto mb-10 text-center text-[11px] text-muted">Te mandamos los QR por mail · también quedaron en tu billetera de La Tribu</p>

      <BrandScope brand={ev.brand} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(260px,1fr))]">
        {tickets.map((t, i) => (
          <motion.div key={t.code} initial={{ opacity: 0, y: 40, rotateX: 40 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.3 + i * 0.15, duration: 0.7 }} className="relative isolate overflow-hidden border border-acc bg-ink-2 glow">
            <BrandTexture texture={b.texture} className="-z-10 opacity-60" />
            <div className="border-b border-dashed border-line-2 p-4">
              <div className="mono text-[10px] tracking-[.16em] text-acc uppercase">Entrada {i + 1} de {tickets.length}{t.number ? ` · #${String(t.number).padStart(3, '0')}` : ''}</div>
              <div className="mt-1 text-xl font-black uppercase">{t.holder}</div>
              <div className="mono text-[11px] text-muted">{t.tierName} · DNI {t.dni}</div>
            </div>
            <div className="flex flex-col items-center gap-3 p-5">
              <QR value={t.code} size={150} />
              <div className="mono text-xs tracking-[.14em]">{t.code}</div>
              <OfflineHint />
              {i > 0 ? (
                <Btn variant="ghost" size="sm" className="w-full" icon={<Send size={13} />}
                  href={waLink(`¡Ya tenés tu entrada para ${ev.name}! 🔥\n${shortDate(new Date(ev.date))} · ${ev.venue}\nTu QR nominal: ${t.code}\nMostralo con tu DNI en la puerta. Nos vemos en la pista.`, phones[i]?.replace(/\D/g, '') ? '549' + phones[i].replace(/\D/g, '') : '')}>
                  Mandale su entrada por WhatsApp
                </Btn>
              ) : (
                <Btn variant="subtle" size="sm" className="w-full" onClick={() => toast('Guardada en la billetera del celu (simulado)', 'ok')}>Agregar a la billetera del celu</Btn>
              )}
            </div>
          </motion.div>
        ))}
      </BrandScope>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Btn to="/tribu" size="lg" data-tour="to-wallet">Ver en mi billetera</Btn>
        <Btn to={`/evento/${ev.id}`} variant="ghost" size="lg">Volver a la fecha</Btn>
      </div>
      <p className="mono mt-6 text-center text-[10px] text-muted">Código interno de la orden: ORD-{EVENT_CODE[ev.id]}-{Date.now().toString(36).toUpperCase()}</p>
    </div>
  )
}
