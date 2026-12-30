import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/index.css'
import GuestPage from '@/pages/GuestPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GuestPage />
  </StrictMode>,
)
