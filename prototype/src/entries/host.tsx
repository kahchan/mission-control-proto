import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/index.css'
import HostPage from '@/pages/HostPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HostPage />
  </StrictMode>,
)
