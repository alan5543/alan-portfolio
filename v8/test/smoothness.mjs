// time between two frames while a visitor does everything. HEAD=1 opens a real window, which is what counts
import { chapter, open, run, until } from './kit.mjs'

await run({
  async all() {
    const p = await open({ deviceScaleFactor: 2 })
    const record = async (name, f) => {
      await p.evaluate(() => { const list = (window.frames_ = []); let last = performance.now(); window.on_ = true; requestAnimationFrame(function g(t) { list.push(t - last); last = t; if (window.on_) requestAnimationFrame(g) }) })
      await f()
      const a = (await p.evaluate(() => { window.on_ = false; return window.frames_ })).slice(2).sort((x, y) => x - y)
      console.log(name.padEnd(24), 'frames', a.length, ' median', a[a.length >> 1].toFixed(1), ' 95%', a[Math.floor(a.length * 0.95)].toFixed(1), ' worst', a.at(-1).toFixed(1), 'ms')
    }
    const roll = async (screens, steps) => { for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, screens * 860 / steps); await p.waitForTimeout(16) } }
    await p.mouse.move(700, 500)
    await record('first screen, turning', async () => { for (let i = 2; i < 6; i++) { await p.click(`.pick button:nth-of-type(${i})`); await p.waitForTimeout(1100) } })
    await record('short version', () => roll(5, 110))
    await p.evaluate(() => scrollTo(0, document.querySelector('.reel').offsetTop - innerHeight * 0.6))
    await p.waitForTimeout(500)
    const far = await p.evaluate(() => document.querySelector('.reel').offsetHeight / innerHeight)
    await record('the whole long version', () => roll(far, Math.round(far * 28)))
    await record('stamps and orders', async () => { for (const [k, q] of [['lala', '.tint'], ['study', '.tint'], ['stamplx', '.on .tint']]) { await chapter(p, k); if (k === 'stamplx') { await p.evaluate(() => document.querySelector('.case[data-k="stamplx"] .steps li:nth-child(1) > button').click()); await p.waitForTimeout(900) } for (let i = 0; i < 4; i++) { await p.click(`.case[data-k="${k}"] ${q}`); await p.waitForTimeout(500) } } })
    await record('a pack opens', async () => { await p.evaluate(() => document.querySelector('.case[data-k="stamplx"] .steps li:nth-child(2) > button').click()); await p.waitForTimeout(3200) })
    await record('answers and agents', async () => { await chapter(p, 'atlas'); for (const [n, q] of [[1, ''], [3, '.steps .chips button:nth-of-type(1)'], [4, '.act .btn:nth-of-type(1)']]) { await p.evaluate((i) => document.querySelector(`.case[data-k="atlas"] .steps li:nth-child(${i}) > button`).click(), n); await p.waitForTimeout(q ? 1300 : 4200); if (q) await p.click(q); await p.waitForTimeout(1500) } })
    await record('questions for the 60AI', async () => { await chapter(p, 'sixty'); for (const i of [1, 4]) { await p.click(`.talk .chips button:nth-of-type(${i})`); await p.waitForTimeout(3600) } })
    await record('details in and out', async () => { await chapter(p, 'atlas'); await p.click('.case [data-open]'); await p.waitForTimeout(900); await p.keyboard.press('Escape'); await until(p, () => film.dk === 0) })
  },
})
