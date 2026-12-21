// node tools/brand.mjs   → apple-touch-icon.png and og.png (the link preview), taken from the running dev server
import { chromium } from 'playwright'
import sharp from 'sharp'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
const P = fileURLToPath(new URL('../../site/public/', import.meta.url)), URL_ = process.env.SITE ?? 'http://localhost:5199'
const b = await chromium.launch({ channel: 'chrome' })
// touch icon: the favicon without its own rounded corners (iOS cuts them)
const svg = readFileSync(P + 'favicon.svg', 'utf8').replace('rx="14" fill="#2f5bff"', 'fill="#2f5bff"')
await sharp(Buffer.from(svg), { density: 400 }).resize(180, 180).png({ compressionLevel: 9 }).toFile(P + 'apple-touch-icon.png')
// share picture: the real table, at the size link previews use
const p = await (await b.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 })).newPage()
await p.goto(URL_ + '/?lang=en'); await p.evaluate(() => document.fonts.ready)
await p.addStyleTag({ content: '.table__stage .langs,.turn{visibility:hidden!important}.front__act{display:none!important}.front__say{padding-bottom:0!important}.front__role,.front__line{font-size:calc(.86*var(--u))!important}.front__now{font-size:calc(.62*var(--u))!important}' }); await p.waitForTimeout(2600)
const shot = await p.screenshot({ type: 'png' }); await b.close()
await sharp(shot).resize(1200, 630).png({ palette: true, quality: 92, effort: 10 }).toFile(P + 'og.png')
