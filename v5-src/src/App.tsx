import { lazy, Suspense } from 'react'
import { MotionConfig } from 'framer-motion'
import { useLocation } from 'react-router'
import { TourButton, TourOverlay } from './tour/Tour'
import { Navigate, Route, Routes } from 'react-router'
import PublicLayout from './components/layout/Public'
import { Toaster } from './components/widgets'
import { LiveBanner } from './components/AppBits'
import { useLiveEngine } from './lib/live'
import Home from './pages/pista/Home'
import Agenda from './pages/pista/Agenda'
import Fiesta, { FiestasIndex } from './pages/pista/Fiestas'
import Evento from './pages/pista/Evento'
import Checkout from './pages/pista/Checkout'
import { Accesos, GiftCards, Merch, Reventa } from './pages/pista/Extras'
import { Archivo, Historia, Sets } from './pages/pista/Media'
const Sistema = lazy(() => import('./pages/Sistema'))
const BackstageLayout = lazy(() => import('./components/layout/Backstage'))
const Inicio = lazy(() => import('./pages/backstage/Inicio'))
const Actividad = lazy(() => import('./pages/backstage/Inicio').then((m) => ({ default: m.Actividad })))
const Ventas = lazy(() => import('./pages/backstage/Ventas'))
const Produccion = lazy(() => import('./pages/backstage/Produccion'))
const Finanzas = lazy(() => import('./pages/backstage/Finanzas'))
const Ezpost = lazy(() => import('./pages/backstage/Ezpost'))
const Puerta = lazy(() => import('./pages/backstage/Puerta'))
const EnVivo = lazy(() => import('./pages/backstage/EnVivo'))
const Pantalla = lazy(() => import('./pages/backstage/Puerta').then((m) => ({ default: m.Pantalla })))
import PrimeraVez from './pages/pista/PrimeraVez'
import { Beneficios, Billetera, Comunidad, Exclusivo, MisFotos, Pasaporte, Preferencias, TribuLayout } from './pages/tribu/Tribu'

export default function App() {
  useLiveEngine()
  const loc = useLocation()
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<div className="grid min-h-svh place-items-center mono text-xs text-muted">Cargando…</div>}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="agenda" element={<Agenda />} />
            <Route path="fiestas" element={<FiestasIndex />} />
            <Route path="fiesta/:slug" element={<Fiesta />} />
            <Route path="evento/:id" element={<Evento />} />
            <Route path="checkout/:id" element={<Checkout />} />
            <Route path="reventa" element={<Reventa />} />
            <Route path="gift" element={<GiftCards />} />
            <Route path="merch" element={<Merch />} />
            <Route path="accesos" element={<Accesos />} />
            <Route path="sets" element={<Sets />} />
            <Route path="archivo" element={<Archivo />} />
            <Route path="historia" element={<Historia />} />
            <Route path="sistema" element={<Sistema />} />
            <Route path="primera-vez" element={<PrimeraVez />} />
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
          <Route path="backstage/pantalla" element={<Pantalla />} />
          <Route path="backstage" element={<BackstageLayout />}>
            <Route index element={<Inicio />} />
            <Route path="ventas" element={<Ventas />} />
            <Route path="puerta" element={<Puerta />} />
            <Route path="envivo" element={<EnVivo />} />
            <Route path="produccion" element={<Produccion />} />
            <Route path="finanzas" element={<Finanzas />} />
            <Route path="ezpost" element={<Ezpost />} />
            <Route path="actividad" element={<Actividad />} />
            <Route path="*" element={<div className="text-muted">Módulo en construcción.</div>} />
          </Route>
        </Routes>
      </Suspense>
      <Toaster />
      <LiveBanner />
      {!loc.pathname.startsWith('/backstage/pantalla') && <TourButton />}
      <TourOverlay />
    </MotionConfig>
  )
}

