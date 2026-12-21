#!/usr/bin/env node
/**
 * Special Gothic Expanded One has no Chinese. This fetches a heavy Chinese companion, cut down to the
 * characters the page really uses, so a Chinese visitor downloads one small file instead of a full font.
 *   zh-Hant  Chiron Hei HK Black (Hong Kong letterforms)
 *   zh-Hans  Noto Sans SC Black
 * Run it after changing the Chinese in src/v5/copy.ts: npm run cjk-font
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
const out = root + 'public/v5/fonts/'
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' // makes the API answer with woff2
const FONTS = { 'zh-Hant': 'Chiron Hei HK', 'zh-Hans': 'Noto Sans SC' }

const vite = await createServer({ root, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
try {
  const { COPY } = await vite.ssrLoadModule('/src/v5/copy.ts')
  const words = (v) => (typeof v === 'string' ? v : typeof v === 'function' ? [0, 1, 2, 4].map((n) => v(n)).join('') : v && typeof v === 'object' ? Object.values(v).map(words).join('') : '')
  mkdirSync(out, { recursive: true })
  for (const [lang, family] of Object.entries(FONTS)) {
    const chars = [...new Set(words(COPY[lang]).match(/[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/gu))].sort().join('')
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family.replaceAll(' ', '+')}:wght@900&text=${encodeURIComponent(chars)}`, { headers: { 'User-Agent': UA } })).text()
    const url = css.match(/url\((https:[^)]+)\) format\('woff2'\)/)?.[1]
    if (!url) throw new Error(`no font for ${lang}`)
    const file = Buffer.from(await (await fetch(url)).arrayBuffer())
    writeFileSync(`${out}display-${lang}.woff2`, file)
    console.log(lang, family, `${chars.length} characters`, `${Math.round(file.length / 1024)} KB`)
  }
} finally { await vite.close() }
