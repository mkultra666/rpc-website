import { lazy, Suspense } from 'react'
import { MotionConfig } from 'framer-motion'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { TourButton, TourOverlay } from './tour/Tour'
import { STAFF_STEPS } from './tour/steps'
import { Toaster } from './components/widgets'
import { useLiveEngine } from './lib/live'
import BackstageLayout from './components/layout/Backstage'
const Inicio = lazy(() => import('./pages/backstage/Inicio'))
const Actividad = lazy(() => import('./pages/backstage/Inicio').then((m) => ({ default: m.Actividad })))
const Ventas = lazy(() => import('./pages/backstage/Ventas'))
const Produccion = lazy(() => import('./pages/backstage/Produccion'))
const Finanzas = lazy(() => import('./pages/backstage/Finanzas'))
const Ezpost = lazy(() => import('./pages/backstage/Ezpost'))
const Puerta = lazy(() => import('./pages/backstage/Puerta'))
const EnVivo = lazy(() => import('./pages/backstage/EnVivo'))
const Pantalla = lazy(() => import('./pages/backstage/Puerta').then((m) => ({ default: m.Pantalla })))

/** App interna del equipo: un solo panel, los cuatro con acceso a todo. */
export default function StaffApp() {
  useLiveEngine()
  const loc = useLocation()
  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<div className="grid min-h-svh place-items-center text-sm text-muted">Cargando…</div>}>
        <Routes>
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
            <Route path="*" element={<Navigate to="/backstage" replace />} />
          </Route>
          <Route path="*" element={<Navigate to="/backstage" replace />} />
        </Routes>
      </Suspense>
      <Toaster />
      {!loc.pathname.startsWith('/backstage/pantalla') && <TourButton steps={STAFF_STEPS} storageKey="rpc-v6-staff-tour-invite" staff />}
      <TourOverlay steps={STAFF_STEPS} />
    </MotionConfig>
  )
}
