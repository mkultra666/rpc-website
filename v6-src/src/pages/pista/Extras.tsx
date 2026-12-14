import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Gift, Lock, RefreshCw, ShieldCheck, ShoppingBag } from 'lucide-react'
import { eventById } from '../../data/events'
import { MERCH, RAVER } from '../../data/raver'
import { RRPP } from '../../data/rrpp'
import { BrandScope, BrandTexture } from '../../components/brand'
import { EventArt } from '../../components/Flyer'
import { Badge, Btn, DemoBadge, Modal, SectionHead } from '../../components/ui'
import { QR } from '../../components/widgets'
import { asset } from '../../lib/assets'
import { money, shortDate, waLink } from '../../lib/format'
import { useDemo } from '../../store/demo'
import { toast } from '../../store/toast'

const Wrap = ({ children }: { children: React.ReactNode }) => <div className="mx-auto max-w-[1400px] px-[clamp(14px,4vw,56px)] py-14">{children}</div>

// ---------- REVENTA OFICIAL ----------

/**
 * Reventa al mismo precio: el QR del vendedor se anula y se emite uno nuevo
 * a nombre del comprador. TODO PRODUCCIÓN: transacción en Supabase + reembolso
 * al vendedor vía Mercado Pago cuando se acredita el pago del comprador.
 */
export function Reventa() {
  const { resale, buyResale, raverIn, wallet, listResale } = useDemo()
  const [done, setDone] = useState<string | null>(null)
  const mine = wallet.filter((w) => !w.resale)
  return (
    <Wrap>
      <SectionHead n="01" title="Reventa oficial" eyebrow="Al mismo precio · QR nuevo" right={<DemoBadge />} />
      <div className="mb-10 grid gap-px bg-line md:grid-cols-3">
        {[[<ShieldCheck key="a" />, 'Sin sobreprecio', 'Se revende al precio original. Ni un peso más.'], [<RefreshCw key="b" />, 'QR reasignado', 'El QR del vendedor se anula y se emite uno nuevo a tu nombre.'], [<Check key="c" />, 'Cero estafas', 'Nada de capturas por WhatsApp: el sistema hace el pase.']].map(([i, t, d]) => (
          <div key={t as string} className="flex gap-4 bg-ink p-5"><span className="text-acc">{i}</span><div><div className="font-semibold">{t}</div><div className="text-sm text-muted">{d}</div></div></div>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {resale.map((l) => {
          const ev = eventById(l.eventId)!
          return (
            <BrandScope key={l.id} brand={ev.brand}>
              <motion.div layout className="grid grid-cols-[100px_1fr] gap-4 border border-line p-4 glow-hover sm:grid-cols-[120px_1fr]">
                <EventArt event={ev} />
                <div className="flex flex-col">
                  <div className="mono text-[10px] text-acc">{shortDate(new Date(ev.date))} · {ev.venue}</div>
                  <div className="text-lg font-semibold">{ev.name}</div>
                  <div className="text-sm">{l.tierName}</div>
                  <div className="mono text-[10.5px] text-muted">La vende {l.mine ? 'vos' : l.seller}</div>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <span className="text-2xl font-semibold">{money(l.price)}</span>
                    {l.mine ? <Badge tone="muted">Publicada</Badge> : <Btn size="sm" onClick={() => { buyResale(l.id, raverIn ? RAVER.name : 'Comprador demo'); setDone(l.id); toast('Listo: el QR anterior se anuló y el nuevo ya está en tu billetera', 'ok') }}>Comprar</Btn>}
                  </div>
                </div>
              </motion.div>
            </BrandScope>
          )
        })}
        {!resale.length && <p className="text-muted">No hay entradas en reventa ahora. Anotate en la lista de espera desde la fecha.</p>}
      </div>
      {done && <p className="mono mt-4 text-[11px] text-ok">✓ Entrada reasignada. <Link to="/tribu" className="underline">Ver en mi billetera</Link></p>}

      <div className="mt-16">
        <SectionHead n="02" title="Vendé la tuya" eyebrow="¿No podés ir?" />
        {!raverIn ? <Btn to="/tribu">Entrá a la tribu para vender</Btn> : (
          <div className="grid gap-3 md:grid-cols-2">
            {mine.map((t) => {
              const ev = eventById(t.eventId)!
              return (
                <div key={t.code} className="flex items-center justify-between gap-3 border border-line p-4">
                  <div><div className="font-semibold">{ev.name}</div><div className="mono text-[11px] text-muted">{t.tierName} · {t.code}</div></div>
                  <Btn variant="ghost" size="sm" onClick={() => { listResale(t.code); toast('Publicada en la reventa oficial al mismo precio', 'ok') }}>Publicar</Btn>
                </div>
              )
            })}
            {!mine.length && <p className="text-muted">No tenés entradas para revender.</p>}
          </div>
        )}
      </div>
    </Wrap>
  )
}

// ---------- GIFT CARDS ----------

export function GiftCards() {
  const { buyGift, giftCards } = useDemo()
  const [amount, setAmount] = useState(45000)
  const [to, setTo] = useState('')
  const [code, setCode] = useState<string | null>(null)
  return (
    <Wrap>
      <SectionHead n="01" title="Gift cards" eyebrow="Regalá una noche" right={<DemoBadge />} />
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_1fr]">
        <motion.div key={amount} initial={{ rotateY: -20, opacity: 0.6 }} animate={{ rotateY: 0, opacity: 1 }} className="relative isolate aspect-[1.6] overflow-hidden border border-line-2 p-6 glow [perspective:800px]">
          <BrandTexture texture="chrome" className="-z-10" />
          <div className="absolute -right-10 -bottom-16 -z-10 text-[220px] font-semibold text-white/5">30</div>
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-start justify-between"><img src={asset('RPC LOGO BLANCO.png')} alt="RPC" width={110} /><Gift className="text-acc" /></div>
            <div>
              <div className="mono text-[11px] text-acc2">Gift card · válida para cualquier fiesta</div>
              <div className="display mt-2 text-6xl">{money(amount)}</div>
              <div className="mono mt-2 text-[11px] text-muted">{to ? `Para ${to}` : 'Para alguien de la tribu'} · vence en 12 meses</div>
            </div>
          </div>
        </motion.div>
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[35000, 45000, 70000, 100000].map((a) => (
              <button key={a} onClick={() => setAmount(a)} aria-pressed={amount === a} className={`border py-4 text-lg font-semibold ${amount === a ? 'border-acc bg-[rgba(var(--acc-rgb),.1)] text-acc' : 'border-line hover:border-line-2'}`}>{money(a)}</button>
            ))}
          </div>
          <label className="block"><span className="eyebrow">¿Para quién?</span><input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Nombre" className="mt-2 w-full border border-line bg-transparent px-4 py-3 outline-none focus:border-acc" /></label>
          <Btn size="lg" className="w-full" onClick={() => { setCode(buyGift(amount, to || 'Alguien de la tribu')); toast('Gift card emitida', 'ok') }}>Comprar gift card</Btn>
          <p className="mono text-[10.5px] text-muted">Se canjea en el checkout de cualquier fecha. Si sobra saldo, queda para la próxima.</p>
          {giftCards.length > 0 && <div className="border-t border-line pt-4"><div className="eyebrow mb-2">Tus gift cards</div>{giftCards.map((g) => <div key={g.id} className="mono flex justify-between py-1 text-xs"><span>{g.code} · {g.to}</span><span>{money(g.amount)}</span></div>)}</div>}
        </div>
      </div>
      <Modal open={!!code} onClose={() => setCode(null)} title="Gift card lista">
        <div className="flex flex-col items-center gap-4 text-center">
          <QR value={code ?? ''} size={160} />
          <div className="mono text-lg">{code}</div>
          <Btn href={waLink(`Te regalo una noche en RPC 🎁 ${money(amount)} para la fiesta que quieras. Código: ${code}`)} className="w-full">Mandarla por WhatsApp</Btn>
        </div>
      </Modal>
    </Wrap>
  )
}

// ---------- MERCH DROP ----------

export function Merch() {
  const { wallet, raverIn, orderMerch, merchOrders } = useDemo()
  const hasTicket = raverIn && wallet.some((w) => !w.resale)
  return (
    <Wrap>
      <SectionHead n="01" title="Merch drop" eyebrow="Solo para los que tienen entrada" right={<DemoBadge />} />
      <p className="mb-6 text-sm text-muted">Reservá tu drop y retiralo en el puesto de merch de la fiesta.</p>
      {!hasTicket && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border border-acc p-5 glow">
          <div className="flex items-center gap-3"><Lock className="text-acc" /><div><div className="font-semibold">Drop bloqueado</div><div className="text-sm text-muted">Se desbloquea con una entrada en tu billetera. Lo retirás la noche de la fiesta.</div></div></div>
          <Btn to="/tribu">Entrar a la tribu</Btn>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {MERCH.map((m) => {
          const ordered = merchOrders.includes(m.id)
          return (
            <div key={m.id} className={`group border border-line glow-hover ${hasTicket ? '' : 'opacity-60'}`}>
              <div className="relative aspect-square overflow-hidden bg-[#07101D]">
                <img src={asset(m.img)} alt={m.name} width={1200} height={1200} loading="lazy" decoding="async" className={`h-full w-full object-contain transition duration-700 group-hover:scale-105 ${hasTicket ? '' : 'blur-sm'}`} />
                <span className="absolute top-2 right-2 left-2"><Badge className="bg-ink/85! text-[8px]! sm:text-[9.5px]!">{m.tag}</Badge></span>
              </div>
              <div className="p-4">
                <div className="min-h-[2.8em] text-sm font-semibold sm:text-base">{m.name}</div>
                <div className="mt-2 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"><span className="text-lg font-semibold">{money(m.price)}</span>
                  <Btn size="sm" variant={ordered ? 'ghost' : 'primary'} disabled={!hasTicket || ordered} icon={ordered ? <Check size={12} /> : <ShoppingBag size={12} />} onClick={() => { orderMerch(m.id); toast(`${m.name} reservado. Lo retirás en la fiesta.`, 'ok') }}>{ordered ? 'Reservado' : 'Reservar'}</Btn>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Wrap>
  )
}

// ---------- ACCESOS, RRPP, BOOKING Y PRENSA ----------

export function Accesos() {
  const links: [string, string][] = [
    ['Instagram', 'https://www.instagram.com/ravepartiescorp/'],
    ['SoundCloud · Javier Bússola', 'https://soundcloud.com/javier-bussola'],
    ['YouTube · RPC', 'https://www.youtube.com/@RavePartiesCorp'],
    ['YouTube · Javier Bússola', 'https://www.youtube.com/c/JavierBussola'],
  ]
  return (
    <Wrap>
      <SectionHead n="01" title="Accesos" eyebrow="Todo en un lugar" />
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/tribu" className="flex items-center justify-between border border-line px-5 py-5 font-bold glow-hover">Mi entrada <ArrowUpRight size={16} className="text-acc" /></Link>
        {links.map(([l, u]) => <a key={l} href={u} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between border border-line px-5 py-5 font-bold glow-hover">{l} <ArrowUpRight size={16} className="text-acc" /></a>)}
        <a href={waLink('Hola RPC, quiero sumarme como RRPP')} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between border border-line px-5 py-5 font-bold glow-hover">Quiero ser RRPP <ArrowUpRight size={16} className="text-acc" /></a>
        <a href={waLink('Hola RPC, escribo por booking')} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between border border-line px-5 py-5 font-bold glow-hover">Booking <ArrowUpRight size={16} className="text-acc" /></a>
        <a href={waLink('Hola RPC, escribo por prensa / acreditaciones')} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between border border-line px-5 py-5 font-bold glow-hover">Prensa y acreditaciones <ArrowUpRight size={16} className="text-acc" /></a>
      </div>

      <div className="mt-16">
        <SectionHead n="02" title="RRPP oficiales" eyebrow="Tickets sin cargo por servicio" right={<DemoBadge />} />
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6">
          {RRPP.map((r) => (
            <a key={r.code} href={waLink(`Hola ${r.name.split(' ')[0]}, quiero entradas para RPC (código ${r.code})`)} target="_blank" rel="noopener noreferrer" className="group border border-line p-4 glow-hover">
              <div className="mb-3 grid size-12 place-items-center rounded-full text-lg font-semibold text-ink" style={{ background: `hsl(${r.avatarHue} 90% 65%)` }}>{r.name[0]}</div>
              <div className="font-semibold">{r.name}</div>
              <div className="mono text-[10.5px] text-muted">Código {r.code}</div>
              <div className="mono mt-2 text-[10px] text-acc">WhatsApp ↗</div>
            </a>
          ))}
        </div>
        <p className="mono mt-3 text-[10.5px] text-muted">Nombres de ejemplo para la demo.</p>
      </div>

      <div className="mt-16 grid gap-3 md:grid-cols-2">
        {[{ t: 'Booking', d: 'Artistas, agencias y propuestas para cualquiera de las cinco fiestas. Mandanos rider y EPK.', img: 'javi.jpg' }, { t: 'Prensa', d: 'Acreditaciones, entrevistas y material de prensa de la temporada 2027. Respondemos en 48 h.', img: 'recap-magic.jpg' }].map((c) => (
          <div key={c.t} className="relative isolate flex min-h-[260px] flex-col justify-end overflow-hidden border border-line p-6">
            <div className="absolute inset-0 -z-10 bg-cover bg-center opacity-40" style={{ backgroundImage: `url("${asset(c.img)}")` }} />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink to-transparent" />
            <h3 className="display text-5xl">{c.t}</h3>
            <p className="mt-2 max-w-[44ch] text-sm text-[#C2D2E2]">{c.d}</p>
            <Btn className="mt-4 w-fit" variant="ghost" size="sm" href={waLink(`Hola RPC, escribo por ${c.t.toLowerCase()}`)}>Escribinos</Btn>
          </div>
        ))}
      </div>
    </Wrap>
  )
}

