// the first screen and the short version: a pull, a flick, the keyboard, details from three places, Back, a direct link
import { axe, ok, open, run, state, until } from './kit.mjs'

const settled = (p, i) => until(p, (n) => film.hero.i === n && film.hero.j < 0, i)
/** it turns by itself: start from the first thing, standing still */
const first = async (p) => { await p.click('.pick button:nth-of-type(1)'); await settled(p, 0); await p.waitForTimeout(120) }
const pull = async (p, from, to) => { await p.mouse.move(from, 400); await p.mouse.down(); await p.mouse.move(to, 400, { steps: 8 }) }
const same = (a, b) => Math.abs(a - b) < 2

await run({
  async hand() {
    const p = await open()
    await first(p)
    await pull(p, 1000, 940)
    await p.waitForTimeout(150)
    await p.mouse.up()
    ok('a small pull springs back', await settled(p, 0))
    await pull(p, 1000, 700)
    await p.mouse.up()
    ok('a pull to the left goes on', (await settled(p, 1)) && (await state(p)).room === 'stamplx')
    await pull(p, 900, 1200)
    await p.mouse.up()
    ok('a pull to the right goes back', await settled(p, 0))
    await p.mouse.click(1000, 400)
    ok('a click turns it', await settled(p, 1))
    await p.click('.pick button:nth-of-type(5)')
    ok('the names below turn it, and the room takes its colour', (await settled(p, 4)) && (await state(p)).room === 'solos')
    // a flick is about speed, and a busy computer can be late with the last move: three tries
    let flicked = false
    for (let i = 0; i < 3 && !flicked; i++) { await pull(p, 1000, 900); await p.mouse.up(); flicked = await until(p, () => film.hero.i !== 4, null, 1600) }
    ok('a short flick turns it', flicked)
  },
  async places() {
    const p = await open()
    await p.click('.go a[href="#atlas"]')
    ok('long version lands on Atlas', await until(p, () => location.hash === '#atlas'))
    await p.waitForTimeout(500)
    const { y } = await state(p)
    await p.click('.case [data-open]')
    ok('details open with an address', await until(p, () => film.dk > 0.95 && location.hash === '#atlas-details'))
    await p.hover('dialog[open] [data-s="graph"]')
    ok('the diagram changes the screen', await until(p, () => film.laptop === 'atlas-graph'))
    await p.keyboard.press('Escape')
    await until(p, () => film.dk === 0)
    ok('Escape closes, same place', same((await state(p)).y, y) && !(await state(p)).open)
    await p.waitForTimeout(400)
    await p.click('.case [data-open]')
    await until(p, () => film.dk > 0.95)
    await p.goBack()
    await until(p, () => film.dk === 0)
    ok('Back closes, same place', same((await state(p)).y, y))
    await p.goForward()
    await p.waitForTimeout(100)
    await p.goBack()
    await p.waitForTimeout(100)
    await p.goForward()
    ok('Forward, Back, Forward in a hurry still opens it', (await until(p, () => film.dk > 0.95)) && (await p.locator('dialog.in[open]').count()) === 1)
    await p.keyboard.press('Escape')
    await until(p, () => film.dk === 0)
    await p.click('.me')
    ok('the name goes to the top', await until(p, () => scrollY === 0))
    await p.click('.go a[href="#about"]')
    await until(p, () => location.hash === '#about')
    await p.click('.top a[href="#work"]')
    ok('Work goes to the projects', await until(p, () => location.hash === '#work' && Math.abs(document.querySelector('#work').getBoundingClientRect().top - 90) < 3))
    await p.click('.top a[href="#research"]')
    ok('Research goes to the degrees and the studies', (await until(p, () => location.hash === '#research' && Math.abs(document.querySelector('#research').getBoundingClientRect().top - 90) < 3)) && (await p.locator('.degrees article').count()) === 2 && (await p.locator('.papers li').count()) === 6)
    await p.click('.top a[href="#work"]')
    await until(p, () => location.hash === '#work' && Math.abs(document.querySelector('#work').getBoundingClientRect().top - 90) < 3)
    const link = '.list [href="#atlas-details"]', y2 = (await state(p)).y
    await p.click(link)
    await until(p, () => film.dk > 0.95)
    await p.click('dialog[open] .shut')
    await until(p, () => film.dk === 0)
    await p.waitForTimeout(400)
    ok('details from the list, same place after', same((await state(p)).y, y2) && (await p.evaluate((q) => document.activeElement.matches(q), link)))
    const frame = () => p.evaluate(() => document.querySelector('.list li:nth-child(2)').style.getPropertyValue('--f')), r = await p.locator('.list li:nth-child(2) .pane').boundingBox(), f0 = await frame()
    await p.mouse.move(r.x + 20, r.y + r.height / 2)
    await p.waitForTimeout(500)
    ok('the pictures turn with the pointer', f0 !== (await frame()))
  },
  async links() {
    const p = await open({}, '#atlas-details')
    ok('a direct link opens the details', await until(p, () => film.dk > 0.9))
    await p.click('dialog[open] .shut')
    ok('closing it leaves Atlas', (await until(p, () => film.dk === 0 && location.hash === '#atlas')) && (await state(p)).y > 1000)
    await p.waitForTimeout(400)
    ok('and the keyboard goes to its button', await p.evaluate(() => document.activeElement.matches('.case [data-open]')))
  },
  async keys() {
    const p = await open(), seen = []
    for (let i = 0; i < 9; i++) { await p.keyboard.press('Tab'); seen.push(await p.evaluate(() => (document.activeElement.innerText || document.activeElement.getAttribute('aria-label') || '').replace(/\n/g, ' ').slice(0, 14))) }
    if (process.env.ENGINE !== 'webkit') ok('keyboard order', /^(Skip|跳到)/.test(seen[0]), seen.join(' | ')) // Safari leaves links out unless its user asks for them
    await p.evaluate(() => document.querySelector('.pick button:nth-of-type(3)').focus())
    await p.keyboard.press('Enter')
    ok('Enter turns to 60AI', (await settled(p, 2)) && (await state(p)).name === '60AI')
  },
  async calm() {
    const p = await open({ reducedMotion: 'reduce' }), { hero } = await state(p)
    await p.waitForTimeout(5600)
    ok('nothing turns by itself with reduced motion', (await state(p)).hero.i === hero.i)
    await p.click('.pick button:nth-of-type(4)')
    ok('but the names still work', await settled(p, 3))
  },
  async pause() {
    const p = await open()
    await first(p)
    await p.click('.hold')
    await p.waitForTimeout(9600)
    ok('pause stops the turning', (await state(p)).hero.i === 0)
    await p.click('.hold')
    ok('and starts it again', await until(p, () => film.hero.i !== 0 || film.hero.j > 0, null, 12000)) // one chosen by hand stays for nine seconds
  },
  async rules() {
    const p = await open()
    await axe(p, 'first screen')
    await p.click('.pick button:nth-of-type(5)')
    await settled(p, 4)
    await p.waitForTimeout(600)
    await axe(p, 'first screen, light room')
    await p.evaluate(() => scrollTo(0, document.querySelector('.brief').offsetTop + 300))
    await p.waitForTimeout(700)
    await axe(p, 'short version')
  },
})
