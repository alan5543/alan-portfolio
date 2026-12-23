// makes the turning pictures of the list, src/t/r-*.webp. Run with the page served, then build again
import fs from 'node:fs'
import { open, run } from './kit.mjs'

/* the two big ones need more detail. The travel agent is the same phone with another picture on it */
const make = (k, size = 480, thing = k, other = '') => async () => {
  const p = await open({ viewport: { width: 1280, height: 800 } })
  await p.route('**/t/travel-chat.webp', (r) => r.fulfill({ body: fs.readFileSync(new URL('../art/pictures/travel-chat.webp', import.meta.url)), contentType: 'image/webp' }))
  const data = Buffer.from((await p.evaluate(([id, px, pic]) => strip(id, 15, px, pic), [thing, size, other])).split(',')[1], 'base64')
  fs.writeFileSync(new URL(`../src/t/r-${k}.webp`, import.meta.url), data)
  console.log(k, Math.round(data.length / 1024) + ' KB')
}
await run({ atlas: make('atlas', 680), stamplx: make('stamplx', 640), sixty: make('sixty'), bot: make('bot'), lala: make('lala'), solos: make('solos'), study: make('study'), travel: make('travel', 480, 'stamplx', 'travel-chat') })
