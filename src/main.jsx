import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <div style={{ fontFamily: '"Segoe UI", Arial, sans-serif', color: '#111827', backgroundColor: '#fff', minHeight: '100vh' }}>
      <App />
    </div>
  </StrictMode>,
)
