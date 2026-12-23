// Used only at build time by scripts/prerender.mjs: turns the site into plain HTML.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'

export const render = () => renderToString(<StrictMode><App /></StrictMode>)
