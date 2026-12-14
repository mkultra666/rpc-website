import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router'
import StaffApp from './StaffApp'
import './index.css'
import { setupApp } from './lib/app'
import { syncTabs } from './store/demo'

/** App interna del equipo (Javi, Caro, Isa y Jimmy). Se instala aparte: /v6/staff/ */
setupApp()
syncTabs()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <StaffApp />
    </HashRouter>
  </StrictMode>,
)
