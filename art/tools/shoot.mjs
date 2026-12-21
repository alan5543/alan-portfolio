// node shoot.mjs <page.html> <out dir> <scale> <id> [id ...]   → one transparent PNG per element
import { chromium } from 'playwright'
import { resolve } from 'path'
const [,, page, out, scale, ...ids] = process.argv
const b = await chromium.launch({ channel: 'chrome' })
const p = await (await b.newContext({ viewport: { width: 1740, height: 1200 }, deviceScaleFactor: +scale })).newPage()
await p.goto('file://' + resolve(page)); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700)
for (const id of ids) await p.locator('#' + id).screenshot({ path: `${out}/${id.replace(/^s-/, '')}.png`, omitBackground: true })
await b.close()
