/*
 * Service worker de RPC (demo). Cubre el sitio y la app del equipo en /staff/.
 * - La app abre aunque no haya señal (las entradas y el QR quedan guardados).
 * - Muestra las notificaciones de la noche y, al tocarlas, abre la billetera.
 * TODO PRODUCCIÓN: escuchar el evento `push` que manda el servidor (Web Push
 * con claves VAPID) en vez de que la página dispare la notificación.
 */
// cambiar el nombre cuando haya que forzar que todos reciban archivos nuevos (p. ej. el favicon)
const CACHE = 'rpc-v7'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
))

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || !req.url.startsWith('http')) return
  const url = new URL(req.url)
  const sameOrigin = url.origin === self.location.origin
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)
  if (!sameOrigin && !isFont) return
  // audio y video piden pedazos (Range): esos van directo a la red
  if (req.headers.has('range') || /\.(mp3|mp4|webm|m4a|wav)$/i.test(url.pathname)) return
  // páginas: primero la red (para tener siempre la última versión), si no hay señal, lo guardado
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((k) => k.put(req, c)); return r })
        .catch(() => caches.match(req).then((r) => r || caches.match('./')))
    )
    return
  }
  // archivos (js, css, imágenes, fuentes): lo guardado al toque y se refresca por detrás
  e.respondWith(
    caches.open(CACHE).then(async (k) => {
      const hit = await k.match(req)
      const net = fetch(req).then((r) => { if (r.ok && r.status === 200) k.put(req, r.clone()); return r }).catch(() => hit)
      return hit || net
    })
  )
})

// TODO PRODUCCIÓN: así llega el aviso real desde el servidor
self.addEventListener('push', (e) => {
  const d = e.data ? e.data.json() : { title: 'RPC', body: 'Tenés un aviso nuevo' }
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', data: { url: d.url || './#/tribu' } }))
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const target = new URL((e.notification.data && e.notification.data.url) || './#/tribu', self.registration.scope).href
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ('focus' in c) { c.navigate ? c.navigate(target).catch(() => {}) : null; return c.focus() } }
      return self.clients.openWindow(target)
    })
  )
})
