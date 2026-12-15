import { lazy, Suspense, useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { Navigate, Route, Routes, useParams } from 'react-router'
import { TourButton, TourOverlay } from './tour/Tour'
import { PUBLIC_STEPS } from './tour/steps'
import PublicLayout from './components/layout/Public'
import { Toaster } from './components/widgets'
import { LiveBanner } from './components/AppBits'
import { useLiveEngine } from './lib/live'
import { rootFile } from './lib/assets'
import Home from './pages/pista/Home'
import Agenda from './pages/pista/Agenda'
import Fiesta, { FiestasIndex } from './pages/pista/Fiestas'
import Evento from './pages/pista/Evento'
import Checkout from './pages/pista/Checkout'
import { Accesos, GiftCards, Merch, Reventa } from './pages/pista/Extras'
import { Historia } from './pages/pista/Media'
import PrimeraVez from './pages/pista/PrimeraVez'
import LaApp from './pages/pista/LaApp'
import HQ from './pages/pista/HQ'
import { realEventById } from './data/realEvents'
import { RadioBar } from './components/Radio'
import { Beneficios, Billetera, Comunidad, Exclusivo, MisFotos, Pasaporte, Preferencias, TribuLayout } from './pages/tribu/Tribu'
const Sistema = lazy(() => import('./pages/Sistema'))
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
  useLiveEngine()
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<div className="grid min-h-svh place-items-center text-sm text-muted">Cargando…</div>}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="agenda" element={<Agenda />} />
            <Route path="tickets" element={<Agenda />} />
            <Route path="fiestas" element={<FiestasIndex />} />
            <Route path="fiesta/:slug" element={<Fiesta />} />
            <Route path="evento/:id" element={<EventoPage />} />
            <Route path="checkout/:id" element={<Checkout />} />
            <Route path="reventa" element={<Reventa />} />
            <Route path="gift" element={<GiftCards />} />
            <Route path="merch" element={<Merch />} />
            <Route path="accesos" element={<Accesos />} />
            <Route path="hq" element={<HQ />} />
            <Route path="hq/:tab" element={<HQ />} />
            <Route path="sets" element={<Navigate to="/hq/sets" replace />} />
            <Route path="archivo" element={<Navigate to="/hq/fotos" replace />} />
            <Route path="historia" element={<Navigate to="/manifiesto" replace />} />
            <Route path="manifiesto" element={<Historia />} />
            <Route path="sistema" element={<Sistema />} />
            <Route path="primera-vez" element={<PrimeraVez />} />
            <Route path="app" element={<LaApp />} />
            <Route path="tribu" element={<TribuLayout />}>
              <Route index element={<Billetera />} />
              <Route path="pasaporte" element={<Pasaporte />} />
              <Route path="beneficios" element={<Beneficios />} />
              <Route path="fotos" element={<MisFotos />} />
              <Route path="exclusivo" element={<Exclusivo />} />
              <Route path="comunidad" element={<Comunidad />} />
              <Route path="preferencias" element={<Preferencias />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
          <Route path="backstage/*" element={<ToStaff />} />
        </Routes>
      </Suspense>
      <Toaster />
      <LiveBanner />
      <RadioBar />
      <TourButton steps={PUBLIC_STEPS} storageKey="rpc-v6-tour-invite" />
      <TourOverlay steps={PUBLIC_STEPS} />
    </MotionConfig>
  )
}
