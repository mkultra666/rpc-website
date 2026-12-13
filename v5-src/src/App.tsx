import { Route, Routes } from 'react-router'
import PublicLayout from './components/layout/Public'
import { Toaster } from './components/widgets'
import { useLiveEngine } from './lib/live'
import Sistema from './pages/Sistema'

export default function App() {
  useLiveEngine()
  return (
    <>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Sistema />} />
          <Route path="sistema" element={<Sistema />} />
        </Route>
      </Routes>
      <Toaster />
    </>
  )
}
