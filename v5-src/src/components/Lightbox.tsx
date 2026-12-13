import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { asset } from '../lib/assets'

export interface LbItem { src: string; cap: string; extra?: React.ReactNode }

export function useLightbox(items: LbItem[]) {
  const [i, setI] = useState<number | null>(null)
  const open = useCallback((n: number) => setI(n), [])
  const close = useCallback(() => setI(null), [])
  const step = useCallback((d: number) => setI((x) => (x === null ? x : (x + d + items.length) % items.length)), [items.length])
  return { items, i, open, close, step }
}

/** Lightbox del archivo: flechas del teclado, Escape para cerrar, deslizar en el celu. */
export function Lightbox({ items, i, close, step }: ReturnType<typeof useLightbox>) {
  useEffect(() => {
    if (i === null) return
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [i, close, step])
  const it = i === null ? null : items[i]
  return (
    <AnimatePresence>
      {it && (
        <motion.div className="fixed inset-0 z-[250] flex flex-col bg-ink/95 backdrop-blur-xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={it.cap}>
          <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4" onClick={close}>
            <AnimatePresence mode="wait">
              <motion.div key={it.src} className="relative" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, info) => { if (info.offset.x < -60) step(1); else if (info.offset.x > 60) step(-1) }} onClick={(e) => e.stopPropagation()}>
                <img src={asset(it.src)} alt={it.cap} className="max-h-[78svh] max-w-[92vw] object-contain" draggable={false} />
                {it.extra}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-4">
            <span className="mono text-[11px] tracking-[.12em] text-muted uppercase">{(i ?? 0) + 1} / {items.length} · {it.cap}</span>
            <div className="flex gap-1">
              <button onClick={() => step(-1)} aria-label="Anterior" className="border border-line p-2.5 hover:border-acc"><ChevronLeft size={18} /></button>
              <button onClick={() => step(1)} aria-label="Siguiente" className="border border-line p-2.5 hover:border-acc"><ChevronRight size={18} /></button>
              <button onClick={close} aria-label="Cerrar" className="border border-line p-2.5 hover:border-acc"><X size={18} /></button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
