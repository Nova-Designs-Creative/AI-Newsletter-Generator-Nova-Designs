import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { InsforgeProvider } from '@insforge/react'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <InsforgeProvider
      baseUrl={import.meta.env.VITE_INSFORGE_BASE_URL || 'https://aictje5a.us-east.insforge.app'}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </InsforgeProvider>
  </StrictMode>,
)
