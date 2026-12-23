// a slow line, a device without 3D, no scripts, a file that does not arrive, and the language switch
import { chromium } from 'playwright'
import { AT, browser, ok, open, run, state, until } from './kit.mjs'

const has = (p, name, timeout = 60000) => p.waitForFunction((n) => document.documentElement.classList.contains(n), name, { timeout })
const flat = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu', '--disable-3d-apis'] })

await run({
  async slow() {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 860 } })).newPage(), cdp = await p.context().newCDPSession(p)
    let kb = 0
    p.on('pageerror', (e) => ok('no script error on a slow line', false, e.message))
    cdp.on('Network.loadingFinished', (e) => { kb += e.encodedDataLength / 1024 })
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 90000 })
    const t = Date.now(), tell = (what) => console.log(`     ${what} after ${Date.now() - t} ms, ${Math.round(kb)} KB`)
    await p.goto(AT, { waitUntil: 'commit' })
    await p.waitForFunction(() => document.querySelector('h1')?.getBoundingClientRect().height > 50)
    tell('slow line (1.6 Mbit/s): the words')
    await has(p, 'on')
    tell('the first thing')
    await p.evaluate(() => document.querySelector('.rail a[href="#lala"]').click())
    ok('jumping ahead before all is there: the words are', await until(p, () => +document.querySelector('.case[data-k="lala"]').style.opacity > 0.9))
    await has(p, 'all')
    tell('everything')
  },
  async flat() {
    const p = await (await flat.newContext({ viewport: { width: 1440, height: 860 } })).newPage()
    await p.goto(AT)
    await has(p, 'no3d', 8000)
    const shown = await p.evaluate(() => [...document.querySelectorAll('.case')].filter((c) => getComputedStyle(c).visibility === 'visible' && c.offsetHeight > 100).length)
    ok('without 3D all eight chapters can be read', shown === 8, shown)
    ok('without 3D the headline is whole', (await p.locator('h1 .big').innerText()).trim().length > 10)
    await p.click('.case[data-k="solos"] [data-open]')
    await p.click('dialog[open] .how button:last-of-type')
    ok('details open there too', (await p.locator('dialog[open] .tell').innerText()).length > 10)
    await p.click('dialog[open] .shut')
    ok('and close, and the page still scrolls', !(await p.locator('dialog[open]').count()) && (await p.evaluate(() => { scrollTo(0, 900); return scrollY })) > 800)
    ok('no sideways scrolling', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  },
  async broken() {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 860 } })).newPage()
    await p.route('**/laptop.glb', (r) => r.abort())
    await p.goto(AT)
    await has(p, 'no3d', 15000)
    await p.click('.case[data-k="atlas"] [data-open]')
    await p.click('dialog[open] .shut')
    ok('a file that does not arrive gives the plain page, and it can be used', await p.evaluate(() => { scrollTo(0, 700); return scrollY > 600 && !document.documentElement.classList.contains('still') }))
  },
  async noScripts() {
    const p = await (await flat.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false })).newPage()
    await p.goto(AT)
    ok('without scripts the words are there', /Lalamove/.test(await p.locator('.case[data-k="lala"]').innerText()))
    ok('and so are the details', await p.locator('#d-atlas').isVisible())
  },
  async switching() {
    const p = await open({}, '#sixty', AT.replace(/zh-\w+\//, ''))
    for (const [code, words] of [['zh-Hant', '就有老師'], ['zh-Hans', '就有老师'], ['en', 'pocket']]) {
      await p.click('.lang summary')
      await p.click(`.lang a[hreflang="${code}"]`)
      await p.waitForURL((u) => (code === 'en' ? !/zh-/.test(u.href) : u.href.includes(code.toLowerCase())))
      await has(p, 'all')
      await p.waitForTimeout(600)
      ok(`to ${code}, same chapter`, (await state(p)).seen === 'sixty' && (await p.innerText('#h-sixty')).includes(words) && (await p.evaluate(() => document.documentElement.lang)) === code)
    }
    await p.click('.lang summary')
    await p.keyboard.press('Escape')
    ok('Escape closes the menu', !(await p.evaluate(() => document.querySelector('.lang').open)))
    await p.evaluate(() => scrollTo(0, 0))
    await p.waitForTimeout(600)
    await p.click('.lang summary')
    await p.click('.lang a[hreflang="zh-Hans"]')
    await has(p, 'all')
    ok('from the top, to the top', (await p.evaluate(() => scrollY)) === 0)
  },
  async translated() {
    for (const dir of ['zh-hant/', 'zh-hans/']) {
      const p = await open({}, '', AT.replace(/zh-\w+\//, '') + dir)
      const left = await p.evaluate(() => { const o = [], w = document.createTreeWalker(document.body, 4); while (w.nextNode()) { const s = w.currentNode.data.trim(); if (/[A-Za-z]{3,} [a-z]{2,} [a-z]{2,}/.test(s) && !w.currentNode.parentElement.closest('script, blockquote, q, .lang, [lang="en"]')) o.push(s) } return o })
      ok(dir + ' has no English sentence left', !left.length, left.join(' | ').slice(0, 200))
      const dead = await p.evaluate(async () => { const o = []; for (const a of document.querySelectorAll('a[href]')) if (a.origin === location.origin && !a.hash && !(await fetch(a.href, { method: 'HEAD' })).ok) o.push(a.href); return o })
      ok(dir + ' own links work', !dead.length, dead.join())
    }
  },
})
await flat.close()
