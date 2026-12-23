// does everything fit? Every chapter and its details in fifteen windows: no words under the menu or the bar, nothing sticking out, room for the thing, targets big enough for a finger
import { CHAPTERS, chapter, ok, open, run, until } from './kit.mjs'

const WINDOWS = { 'oldest phone': [320, 568, 1], 'small phone': [375, 667, 1], 'phone with bars': [393, 659, 1], 'narrow phone': [360, 740, 1], phone: [390, 844, 1], 'large phone': [430, 932, 1], 'phone sideways': [844, 390, 1], 'and with bars': [750, 340, 1], 'small phone sideways': [667, 331, 1], 'small tablet': [744, 1133, 1], 'tablet upright': [820, 1180, 1], 'tablet sideways': [1180, 820, 1], 'low laptop': [1280, 640], laptop: [1440, 900], 'large screen': [2560, 1440] }

async function measure(p) {
  return p.evaluate(() => {
    const box = (e) => e.getBoundingClientRect(), shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && box(e).width > 2
    const el = [...document.querySelectorAll('.case')].find((c) => +c.style.opacity > 0.9), c = box(el), bar = box(document.querySelector('.rail')), menu = box(document.querySelector('.top .me')), tall = getComputedStyle(document.documentElement).getPropertyValue('--layout').trim() === 'tall', bad = []
    const first = [...el.children].find(shown), top = box(first).top
    if (tall) { if (top - bar.bottom < 90) bad.push(`only ${Math.round(top - bar.bottom)} px for the thing`); if (c.bottom > innerHeight - 6) bad.push('below the window') } else { if (top < menu.bottom - 1) bad.push(`words ${Math.round(menu.bottom - top)} px under the menu`); if (c.bottom > bar.top) bad.push(`words ${Math.round(c.bottom - bar.top)} px over the bar`) }
    for (const e of el.querySelectorAll('p, a, button, h2, li, input, dl, blockquote')) if (shown(e) && !e.matches('.sr, .answer')) { const b = box(e); if (b.right > innerWidth + 0.5 || b.left < -0.5) bad.push('sticks out: ' + e.textContent.slice(0, 20)); if (e.matches('a, button') && b.height < 24) bad.push(`${Math.round(b.height)} px high: ${e.textContent.slice(0, 20)}`) }
    for (const e of el.querySelectorAll('h2, h2 .nb')) if (shown(e) && box(e).right > c.right + 2) bad.push(`${Math.round(box(e).right - c.right)} px over the thing: ${e.textContent.slice(0, 20)}`)
    for (const e of el.querySelectorAll('a, button, input')) if (shown(e)) { const b = box(e), t = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); if (t !== e && !e.contains(t)) bad.push(`covered by ${t?.tagName} ${t?.textContent.trim().slice(0, 16)}: ${e.textContent.slice(0, 20)}`) }
    if (document.documentElement.scrollWidth > innerWidth) bad.push('the page scrolls sideways')
    return bad
  })
}
/** the details: nothing sticks out, and a press on a box shows its words without scrolling */
async function details(p, k) {
  await p.evaluate((id) => document.querySelector(`.case[data-k="${id}"] [data-open]`).click(), k)
  await until(p, () => film.dk > 0.97)
  const bad = await p.evaluate(async () => {
    const d = document.querySelector('dialog[open]'), page = d.querySelector('.page'), o = [], box = (e) => e.getBoundingClientRect(), edge = box(page)
    if (page.scrollWidth > page.clientWidth + 1) o.push('scrolls sideways')
    for (const e of d.querySelectorAll('.how > *, .how button, h2, h3, p, li, dt, dd, table, .to a')) if (box(e).width && (box(e).right > edge.right + 0.5 || box(e).left < edge.left - 0.5)) o.push('sticks out: ' + e.textContent.trim().slice(0, 20))
    for (const b of d.querySelectorAll('.how button')) {
      b.scrollIntoView({ block: 'nearest' })
      b.click()
      await new Promise((r) => setTimeout(r, 450))
      const t = box(d.querySelector('.tell')), r = box(b), upright = getComputedStyle(b.closest('.how')).flexDirection === 'column'
      if (upright && (t.top < r.bottom || t.top > r.bottom + 30 || t.bottom > edge.bottom + 1 || r.top < edge.top - 1)) o.push('the words are not under ' + b.textContent)
    }
    return o
  })
  await p.keyboard.press('Escape')
  await until(p, () => film.dk === 0)
  return bad
}
const parts = {}
for (const [name, [width, height, finger]] of Object.entries(WINDOWS)) {
  parts[name] = async () => {
    const p = await open({ viewport: { width, height }, hasTouch: !!finger, isMobile: !!finger }), bad = []
    const look = async (where) => { for (const b of await measure(p)) bad.push(where + ': ' + b) }
    const words = await p.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(), w = r('.words'), o = []; if (w.top < r('.top .me').bottom - 1) o.push('first screen: words under the menu'); if (w.bottom > r('.pick').top) o.push('first screen: words over the names'); if (r('.slot').right > innerWidth + 1 || [...document.querySelectorAll('.slot i')].some((i) => i.getBoundingClientRect().right > innerWidth)) o.push('first screen: the last word sticks out'); return o })
    bad.push(...words)
    for (const k of CHAPTERS) {
      await chapter(p, k)
      await p.waitForTimeout(300)
      await look(k)
      if (k === 'atlas' || k === 'stamplx') {
        for (const i of k === 'atlas' ? [1, 2, 3, 4] : [1, 2, 3]) {
          await p.evaluate(([id, n]) => document.querySelector(`.case[data-k="${id}"] .steps li:nth-child(${n}) > button`).click(), [k, i])
          await p.waitForTimeout(1500)
          if (k === 'atlas' && i === 3) await p.evaluate(() => document.querySelector('.steps .chips button').click())
          await p.waitForTimeout(500)
          await look(`${k}, step ${i}`)
        }
      }
      if (k === 'sixty') for (const i of [1, 2, 3, 4]) { await p.evaluate((n) => document.querySelector(`.talk .chips button:nth-child(${n})`).click(), i); await p.waitForTimeout(250); await look(`sixty, question ${i}`) }
      if (k === 'bot') { await p.evaluate(() => document.querySelector('[data-a="ai"]').click()); await p.waitForTimeout(500); await look('bot, answered') }
      if (k !== 'ball') for (const b of await details(p, k)) bad.push(k + ', details: ' + b)
    }
    ok(`${name}, ${width} x ${height}`, !bad.length, '\n       ' + bad.join('\n       '))
  }
}
await run(parts)
