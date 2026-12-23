// what the checks share. AT chooses the address, and with it the language: AT=http://127.0.0.1:5194/zh-hant/
// ENGINE=webkit runs them in the engine of Safari (npx playwright install webkit; WEBKIT=… for one that is somewhere else)
import { AsyncLocalStorage } from 'node:async_hooks'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { chromium, webkit } from 'playwright'

export const AT = process.env.AT || 'http://127.0.0.1:5194/'
export const browser = await (process.env.ENGINE === 'webkit' ? webkit.launch({ executablePath: process.env.WEBKIT }) : chromium.launch({ channel: 'chrome', headless: !process.env.HEAD, args: process.env.HEAD ? ['--window-position=2400,2400'] : [] }))
export const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }
export const CHAPTERS = ['atlas', 'stamplx', 'solos', 'lala', 'study', 'bot', 'sixty', 'ball']

const opened = new AsyncLocalStorage()
let bad = 0
export function ok(name, good, more = '') {
  if (!good) bad++
  console.log(good ? 'ok  ' : 'FAIL', name, more)
}
/** a page with everything loaded */
export async function open(options = {}, hash = '', at = AT) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 860 }, ...options }), p = await context.newPage()
  opened.getStore()?.push(context)
  p.on('pageerror', (e) => ok('no script error', false, e.message))
  await p.goto(at + hash)
  await p.waitForFunction(() => document.documentElement.classList.contains('all'), null, { timeout: 40000 })
  await p.waitForTimeout(400)
  return p
}
export const state = (p) => p.evaluate(() => ({
  ...film,
  y: scrollY,
  hash: location.hash,
  open: document.querySelector('dialog[open]')?.id || '',
  name: document.querySelector('.pick [aria-pressed="true"] b')?.textContent,
  room: document.documentElement.dataset.k,
  seen: [...document.querySelectorAll('.case')].filter((c) => getComputedStyle(c).visibility === 'visible' && +c.style.opacity > 0.9).map((c) => c.dataset.k).join(),
}))
export const until = (p, f, arg, timeout = 5000) => p.waitForFunction(f, arg, { timeout }).then(() => true, () => false)
/** press a chapter in the bar and wait until it stands there */
export async function chapter(p, k) {
  await p.evaluate((id) => document.querySelector(`.rail a[href="#${id}"]`).click(), k)
  const there = await until(p, (id) => { const c = document.querySelector(`.case[data-k="${id}"]`); return film.at >= 0 && +c.style.opacity > 0.99 && document.documentElement.dataset.k === id }, k)
  await p.waitForTimeout(250)
  return there
}
const source = () => fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8')
/** accessibility rules, WCAG 2.2 AA and best practice */
export async function axe(p, name) {
  if (!(await p.evaluate(() => 'axe' in window))) await p.evaluate(source())
  const found = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((v) => `${v.id} x${v.nodes.length} ${v.nodes[0].target} ${(v.nodes[0].any[0]?.message || '').slice(0, 130)}`))
  ok('axe: ' + name, !found.length, found.join('; '))
}
/** runs the parts, or only those named on the command line. JOBS: how many at the same time; more than a few make the computer slow for everybody else */
export async function run(parts) {
  const asked = process.argv.slice(2), names = Object.keys(parts).filter((n) => !asked.length || asked.includes(n))
  await Promise.all(Array.from({ length: +process.env.JOBS || 3 }, async () => {
    while (names.length) {
      const n = names.shift(), mine = []
      await opened.run(mine, parts[n]).catch((e) => ok(n + ' finished', false, e.message.slice(0, 300)))
      await Promise.all(mine.map((c) => c.close()))
    }
  }))
  console.log(bad ? bad + ' problems' : 'all good', AT)
  await browser.close()
  process.exitCode = bad ? 1 : 0
}
