// node tools/glasses-poster.mjs   → the still picture that stands in for the live glasses (needs the dev server)
import { chromium } from 'playwright'
import { writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
const b = await chromium.launch({ channel: 'chrome' })
const p = await (await b.newContext({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1.4 })).newPage()
await p.goto(process.env.SITE ?? 'http://localhost:5199')
const url = await p.evaluate(async () => {
  document.body.innerHTML = '<div id="h" style="position:fixed;left:0;top:0;width:1025px;height:630px"></div>'
  const still = { pitch: 0, yaw: 0, roll: 0 }
  const m = await (await import('/src/v5/scenes/glasses3d.ts')).mountGlasses(document.getElementById('h'))
  m.draw(still); await new Promise((r) => setTimeout(r, 300)); m.draw(still)
  return document.querySelector('#h canvas').toDataURL('image/webp', 0.86)
})
writeFileSync(fileURLToPath(new URL('../../site/public/v5/table/glasses-front.webp', import.meta.url)), Buffer.from(url.split(',')[1], 'base64'))
await b.close()
