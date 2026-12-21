import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build, defineConfig, type Plugin, type ResolvedConfig } from 'vite'
import react from '@vitejs/plugin-react'

/** The two fonts of the first screen are asked for together with the page, not after the stylesheet. */
const preloadFonts = (): Plugin => ({
  name: 'preload-fonts',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (_html, { bundle }) => Object.keys(bundle ?? {})
      .filter((f) => /special-gothic-(latin-wght|expanded-one-latin-400)-normal.*\.woff2$/.test(f))
      .map((f) => ({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `./${f}`, crossorigin: '' }, injectTo: 'head' as const })),
  },
})

/**
 * Writes the rendered English page into index.html, so it can be read before (or without) JavaScript:
 * by a slow phone, a search engine, or an assistant that was handed the link.
 */
const prerender = (): Plugin => {
  let cfg: ResolvedConfig
  return {
    name: 'prerender',
    apply: 'build',
    configResolved: (c) => { cfg = c },
    async closeBundle() {
      if (cfg.build.ssr) return
      const tmp = mkdtempSync(join(cfg.root, 'node_modules/.prerender-'))
      try {
        await build({ configFile: false, root: cfg.root, mode: cfg.mode, logLevel: 'error', publicDir: false, plugins: [react()], ssr: { noExternal: true }, build: { ssr: 'src/entry-server.tsx', outDir: tmp, emptyOutDir: true } })
        const { render } = (await import(pathToFileURL(join(tmp, 'entry-server.js')).href)) as { render: () => string }
        const file = join(cfg.root, cfg.build.outDir, 'index.html')
        const html = readFileSync(file, 'utf8')
        if (!html.includes('<div id="root"></div>')) throw new Error('prerender: no empty #root in index.html')
        writeFileSync(file, html.replace('<div id="root"></div>', () => `<div id="root" data-en>${render()}</div>`))
      } finally { rmSync(tmp, { recursive: true, force: true }) }
    },
  }
}

// Relative base: the build works at any path.
export default defineConfig({
  base: './',
  plugins: [react(), preloadFonts(), prerender()],
})
