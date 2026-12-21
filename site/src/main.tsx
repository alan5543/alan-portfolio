import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

const root = document.getElementById('root')!
const app = <StrictMode><App /></StrictMode>
// The build writes the English page into index.html; the dev server does not.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
