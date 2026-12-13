import { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import PublicLayout from './components/layout/Public'
import { Toaster } from './components/widgets'
import { useLiveEngine } from './lib/live'
import Home from './pages/pista/Home'
import Agenda from './pages/pista/Agenda'
import Fiesta, { FiestasIndex } from './pages/pista/Fiestas'
import Evento from './pages/pista/Evento'
import Checkout from './pages/pista/Checkout'
import { Accesos, GiftCards, Merch, Reventa } from './pages/pista/Extras'
import { Archivo, Historia, Sets } from './pages/pista/Media'
import Sistema from './pages/Sistema'

export default function App() {
  useLiveEngine()
  return (
    <>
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
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Suspense>
      <Toaster />
    </>
  )
}

