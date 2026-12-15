import { lazy, Suspense, useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { Navigate, Route, Routes, useParams } from 'react-router'
import PublicLayout from './components/layout/Public'
import { Toaster } from './components/widgets'
import { LiveBanner } from './components/AppBits'
import { useScrollTop } from './lib/live'
import { RadioRPC } from './components/RadioRPC'
import { rootFile } from './lib/assets'
import Home from './pages/pista/Home'
import Agenda from './pages/pista/Agenda'
import Evento from './pages/pista/Evento'
import Checkout from './pages/pista/Checkout'
import LaApp from './pages/pista/LaApp'
import HQ from './pages/pista/HQ'
import { realEventById } from './data/realEvents'
const EventLanding = lazy(() => import('./pages/pista/EventLanding'))

/** Las fechas reales tienen landing propia; las de ejemplo, la página de fecha de la demo. */
function EventoPage() {
  const { id } = useParams()
  const real = realEventById(id)
  return real ? <EventLanding key={real.id} event={real} /> : <Evento />
}

/** Los links viejos a /backstage van a la app del equipo, que vive aparte. */
function ToStaff() {
  useEffect(() => { window.location.href = rootFile('staff/') }, [])
  return null
}

/** Sitio público + cuenta del raver. La app del equipo está en StaffApp.tsx. */
export default function App() {
  useScrollTop()
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<div className="grid min-h-svh place-items-center text-sm text-muted">Cargando…</div>}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="agenda" element={<Agenda />} />
            <Route path="tickets" element={<Agenda />} />
            {/* Propuestas: ocultas por ahora */}
            <Route path="fiestas" element={<Navigate to="/" replace />} />
            <Route path="fiesta/:slug" element={<Navigate to="/" replace />} />
            <Route path="evento/:id" element={<EventoPage />} />
            <Route path="checkout/:id" element={<Checkout />} />
            <Route path="hq" element={<HQ />} />
            <Route path="hq/:tab" element={<HQ />} />
            <Route path="sets" element={<Navigate to="/hq/sets" replace />} />
            <Route path="archivo" element={<Navigate to="/hq/fotos" replace />} />
            {/* Manifiesto / Historia RPC: oculto por ahora, se agrega más adelante */}
            <Route path="historia" element={<Navigate to="/" replace />} />
            <Route path="manifiesto" element={<Navigate to="/" replace />} />
            {/* ¿Primera vez?: oculta por ahora */}
            <Route path="primera-vez" element={<Navigate to="/" replace />} />
            <Route path="app" element={<LaApp />} />
            {/* Mi cuenta: oculta por ahora (la cuenta todavía no existe de verdad) */}
            <Route path="tribu/*" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
          <Route path="backstage/*" element={<ToStaff />} />
        </Routes>
      </Suspense>
      <RadioRPC />
      <Toaster />
      <LiveBanner />
    </MotionConfig>
  )
}
