import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, MessageCircle, Shuffle } from 'lucide-react'
import { Btn } from './ui'
import { RRPP, rrppWhatsApp, type RealEvent } from '../data/realEvents'
import './rrpp.css'

/** "¿No sabés a quién comprarle?": baraja los RRPP unos instantes y frena en uno al azar (nunca repite el anterior). */
function RandomRrpp({ event, onPick }: { event?: RealEvent; onPick: (i: number | null) => void }) {
  const [shown, setShown] = useState<number | null>(null)
  const [rolling, setRolling] = useState(false)
  const timer = useRef<number>(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const roll = () => {
    if (rolling) return
    const n = RRPP.length
    let final = Math.floor(Math.random() * n)
    if (final === shown) final = (final + 1 + Math.floor(Math.random() * (n - 1))) % n
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(final); onPick(final); return }
    setRolling(true); onPick(null)
    let step = 0, i = shown ?? 0
    const steps = 14 + ((final - (i + 14)) % n + n) % n // termina justo en el elegido
    const tick = () => {
      i = (i + 1) % n; step++
      setShown(i); onPick(i)
      if (step < steps) timer.current = window.setTimeout(tick, 40 + step * step * 0.6)
      else setRolling(false)
    }
    tick()
  }
  const r = shown === null ? null : RRPP[shown]
  return (
    <div className={`evl-random ${rolling ? 'is-rolling' : ''}`}>
      <div className="evl-random-copy">
        <strong>¿No sabés a quién comprarle?</strong>
        <span>Tirate un random y conocé a los mejores.</span>
      </div>
      <div className="evl-random-result" aria-live="polite">
        {r
          ? <><span className="evl-random-name">{r.name}</span>{!rolling && <a href={rrppWhatsApp(r, event)} target="_blank" rel="noopener noreferrer" className="evl-random-wa"><MessageCircle size={15} /> Escribile a {r.name.split(' ')[0]}</a>}</>
          : <span className="evl-random-name is-empty">???</span>}
      </div>
      <Btn size="lg" onClick={roll} disabled={rolling} icon={<Shuffle size={16} />}>{r && !rolling ? 'Tirar de nuevo' : 'Random RRPP'}</Btn>
    </div>
  )
}

/** Los RRPP oficiales (WhatsApp, sin service charge) con el Random RRPP. Sin fecha, el mensaje pide entradas para la próxima de RPC. */
export function RrppBlock({ event }: { event?: RealEvent }) {
  const [pick, setPick] = useState<number | null>(null)
  return (
    <>
      <ul className="evl-rrpp-grid">
        {RRPP.map((r, i) => (
          <li key={r.name} className={pick === i ? 'is-picked' : ''}><a href={rrppWhatsApp(r, event)} target="_blank" rel="noopener noreferrer" aria-label={`Escribirle a ${r.name} por WhatsApp, ${r.phone}`}>
            <span className="evl-rrpp-name">{r.name}</span>
            <span className="evl-rrpp-phone"><MessageCircle size={14} />{r.phone}</span>
            <ArrowUpRight className="evl-rrpp-go" size={16} />
          </a></li>
        ))}
      </ul>
      <RandomRrpp event={event} onPick={setPick} />
    </>
  )
}
