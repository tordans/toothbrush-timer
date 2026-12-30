import '@fontsource-variable/nunito'
import './index.css'
import { RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { startSync } from './features/sync/sync-engine'
import { preventPinchZoomInHomeScreenApp } from './lib/no-zoom'
import { router } from './router'

startSync()
preventPinchZoomInHomeScreenApp()

// After turning the iPhone, the Home Screen app can leave the page scrolled by the status bar's
// height: everything sits too high, a band shows at the bottom and taps land beside the buttons.
// The page never scrolls on purpose (index.css), so put it back to the top.
window.addEventListener('resize', () => requestAnimationFrame(() => window.scrollTo(0, 0)))

// Offline start on weak Wi-Fi. Only in the build: in dev it would cache Vite's modules.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js'))
}

const root = document.getElementById('root')
if (!root) throw new Error('#root missing')

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
