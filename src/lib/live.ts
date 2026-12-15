import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { useDemo } from '../store/demo'
import { toast } from '../store/toast'
import { EVENTS } from '../data/events'
import { brandBySlug } from '../data/brands'

/**
 * MOTOR "EN VIVO" DE LA DEMO
 * Cada 14–24 s alguien compra entradas. Baja el stock, se mueve el backstage
 * y, si estás mirando esa fecha, aparece un toast sutil.
 * TODO PRODUCCIÓN: esto lo reemplaza una suscripción a Supabase Realtime
 * sobre la tabla `orders`.
 */
/** Sitio público: sin ventas simuladas. Solo vuelve arriba de todo al cambiar de página. */
export function useScrollTop() {
  const loc = useLocation()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }) }, [loc.pathname])
}

/** App del equipo (demo): ventas simuladas para que se muevan los tableros. */
export function useLiveEngine() {
  const loc = useLocation()
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const tick = () => {
      const sale = useDemo.getState().simulateSale()
      if (Math.random() < 0.35) useDemo.getState().bumpVotes()
      if (sale) {
        const path = window.location.hash.replace('#', '')
        const ev = EVENTS.find((e) => e.id === sale.eventId)!
        const color = brandBySlug(ev.brand).c
        if (path.startsWith('/evento/' + sale.eventId) || path.startsWith('/checkout/' + sale.eventId)) {
          toast(`Alguien de ${sale.area} acaba de comprar ${sale.qty} ${sale.qty === 1 ? 'entrada' : 'entradas'}`, 'live', color)
        } else if (path.startsWith('/backstage') && !path.startsWith('/backstage/pantalla') && useDemo.getState().role) {
          toast(`Nueva venta · ${ev.name} · ${sale.qty} × desde ${sale.area}`, 'live', color)
        }
      }
      t = setTimeout(tick, 14000 + Math.random() * 10000)
    }
    t = setTimeout(tick, 6000)
    return () => clearTimeout(t)
  }, [])
  // al cambiar de página, arriba de todo
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }) }, [loc.pathname])
}
