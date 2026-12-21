import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.tsx'

/** The English page as HTML, for the build (see vite.config.ts). */
export const render = () => renderToString(<StrictMode><App /></StrictMode>)
