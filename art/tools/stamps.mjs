// node tools/stamps.mjs   → the eight ink stamps, as alpha masks (the ink colour is set in CSS)
import { chromium } from 'playwright'
import sharp from 'sharp'
import { fileURLToPath } from 'url'
const out = fileURLToPath(new URL('../../site/public/v5/stamps/', import.meta.url))
const b = await chromium.launch({ channel: 'chrome' })
const p = await (await b.newContext({ viewport: { width: 1740, height: 900 }, deviceScaleFactor: 1.5 })).newPage()
await p.goto(new URL('../textures/stamps.html', import.meta.url).href); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600)
for (const id of ['hello', 'atlas', 'stamplx', 'edumate', 'botornot', 'lalamove', 'solos', 'coffee']) {
  const shot = await p.locator('#s-' + id).screenshot({ omitBackground: true })
  const { data, info } = await sharp(shot).resize({ width: 320 }).ensureAlpha().extractChannel('alpha').raw().toBuffer({ resolveWithObject: true })
  const rgba = Buffer.alloc(info.width * info.height * 4)
  for (let k = 0; k < data.length; k++) rgba[k * 4 + 3] = data[k]
  await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 60, alphaQuality: 70, effort: 6 }).toFile(`${out}${id}.webp`)
}
await b.close()
