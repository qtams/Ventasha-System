import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import AOS from 'aos'
import 'aos/dist/aos.css'
import '@fontsource-variable/instrument-sans'
import './index.css'
import App from './App.jsx'
import AuthProvider from './auth/AuthProvider.jsx'
import { dropIn } from './lib/toast.js'

// offset: always animate as soon as a page opens. Waiting for a scroll could leave a section hidden when a page gets shorter.
// Only put data-aos on elements whose className never changes: React would wipe the class AOS adds and hide them.
// Off for people who ask their computer for less motion.
AOS.init({ once: true, duration: 600, easing: 'ease-out-cubic', offset: -100000, disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches })

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
    <ToastContainer position="top-right" transition={dropIn} autoClose={3000} newestOnTop hideProgressBar />
  </StrictMode>,
)
