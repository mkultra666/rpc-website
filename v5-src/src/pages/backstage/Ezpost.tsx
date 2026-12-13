import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Bookmark, Check, Clock, Copy, Download, Heart, MessageCircle, MoreHorizontal, Send, Sparkles, Wand2, Zap, CalendarCheck, Film, Smartphone, Image as ImageIcon } from 'lucide-react'
import { brandBySlug } from '../../data/brands'
import { RRPP, rrppLink } from '../../data/rrpp'
import { ModuleHead, Panel } from '../../components/layout/Backstage'
import { BrandScope } from '../../components/brand'
import { Flyer } from '../../components/Flyer'
import { Badge, Btn, Tabs } from '../../components/ui'
import { Phone } from '../../components/widgets'
import { BrandManual } from '../Sistema'
import { useCurrentEvent } from './Ventas'
import { buildCampaign, defaultStatus, segmentPiece, triggerPieces, type Piece } from '../../lib/ezpost'
import { segments } from '../../lib/metrics'
import { dayMonth, shortDate } from '../../lib/format'
import { useDemo, useEventTiers, type PieceStatus } from '../../store/demo'
import { toast } from '../../store/toast'

const FLOW: PieceStatus[] = ['borrador', 'aprobado', 'programado', 'publicado']
const STATUS_TONE: Record<PieceStatus, 'muted' | 'acc' | 'warn' | 'ok'> = { borrador: 'muted', aprobado: 'acc', programado: 'warn', publicado: 'ok' }

/** Vista previa en un teléfono genérico (sin marcas de terceros). */
function Preview({ piece, mode }: { piece: Piece; mode: 'feed' | 'story' }) {
  const ev = useCurrentEvent()
  const b = brandBySlug(ev.brand)
  const lines = piece.caption.split('\n')
  return (
    <Phone>
      {mode === 'feed' ? (
        <div className="thin-scroll h-full overflow-y-auto bg-black pt-8 text-[11px]">
          <div className="flex items-center gap-2 px-3 py-2">
            <span className="grid size-7 place-items-center rounded-full p-[2px]" style={{ background: `linear-gradient(45deg, ${b.c}, ${b.c2})` }}><span className="grid size-full place-items-center rounded-full bg-black text-[7px] font-black">RPC</span></span>
            <span className="flex-1 font-bold">ravepartiescorp<span className="block text-[9px] font-normal text-muted">{ev.venue}</span></span>
            <MoreHorizontal size={14} />
          </div>
          <Flyer event={ev} badge={piece.badge} />
          <div className="flex items-center gap-3 px-3 py-2"><Heart size={18} /><MessageCircle size={18} /><Send size={18} /><Bookmark size={18} className="ml-auto" /></div>
          <div className="px-3 font-bold">2.418 me gusta</div>
          <div className="px-3 pt-1 pb-6 leading-snug whitespace-pre-line"><b>ravepartiescorp</b> {lines.slice(0, 7).join('\n')}{lines.length > 7 && <span className="text-muted"> … más</span>}</div>
        </div>
      ) : (
        <div className="relative h-full bg-black">
          <Flyer event={ev} format="story" badge={piece.badge} className="h-full" />
          <div className="absolute top-8 right-2 left-2 flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-0.5 flex-1 overflow-hidden rounded bg-white/30">{i === 0 && <motion.span className="block h-full bg-white" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 5, repeat: Infinity }} />}</span>)}</div>
          <div className="absolute top-11 left-3 flex items-center gap-2 text-[10px] font-bold"><span className="size-5 rounded-full" style={{ background: b.c }} />ravepartiescorp <span className="font-normal text-white/60">2 h</span></div>
          <div className="absolute right-3 bottom-4 left-3 flex items-center gap-2"><span className="flex-1 rounded-full border border-white/40 px-3 py-2 text-[10px] text-white/70">Enviar mensaje</span><Heart size={16} /><Send size={16} /></div>
        </div>
      )}
    </Phone>
  )
}

function CopyBox({ label, text, icon }: { label: string; text: string; icon: React.ReactNode }) {
  return (
    <div className="border border-line">
      <div className="flex items-center justify-between border-b border-line px-3 py-2"><span className="eyebrow flex items-center gap-1.5">{icon}{label}</span><button onClick={() => { navigator.clipboard?.writeText(text); toast('Copiado', 'ok') }} className="mono flex items-center gap-1 text-[10px] text-acc uppercase"><Copy size={11} /> Copiar</button></div>
      <pre className="thin-scroll max-h-[260px] overflow-y-auto p-3 font-[inherit] text-[13px] leading-relaxed whitespace-pre-wrap">{text}</pre>
    </div>
  )
}

/** Animación de "ezpost está generando" */
function Generating({ onDone }: { onDone: () => void }) {
  const steps = ['Leyendo la ficha del evento', 'Aplicando el manual de marca', 'Generando flyer y story 9:16', 'Escribiendo copy en tono manifiesto', 'Guion de reel y texto de WhatsApp', 'Armando el cronograma −30 → +1']
  const [i, setI] = useState(0)
  useEffect(() => {
    if (i >= steps.length) { const t = setTimeout(onDone, 400); return () => clearTimeout(t) }
    const t = setTimeout(() => setI((x) => x + 1), 480)
    return () => clearTimeout(t)
  }, [i, onDone, steps.length])
  return (
    <div className="grid place-items-center py-16">
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 3, ease: 'linear' }} className="mb-6 grid size-20 place-items-center rounded-full border-2 border-dashed border-acc"><Wand2 className="text-acc" /></motion.div>
      <ul className="space-y-2">{steps.map((s, k) => <motion.li key={s} initial={{ opacity: 0 }} animate={{ opacity: k <= i ? 1 : 0.25 }} className="mono flex items-center gap-2 text-sm">{k < i ? <Check size={14} className="text-ok" /> : <span className="size-3.5 rounded-full border border-line-2" />}{s}</motion.li>)}</ul>
    </div>
  )
}

function Campaign() {
  const ev = useCurrentEvent()
  const tiers = useEventTiers(ev.id)
  const { campaigns, generateCampaign, pieces, setPiece } = useDemo()
  const [params] = useSearchParams()
  const [gen, setGen] = useState(false)
  const has = campaigns.includes(ev.id)
  const base = useMemo(() => buildCampaign(ev), [ev])
  const triggers = useMemo(() => triggerPieces(ev, tiers), [ev, tiers])
  const segId = params.get('segmento')
  const seg = segId ? segments().find((s) => s.id === segId) : undefined
  const segP = seg ? segmentPiece(ev, seg.name, seg.idea) : null
  const all = [...(segP ? [segP] : []), ...triggers, ...base]
  const [sel, setSel] = useState<string>(all[0]?.id ?? '')
  const piece = all.find((p) => p.id === sel) ?? all[0]
  const [mode, setMode] = useState<'feed' | 'story'>('feed')
  const [fmt, setFmt] = useState<'ig' | 'story' | 'reel' | 'wa'>('ig')
  useEffect(() => { if (piece) setMode(piece.format === 'story' ? 'story' : 'feed') }, [piece?.id])
  const status = (p: Piece): PieceStatus => pieces[p.id] ?? (p.key.startsWith('trigger') || p.key === 'segment' ? 'borrador' : defaultStatus(p))

  if (!has && !gen) {
    return (
      <div className="grid place-items-center border border-dashed border-line-2 py-16 text-center">
        <Sparkles className="mb-3 text-acc" size={28} />
        <div className="text-2xl font-black uppercase">{ev.name} todavía no tiene campaña</div>
        <p className="mt-2 max-w-[46ch] text-sm text-muted">ezpost arma las 6 piezas del cronograma con la plantilla de {brandBySlug(ev.brand).short}: flyer, historia, copy, guion de reel y WhatsApp.</p>
        <Btn className="mt-6" size="lg" icon={<Wand2 size={15} />} onClick={() => setGen(true)} data-tour="ezpost-generate">Generar campaña con ezpost</Btn>
      </div>
    )
  }
  if (gen && !has) return <Generating onDone={() => { generateCampaign(ev.id); setGen(false); toast('Campaña generada: 6 piezas en borrador', 'ok') }} />

  return (
    <div className="grid gap-5 xl:grid-cols-[300px_1fr]">
      {/* vista previa */}
      <div className="space-y-3">
        <div className="flex justify-center gap-1">{(['feed', 'story'] as const).map((m) => <button key={m} onClick={() => setMode(m)} className={`mono flex items-center gap-1.5 border px-3 py-1.5 text-[10px] uppercase ${mode === m ? 'border-acc text-acc' : 'border-line text-muted'}`}>{m === 'feed' ? <ImageIcon size={12} /> : <Smartphone size={12} />}{m === 'feed' ? 'Feed' : 'Historia'}</button>)}</div>
        <AnimatePresence mode="wait"><motion.div key={piece.id + mode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><Preview piece={piece} mode={mode} /></motion.div></AnimatePresence>
      </div>

      <div className="min-w-0 space-y-5">
        {/* disparadores */}
        {(triggers.length > 0 || segP) && (
          <div className="space-y-2">
            {segP && <TriggerRow p={segP} label="Campaña para segmento" active={sel === segP.id} onSelect={() => setSel(segP.id)} status={status(segP)} onApprove={() => setPiece(segP.id, 'aprobado')} />}
            {triggers.map((t) => <TriggerRow key={t.id} p={t} label="Disparador por ventas" active={sel === t.id} onSelect={() => setSel(t.id)} status={status(t)} onApprove={() => { setPiece(t.id, 'aprobado'); toast('Pieza aprobada y en cola', 'ok') }} />)}
          </div>
        )}

        {/* cronograma */}
        <div data-tour="ezpost-queue">
          <div className="eyebrow mb-2 text-paper!">Cronograma de campaña</div>
          <div className="relative space-y-1.5 pl-5">
            <span className="absolute top-2 bottom-2 left-[7px] w-px bg-line" />
            {base.map((p) => {
              const st = status(p)
              const nextSt = FLOW[FLOW.indexOf(st) + 1]
              return (
                <motion.div layout key={p.id} onClick={() => setSel(p.id)} className={`relative flex cursor-pointer flex-wrap items-center gap-3 border px-3 py-2.5 ${sel === p.id ? 'border-acc bg-[rgba(var(--acc-rgb),.07)]' : 'border-line hover:border-line-2'}`}>
                  <span className={`absolute top-1/2 -left-[18px] size-2.5 -translate-y-1/2 rounded-full border-2 border-ink ${st === 'publicado' ? 'bg-ok' : st === 'borrador' ? 'bg-muted' : 'bg-acc'}`} />
                  <span className="mono w-14 text-xs text-muted">{p.offset === 0 ? 'Día D' : `${p.offset > 0 ? '+' : ''}${p.offset} d`}</span>
                  <span className="min-w-0 flex-1"><b className="block">{p.title}</b><span className="mono text-[10px] text-muted">{dayMonth(p.date)} · {p.format === 'feed' ? 'Post de feed' : p.format === 'story' ? 'Historia' : 'Reel'}</span></span>
                  <Badge tone={STATUS_TONE[st]}>{st}</Badge>
                  {nextSt && nextSt !== 'publicado' && (
                    <button onClick={(e) => { e.stopPropagation(); setPiece(p.id, nextSt); toast(nextSt === 'aprobado' ? `Aprobado: ${p.title}` : `Programado para el ${shortDate(p.date)} a las 19:00`, 'ok') }}
                      className="mono flex items-center gap-1 bg-acc px-2.5 py-1.5 text-[10px] font-semibold tracking-[.1em] text-ink uppercase">{nextSt === 'aprobado' ? <><Check size={11} /> Aprobar</> : <><CalendarCheck size={11} /> Programar</>}</button>
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* textos */}
        <div>
          <Tabs value={fmt} onChange={setFmt} items={[{ id: 'ig', label: 'Copy de Instagram' }, { id: 'story', label: 'Historia 9:16' }, { id: 'reel', label: 'Guion de reel' }, { id: 'wa', label: 'WhatsApp' }]} />
          <div className="mt-3">
            {fmt === 'ig' && <CopyBox label={piece.title} text={piece.caption} icon={<ImageIcon size={12} />} />}
            {fmt === 'story' && <div className="grid gap-3 sm:grid-cols-[160px_1fr]"><Flyer event={ev} format="story" badge={piece.badge} /><CopyBox label="Texto sobre la historia" text={piece.story} icon={<Smartphone size={12} />} /></div>}
            {fmt === 'reel' && <CopyBox label="Guion · 15 segundos" text={piece.reel.map((r, i) => `${i + 1}. ${r}`).join('\n') || 'Sin reel para esta pieza.'} icon={<Film size={12} />} />}
            {fmt === 'wa' && <CopyBox label="Mensaje para WhatsApp" text={piece.whatsapp} icon={<MessageCircle size={12} />} />}
          </div>
        </div>
      </div>
    </div>
  )
}

function TriggerRow({ p, label, active, onSelect, status, onApprove }: { p: Piece; label: string; active: boolean; onSelect: () => void; status: PieceStatus; onApprove: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} onClick={onSelect} className={`flex cursor-pointer flex-wrap items-center gap-3 border px-4 py-3 ${active ? 'border-warn bg-warn/10' : 'border-warn/50 bg-warn/5'}`}>
      <Zap size={18} className="text-warn" />
      <span className="min-w-0 flex-1"><span className="mono block text-[10px] tracking-[.14em] text-warn uppercase">{label}{p.badge ? ` · ${p.badge}` : ''}</span><b>{p.title}</b></span>
      {status === 'borrador' ? <Btn size="sm" onClick={(e) => { e.stopPropagation(); onApprove() }}>Aprobar y publicar</Btn> : <Badge tone="ok">{status}</Badge>}
    </motion.div>
  )
}

function RrppKit() {
  const ev = useCurrentEvent()
  const b = brandBySlug(ev.brand)
  const download = (code: string, name: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#02040A"/><rect x="60" y="60" width="960" height="1800" fill="none" stroke="${b.c}" stroke-width="4"/><text x="100" y="200" fill="#F7FBFF" font-family="Montserrat, sans-serif" font-size="40" letter-spacing="8">RPC PRESENTA</text><text x="100" y="760" fill="#F7FBFF" font-family="Montserrat, sans-serif" font-weight="900" font-size="150">${ev.name.toUpperCase().slice(0, 12)}</text><text x="100" y="860" fill="${b.c}" font-family="monospace" font-size="44">${ev.sub.toUpperCase()}</text><text x="100" y="1000" fill="#F7FBFF" font-family="Montserrat, sans-serif" font-weight="900" font-size="80">${shortDate(new Date(ev.date)).toUpperCase()} · ${ev.venue.toUpperCase()}</text><rect x="100" y="1500" width="880" height="200" fill="${b.c}"/><text x="140" y="1580" fill="#02040A" font-family="monospace" font-size="40">COMPRÁ CON MI CÓDIGO</text><text x="140" y="1660" fill="#02040A" font-family="Montserrat, sans-serif" font-weight="900" font-size="70">${code} · ${rrppLink(code, ev.id)}</text></svg>`
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
    const a = document.createElement('a')
    a.href = url; a.download = `kit-${ev.id}-${code.toLowerCase()}.svg`; a.click()
    URL.revokeObjectURL(url)
    toast(`Kit de ${name.split(' ')[0]} descargado`, 'ok')
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
      {RRPP.map((r) => (
        <div key={r.code} className="border border-line p-3">
          <BrandScope brand={ev.brand} className="relative">
            <Flyer event={ev} format="story" />
            <div className="absolute right-[6%] bottom-[16%] left-[6%] bg-acc p-2 text-ink"><div className="mono text-[8px] tracking-[.14em] uppercase">Comprá con mi código</div><div className="text-sm leading-none font-black">{r.code}</div></div>
          </BrandScope>
          <div className="mt-2 font-bold">{r.name}</div>
          <div className="mono truncate text-[10px] text-muted">{rrppLink(r.code, ev.id)}</div>
          <Btn size="sm" variant="ghost" className="mt-2 w-full" icon={<Download size={12} />} onClick={() => download(r.code, r.name)}>Descargar kit</Btn>
        </div>
      ))}
    </div>
  )
}

export default function Ezpost() {
  const [tab, setTab] = useState<'campana' | 'kit' | 'manual'>('campana')
  const ev = useCurrentEvent()
  return (
    <div className="space-y-5">
      <ModuleHead title="Comunicación · ezpost" sub="Campañas generadas con la plantilla de cada fiesta. ezpost respeta el manual de marca siempre." right={<Badge><Clock size={10} /> Publica a las 19:00 (mejor horario)</Badge>} />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'campana', label: 'Campaña' }, { id: 'kit', label: 'Kit RRPP' }, { id: 'manual', label: 'Manual de marca' }]} />
      {tab === 'campana' && <Panel key={ev.id}><Campaign /></Panel>}
      {tab === 'kit' && <Panel title={`Kit RRPP · ${ev.name}`}><RrppKit /></Panel>}
      {tab === 'manual' && <Panel title="Manual de marca"><BrandManual compact /></Panel>}
      <p className="mono text-[10.5px] text-muted">TODO PRODUCCIÓN: API de ezpost para renderizar y programar; publicación por la API oficial de la red social.</p>
    </div>
  )
}
