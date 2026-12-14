import { useEffect, useState } from 'react'
import { rootFile } from './assets'
import { now as clock } from './clock'

/**
 * RPC COMO APP (PWA)
 * ------------------
 * - Se instala desde el navegador ("Agregar a inicio") y abre a pantalla completa.
 * - El service worker (public/sw.js) guarda la app: el QR abre aunque no haya señal.
 * - Las notificaciones de la noche salen por el sistema del celular.
 *
 * TODO PRODUCCIÓN: el aviso lo manda el servidor por Web Push (claves VAPID,
 * suscripción guardada por usuario en Supabase). En la demo lo dispara la misma
 * página, por eso solo llega al celular donde está abierta.
 */

interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

let deferred: InstallEvent | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((f) => f())

export function setupApp() {
  if (typeof window === 'undefined') return
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as InstallEvent; emit() })
  addEventListener('appinstalled', () => { deferred = null; emit() })
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    addEventListener('load', () => { navigator.serviceWorker.register(rootFile('sw.js'), { scope: rootFile('') }).catch(() => {}) })
  }
}

export const isStandalone = () =>
  typeof window !== 'undefined' && (matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true)

export const isIOS = () => typeof navigator !== 'undefined' && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

/** Estado para la tarjeta "Instalá la app" */
export function useInstall() {
  const [, force] = useState(0)
  useEffect(() => { const f = () => force((n) => n + 1); listeners.add(f); return () => { listeners.delete(f) } }, [])
  return {
    installed: isStandalone(),
    canPrompt: !!deferred,
    ios: isIOS(),
    prompt: async () => {
      if (!deferred) return false
      await deferred.prompt()
      const { outcome } = await deferred.userChoice
      deferred = null
      emit()
      return outcome === 'accepted'
    },
  }
}

export type PushPermission = 'granted' | 'denied' | 'default' | 'unsupported'

export const pushPermission = (): PushPermission => (typeof Notification === 'undefined' ? 'unsupported' : Notification.permission)

export async function askPush(): Promise<PushPermission> {
  if (typeof Notification === 'undefined') return 'unsupported'
  try { return await Notification.requestPermission() } catch { return Notification.permission }
}

/** Muestra la notificación del sistema si la persona dio permiso. Devuelve si salió. */
export async function systemNotify(title: string, body: string, url = rootFile('#/tribu')): Promise<boolean> {
  if (pushPermission() !== 'granted') return false
  const opts: NotificationOptions & { renotify?: boolean; vibrate?: number[] } = {
    body, icon: rootFile('icons/icon-192.png'), badge: rootFile('icons/badge-96.png'), tag: 'rpc-' + clock(), data: { url }, vibrate: [120, 60, 120],
  }
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined
    if (reg) { await reg.showNotification(title, opts); return true }
    new Notification(title, opts)
    return true
  } catch { return false }
}
