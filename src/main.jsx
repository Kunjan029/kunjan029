import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './styles/index.css'
import App from './App.jsx'
import { initClarity } from './utils/clarity.js'
import { initTrack } from './utils/track.js'

initClarity()
initTrack()

const root = document.getElementById('root')
const app = <StrictMode><App /></StrictMode>

// The live build ships the page as ready HTML (scripts/prerender.mjs) and React takes it over; `npm run dev` starts empty.
if (root.childElementCount) hydrateRoot(root, app)
else createRoot(root).render(app)
