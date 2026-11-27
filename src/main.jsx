import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/pixelify-sans/400.css'
import '@fontsource/pixelify-sans/700.css'
import './styles.css'
import App from './App.jsx'
import { GRIDS, gridToSvg, svgUrl } from './ui/pixels.js'

const root = document.documentElement
root.style.setProperty('--cursor', `${svgUrl(gridToSvg(GRIDS.flecha, 2))} 1 1, default`)
root.style.setProperty('--cursor-mano', `${svgUrl(gridToSvg(GRIDS.puntero, 2))} 9 1, pointer`)

const icon = document.createElement('link')
icon.rel = 'icon'
icon.href = `data:image/svg+xml,${encodeURIComponent(gridToSvg(GRIDS.mano, 4))}`
document.head.appendChild(icon)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
