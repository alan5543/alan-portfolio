import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** The design contract lives in index.html for development and DESIGN.md; it is not shipped to visitors. */
const stripContract = (): Plugin => ({
  name: 'strip-design-contract',
  apply: 'build',
  transformIndexHtml: (html) => html.replace(/<!--\s*THESIS:[\s\S]*?-->\s*/, ''),
})

// Relative base: the build works at any GitHub Pages path (user or project site).
export default defineConfig({
  base: './',
  plugins: [react(), stripContract()],
})
