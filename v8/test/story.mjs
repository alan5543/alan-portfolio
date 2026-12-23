// the long version, used like a visitor
import { AT, CHAPTERS, PHONE, axe, chapter, ok, open, run, state, until } from './kit.mjs'

const said = (p, k) => p.locator(`.case[data-k="${k}"] .said`).first().innerText()
const THING = [1050, 420]
/** open one of the steps of a chapter */
const step = (p, k, n) => p.evaluate(([id, i]) => document.querySelector(`.case[data-k="${id}"] .steps li:nth-child(${i}) > button`).click(), [k, n])

await run({
  async tries() {
    const p = await open({}, '#solos')
    ok('a link opens a chapter', (await state(p)).seen === 'solos')
    await p.mouse.move(1000, 300)
    await p.waitForTimeout(600)
    const up = (await state(p)).nod
    await p.mouse.move(1000, 700, { steps: 5 })
    ok('Solos: moving down tips the glasses', up < 0.15 && (await until(p, () => film.nod > 0.9)) && /slouching|寒背|驼背/.test(await said(p, 'solos')))
    await p.focus('#tilt')
    await p.keyboard.press('Home')
    ok('Solos: the slider works from the keyboard', (await until(p, () => film.nod < 0.1)) && /straight|很直/.test(await said(p, 'solos')))

    const r = await p.locator('#tilt').boundingBox()
    await p.mouse.move(r.x + 14, r.y + r.height / 2)
    await p.mouse.down()
    await p.mouse.move(r.x + r.width * 0.9, r.y + r.height / 2, { steps: 5 })
    await p.mouse.up()
    ok('Solos: the slider can be dragged', +(await p.locator('#tilt').inputValue()) > 70)
    ok('the bar jumps to Lalamove', (await chapter(p, 'lala')) && (await state(p)).hash === '#lala')
    ok('Lalamove: an order comes by itself, on both phones', await until(p, () => film.order === 1 && film.customer === 'lala-find' && film.driver === 'lala-new'))
    await p.click('.case[data-k="lala"] .tint')
    ok('Lalamove: the driver takes it, and the customer sees the van', (await until(p, () => film.driver === 'lala-job' && film.customer === 'lala-ride')) && /van coming|貨車|货车/.test(await said(p, 'lala')))
    await p.mouse.click(...THING)
    ok('Lalamove: a click on the phones starts again', await until(p, () => film.order === 0 && film.customer === 'lala-book' && film.driver === 'lala-list'))

    await chapter(p, 'study')
    ok('McGill: the cap goes up by itself, and lands', (await until(p, () => film.cap > 3)) && (await until(p, () => film.cap === 0)))
    await p.click('.case[data-k="study"] .tint')
    ok('McGill: the button throws it again', await until(p, () => film.cap > 3))
    ok('McGill: a question gets its answer', (await until(p, () => film.board === 'uask-ask')) && (await until(p, () => film.board === 'uask-answer')))

    ok('and back to the start in one turn', await chapter(p, 'atlas'))
    await p.evaluate(() => scrollBy(0, innerHeight * 0.6))
    ok('scrolling goes on from there: the sources, the files, and inside a photo', (await until(p, () => film.laptop === 'atlas-sources')) && (await until(p, () => film.laptop === 'atlas-files')) && (await until(p, () => film.laptop === 'atlas-photo')))
  },
  async shop() {
    const p = await open({}, '#stamplx')
    ok('Stamplx: the card has five stamps', (await state(p)).n === 5 && (await state(p)).phone === 'cards')
    await step(p, 'stamplx', 1)
    ok('Stamplx: it scans the code, and the stamp comes by itself', (await until(p, () => film.phone === 'scan')) && (await until(p, () => film.n === 6 && film.phone === 'cards')))
    await p.click('.case[data-k="stamplx"] .steps li:nth-child(1) .tint')
    await p.mouse.click(...THING)
    ok('Stamplx: two more, and the gift', (await until(p, () => film.phone === 'card-full')) && (await state(p)).n === 8 && /two free drinks|飲品兩杯|两杯饮料/.test(await said(p, 'stamplx')))
    await p.click('.case[data-k="stamplx"] .steps li:nth-child(1) .tint')
    ok('Stamplx: and a new card', await until(p, () => film.n === 1 && film.phone === 'cards'))
    await step(p, 'stamplx', 2)
    ok('Stamplx: the pack opens by itself', await until(p, () => film.phone === 'packs' && film.open > 2.2))
    await p.click('.case[data-k="stamplx"] .steps li:nth-child(2) .tint')
    ok('Stamplx: and another', (await until(p, () => film.open < 1)) && (await until(p, () => film.open > 2.2)))
    await step(p, 'stamplx', 3)
    ok('Stamplx: the shops nearby are on the map', await until(p, () => film.phone === 'map'))
  },
  async asks() {
    const p = await open({}, '#atlas')
    await step(p, 'atlas', 2)
    ok('Atlas: step two shows the wiki, and who works with whom', (await until(p, () => film.laptop === 'atlas-wiki')) && (await until(p, () => film.laptop === 'atlas-relation')))
    await step(p, 'atlas', 3)
    ok('Atlas: step three shows an answer with its sources', await until(p, () => film.laptop === 'laptop' && film.shows === 'ask'))
    await p.waitForTimeout(600)
    ok('Atlas: nothing is asked about Alan yet', !(await p.locator('.sources a').count()) && (await state(p)).asked === -1)
    await p.click('.steps .chips button:nth-of-type(1)')
    ok('Atlas: the first answer names three', (await p.locator('.sources a').count()) === 3 && (await until(p, () => film.laptop === 'me')))
    await p.click('.steps .chips button:nth-of-type(3)')
    ok('Atlas: an honest answer about golf', (await state(p)).asked === 2 && /Nothing here|沒有提過|没有提过/.test(await p.locator('.answer').textContent()))
    await p.click('.steps .chips button:nth-of-type(1)')
    await p.click('.sources a:nth-child(1)')
    ok('Atlas: a source goes to where it came from', await until(p, () => document.documentElement.dataset.k === 'solos' && location.hash === '#solos'))
  },
  async agents() {
    const p = await open({}, '#atlas'), word = () => p.locator('.case[data-k="atlas"] .act .said').innerText()
    await step(p, 'atlas', 4)
    ok('Atlas: an agent connects, and asks', (await until(p, () => film.laptop === 'atlas-agent')) && (await until(p, () => film.laptop === 'atlas-approve')) && /wants to add|想讓|想让/.test(await word()))
    await p.click('.case[data-k="atlas"] .act .btn:nth-of-type(1)')
    ok('Atlas: yes', (await until(p, () => film.laptop === 'atlas-approved')) && /Sam is in|已經加入|已经加入/.test(await word()))
    await p.click('.case[data-k="atlas"] .act .btn:nth-of-type(2)')
    ok('Atlas: or no', (await until(p, () => film.laptop === 'atlas-declined')) && /was told|已告訴|已告诉/.test(await word()))
    await p.mouse.click(...THING)
    ok('Atlas: a click on the laptop asks again', await until(p, () => film.laptop === 'atlas-approve' && film.word === -1))
    for (const y of [548, 536, 560, 572]) if ((await state(p)).word < 0) { await p.mouse.click(1120, y); await p.waitForTimeout(150) }
    ok('Atlas: the button on the laptop works too', await until(p, () => film.word === 0 && film.laptop === 'atlas-approved'))
    await chapter(p, 'stamplx')
    ok('Atlas: later it asks the next visitor again', (await state(p)).word === -1)
  },
  async answers() {
    const p = await open({}, '#bot')
    await p.waitForTimeout(1500)
    ok('BotOrNot: it waits for a guess', !(await p.locator('.quiz').getAttribute('data-done')))
    await p.click('[data-a="person"]')
    ok('BotOrNot: the answer comes, and the poster turns round', /It was an AI|其實是 AI|其实是 AI/.test(await said(p, 'bot')) && (await until(p, () => film.spin > 3)))
    ok('BotOrNot: before and after stand side by side', await p.locator('.pair').isVisible())
    ok('BotOrNot: the keyboard stays in the box', await p.evaluate(() => document.activeElement.matches('.quiz .said')))

    await chapter(p, 'sixty')
    ok('60AI: the first question comes by itself', await until(p, () => film.said === 0 && film.talk > 1))
    ok('60AI: it listens, checks, thinks and speaks', (await until(p, () => film.mood === 'check')) && (await until(p, () => film.mood === 'speak')) && (await until(p, () => film.talk === -1, null, 9000)))
    const chip = (n) => p.click(`.talk .chips button:nth-of-type(${n})`), heard = (q) => p.locator(`.heard .on ${q}`)
    await chip(4)
    ok('60AI: an unsafe question stops at the check', (await until(p, () => film.mood === 'stop')) && (await p.locator('.talk').evaluate((e) => e.classList.contains('stopped'))))
    ok('60AI: and gets a kind no, without a thought', (await p.evaluate(async () => { for (;;) { await new Promise(requestAnimationFrame); if (film.mood === 'think') return false; if (film.mood === 'speak') return true } })) && (await until(p, () => film.talk === -1, null, 9000)) && /can’t help|冇辦法|没办法/.test(await heard('.a').innerText()))
    await chip(2)
    ok('60AI: another language, marked as such', (await heard('.q').getAttribute('lang')) === ((await p.evaluate(() => document.documentElement.lang)) === 'en' ? 'zh-HK' : 'en'))
    await p.mouse.click(...THING)
    ok('60AI: a click on it asks the next one', await until(p, () => film.said === 2))

    await chapter(p, 'ball')
    ok('the ball comes last and lies still', await until(p, () => film.ball === 0, null, 9000))
    await p.mouse.click(...THING)
    ok('a click bounces it', await until(p, () => film.ball > 2))
    await p.fill('#blank', 'my shop & café')
    const mail = await p.locator('.blank .btn').getAttribute('href')
    ok('the blank fills in the email', mail.startsWith('mailto:') && decodeURIComponent(mail.split('subject=')[1]).endsWith('my shop & café'), mail)
    ok('and nothing of it is in the address', !/shop/.test(await p.evaluate(() => location.href)))
    ok('it is the end of the page', await p.evaluate(() => Math.abs(document.documentElement.scrollHeight - innerHeight - scrollY) < 3))
  },
  async pulls() {
    const p = await open({}, '#lala')
    await until(p, () => film.order === 1)
    const pull = async (dx) => { await p.mouse.move(1000, 400); await p.mouse.down(); await p.mouse.move(1000 + dx, 400, { steps: 8 }); await p.waitForTimeout(120); await p.mouse.up() }
    await pull(-120)
    await p.waitForTimeout(900)
    ok('a small pull only turns the thing', (await state(p)).seen === 'lala' && (await state(p)).order === 1)
    await pull(-460)
    ok('a long pull goes to the next chapter', await until(p, () => location.hash === '#study' && document.documentElement.dataset.k === 'study'))
    await p.waitForTimeout(700)
    await pull(460)
    ok('and one to the right goes back', await until(p, () => location.hash === '#lala' && document.documentElement.dataset.k === 'lala'))
  },
  async details() {
    const p = await open()
    for (const k of CHAPTERS.slice(0, -1)) {
      await chapter(p, k)
      const { y } = await state(p)
      await p.click(`.case[data-k="${k}"] [data-open]`)
      await until(p, () => film.dk > 0.97)
      const o = await state(p)
      await p.hover('dialog[open] .how button:last-of-type')
      const told = (await p.locator('dialog[open] .tell').innerText()).length
      await p.keyboard.press('Escape')
      await until(p, () => film.dk === 0)
      await p.waitForTimeout(350)
      const e = await state(p)
      ok(k + ': details open and close in place', o.open === k + '-details' && o.side === k && o.room === k && told > 9 && !e.open && Math.abs(e.y - y) < 2)
    }
  },
  async rules() {
    const p = await open()
    for (const k of CHAPTERS) {
      await chapter(p, k)
      await axe(p, k)
      if (k === 'ball') continue
      await p.click(`.case[data-k="${k}"] [data-open]`)
      await p.waitForTimeout(900)
      await axe(p, k + ' details')
      await p.keyboard.press('Escape')
      await until(p, () => film.dk === 0)
      await p.waitForTimeout(400)
    }
  },
  async still() {
    const p = await open({ reducedMotion: 'reduce' }, '#solos')
    for (const k of CHAPTERS) { await chapter(p, k); ok('reduced motion: ' + k, (await state(p)).seen === k) }
    ok('reduced motion: nothing starts by itself', (await state(p)).n === 5 && (await state(p)).talk === -1 && (await state(p)).order === 0 && (await state(p)).cap === 0)
  },
  async phone() {
    const p = await open(PHONE, '#stamplx')
    await p.touchscreen.tap(195, 260)
    ok('phone: a tap gives a stamp', await until(p, () => film.n === 6))
    await step(p, 'stamplx', 2)
    await until(p, () => film.phone === 'packs' && film.open > 2.2)
    await p.touchscreen.tap(195, 200)
    ok('phone: and a tap opens another pack', await until(p, () => film.open < 1))
    await p.touchscreen.tap(135, 71)
    ok('phone: the bar jumps', await until(p, () => document.documentElement.dataset.k !== 'stamplx'))
    const before = await state(p)
    await p.setViewportSize({ width: 844, height: 390 })
    await p.waitForTimeout(700)
    ok('phone: turning it sideways keeps the chapter', (await state(p)).room === before.room && (await state(p)).seen === before.room, (await state(p)).seen)
    await p.setViewportSize({ width: 390, height: 844 })
    await p.waitForTimeout(700)
    ok('phone: and turning it back', (await state(p)).seen === before.room)
    await chapter(p, 'atlas')
    await p.locator('.case[data-k="atlas"] .steps li:nth-child(2) > button').tap()
    ok('phone: a tap on a short bar opens its step', await until(p, () => film.laptop === 'atlas-wiki' && document.querySelector('.case[data-k="atlas"] .steps li:nth-child(2)').classList.contains('on')))
    await p.goto(AT + '#sixty-details')
    await p.reload()
    ok('phone: a link to the details', await until(p, () => document.querySelector('dialog[open]')?.id === 'sixty-details' && film.dk > 0.9, null, 20000))
  },
})
