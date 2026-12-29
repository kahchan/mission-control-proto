import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/index.css'
import FriendPage from '@/pages/FriendPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FriendPage />
  </StrictMode>,
)
