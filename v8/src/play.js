// What a visitor can try in each chapter, and everything there that keeps moving afterwards.
import { $, $$, PI, WORDS, X, Y, calm, clamp, quiet, root, seg, soft, touch, toward, view } from './base.js'
import { by } from './things.js'
import { paint, pics } from './scene.js'
import { makeScreen } from './memory.js'
import { atlasPicture, screen, small, turn } from './screens.js'
import { OPEN, SIZE, drawCard, drawPack } from './shop.js'

const story = Object.fromEntries($$('.case').map((el) => [el.dataset.k, el]))
const font = () => getComputedStyle(document.body).fontFamily

/* ---- Beever Atlas: what the laptop shows ---- */
/* each step has its pictures, one after the other; the single ones belong to the boxes in the details */
const PAGES = {
  home: ['laptop'], read: ['atlas-sources', 'atlas-files', 'atlas-photo'], order: ['atlas-wiki', 'atlas-relation'], ask: ['laptop'], agent: ['atlas-agent', 'atlas-approve'], me: ['me'],
  picker: ['atlas-picker'], photo: ['atlas-photo'], memory: ['atlas-memory'], graph: ['atlas-graph'], wiki: ['atlas-wiki'], chart: ['atlas-chart'], consent: ['atlas-consent'],
}
/* how long the first ones stay, in seconds */
const STAY = { read: [2, 2.2], order: [2.4], agent: [2] }, DECIDED = ['atlas-approved', 'atlas-declined']
const laptop = screen(() => by.atlas.screen, 'laptop'), page = makeScreen(WORDS.screen, font(), () => pics.laptop, small ? 0.064 : 0.05), QA = WORDS.ask
pics.me = paint(page.canvas)
export const ask = { i: -1 }
/** k: which pages. i: which of them. byHand: somebody turns them, so they stop turning by themselves */
const show = { k: 'home', i: 0, t: 0, byHand: false, drawn: -1 }
export function laptopShows(k) { if (k !== show.k) Object.assign(show, { k, i: 0, t: 0, byHand: false }) }
const chips = $$('.chips button', story.atlas), answer = $('.answer', story.atlas), sources = $('.sources', story.atlas)
function put(i) {
  ask.i = i
  chips.forEach((b, j) => b.setAttribute('aria-pressed', j === i))
  answer.textContent = QA[i].a.replace(/ ?\[\d\]/g, '')
  sources.replaceChildren(...QA[i].s.map(([id], n) => {
    const a = document.createElement('a'), mark = document.createElement('i')
    a.href = id === 'atlas' ? '#atlas-details' : '#' + id
    mark.textContent = n + 1
    a.append(mark, ' ', id === 'ball' ? WORDS.screen.ball : by[id].name)
    return a
  }))
  Object.assign(show, { k: 'me', i: 0, t: 0, drawn: -1 })
}
chips.forEach((b, i) => { b.onclick = () => put(i) })
/* an agent asks, and the visitor has the last word. -1: it waits, 0: yes, 1: no */
const word = { i: -1 }, wordBtns = $$('.act .btn', story.atlas), wordSaid = $('.act .said', story.atlas)
function decide(i) {
  word.i = i
  wordBtns.forEach((b, j) => b.setAttribute('aria-pressed', j === i))
  wordSaid.textContent = WORDS.agent[i + 1]
  Object.assign(show, { k: 'agent', i: 1, byHand: true })
}
wordBtns.forEach((b, i) => { b.onclick = () => decide(word.i === i ? -1 : i) })
/** a press on the laptop itself. at: where on its screen, from the top left. The two buttons that are drawn there work */
function laptopPress(at) {
  const all = PAGES[show.k]
  if (show.k === 'agent' && show.i) {
    if (word.i >= 0) return decide(-1)
    return at && at.y > 0.82 && at.y < 0.97 && at.x > 0.2 && at.x < 0.8 ? decide(at.x < 0.5 ? 1 : 0) : undefined
  }
  if (show.k === 'ask' || show.k === 'me') return put((ask.i + 1) % QA.length)
  if (all.length > 1) Object.assign(show, { i: (show.i + 1) % all.length, byHand: true })
}
function laptopStep(dt) {
  show.t += dt
  if (show.k === 'me') {
    turn(laptop, 'me')
    // an answer stops once it is written: thirty pictures a second are enough
    const t = quiet() ? 9 : Math.min(show.t, 2.6), frame = Math.floor(t * 30)
    if (frame === show.drawn || !pics.laptop) return
    show.drawn = frame
    page.ask(QA[ask.i], t)
    pics.me.needsUpdate = true
    return
  }
  const all = PAGES[show.k], stay = STAY[show.k]?.[show.i]
  if (!show.byHand && all[show.i + 1] && (quiet() || (show.t > stay && laptop.is === all[show.i] && pics[all[show.i + 1]]))) { show.i++; show.t = 0 }
  if (show.k === 'agent' && word.i >= 0) turn(laptop, DECIDED[word.i], 'fade', 0.25)
  else turn(laptop, all[show.i], show.i ? 'next' : 'fade', show.i ? 0.5 : 0.4)
}

/* ---- Stamplx: scan and stamp, open a pack, meet the neighbours ---- */
const phone = screen(() => by.stamplx.screen, 'cards'), scale = small ? 0.7 : 1
const sheet = () => {
  const c = document.createElement('canvas'), x = c.getContext('2d', { alpha: false })
  c.width = SIZE[0] * scale
  c.height = SIZE[1] * scale
  x.scale(scale, scale)
  return { x, skin: paint(c), at: null }
}
const cards = sheet(), packs = sheet()
pics.cards = cards.skin
pics.packs = packs.skin
const shop = { k: 'card', t: 0, n: 5, pop: 1, push: 0, open: -1, done: false }
const [stampBtn, packBtn] = $$('.steps .btn', story.stamplx), stampSaid = $('.said', story.stamplx)
export function phoneShows(k) {
  if (k === shop.k) return
  Object.assign(shop, { k, t: 0 })
  if (k === 'pack') tearOpen(-0.8)
}
export function stamp() {
  shop.done = true
  shop.k = shop.k === 'card' ? 'card' : 'stamp'
  shop.n = shop.n >= 8 ? 1 : shop.n + 1
  shop.pop = calm || shop.n === 8 ? 1 : 0
  shop.push = 1
  const [so, left, full] = WORDS.count.map((w) => w.replace('{n}', shop.n).replace('{m}', 8 - shop.n))
  stampSaid.textContent = `${so} ${shop.n === 8 ? full : left}`
  stampBtn.textContent = WORDS.stamp[+(shop.n === 8)]
  drawCards()
}
stampBtn.onclick = stamp
const tearOpen = (from = 0) => { shop.open = calm ? OPEN : from }
packBtn.onclick = () => { shop.k = 'pack'; tearOpen() }
function drawCards() {
  if (!pics.card || shop.n > 7) return
  drawCard(cards.x, pics.card.image, pics['card-bits'].image, shop.n, shop.pop)
  cards.skin.needsUpdate = true
}
function drawPacks() {
  packs.at = Math.max(0, shop.open)
  drawPack(packs.x, pics.pack.image, pics['pack-bits'].image, packs.at)
  packs.skin.needsUpdate = true
}
function shopStep(dt) {
  shop.push = toward(shop.push, 0, 8, dt)
  if (shop.pop < 1) { shop.pop = Math.min(1, shop.pop + dt * 3.4); drawCards() }
  const now = shop.n === 8 ? 'card-full' : 'cards', scans = shop.k === 'stamp' && !shop.done && !quiet()
  // the first time it scans the code, and the stamp follows by itself
  shop.t = scans && phone.is === 'scan' ? shop.t + dt : 0
  if (shop.t > 1.1) stamp()
  if (shop.k === 'pack' && pics['pack-bits']) {
    if (phone.is === 'packs') shop.open = Math.min(OPEN, shop.open + dt)
    if (packs.at !== Math.max(0, shop.open)) drawPacks()
    turn(phone, 'packs')
  } else turn(phone, scans ? 'scan' : { scan: 'scan', map: 'map', till: 'till' }[shop.k] || now, 'fade', 0.32)
}

/* ---- Solos: the head goes down, and it says so ---- */
const tilt = $('#tilt'), nodSaid = $('.said', story.solos)
/* self: it tips by itself, once; from the moment somebody has a hand on it, no more */
export const nod = { goal: 0, k: 0, said: 0, self: true }
export const nodBy = (v, fromSlider) => { nod.self = false; nodTo(v, fromSlider) }
function nodTo(v, fromSlider) {
  nod.goal = clamp(v)
  if (!fromSlider) tilt.value = nod.goal * 100
  const i = nod.goal < 0.34 ? 0 : nod.goal < 0.66 ? 1 : 2
  if (i === nod.said) return
  nod.said = i
  nodSaid.textContent = WORDS.nod[i]
  tilt.setAttribute('aria-valuetext', WORDS.nod[i])
}
tilt.oninput = () => nodBy(tilt.value / 100, true)
/* on a phone its own sensor can do it, just as in the glasses */
const sensor = $('.sensor', story.solos)
if (touch && isSecureContext && 'DeviceOrientationEvent' in window) {
  let level = null
  const lean = (e) => {
    if (e.beta === null) return
    level ??= e.beta
    nodBy((level - e.beta) / 28)
  }
  sensor.hidden = false
  sensor.onclick = async () => {
    try {
      if (DeviceOrientationEvent.requestPermission && (await DeviceOrientationEvent.requestPermission()) !== 'granted') throw 0
      level = null
      addEventListener('deviceorientation', lean)
      sensor.setAttribute('aria-pressed', 'true')
    } catch { sensor.hidden = true }
  }
}

/* ---- Lalamove: one order, two phones. Whoever acts turns the page first, the other phone follows ---- */
const customer = screen(() => by.lala.screen, 'lala-book'), driver = screen(() => by.lala.screen2, 'lala-list')
const order = { i: 0, t: 9 }, orderBtn = $('.try .btn', story.lala), orderSaid = $('.said', story.lala)
export function orderTo(i) {
  if (i === order.i) return
  Object.assign(order, { i, t: 0 })
  orderBtn.textContent = WORDS.order[i]
  orderSaid.textContent = WORDS.ordered[i]
}
const orderNext = () => orderTo((order.i + 1) % 3)
orderBtn.onclick = orderNext
function orderStep(dt) {
  order.t += dt
  const late = order.t > 0.6
  if (order.i === 0) { turn(customer, 'lala-book', 'back'); turn(driver, 'lala-list', driver.is === 'lala-job' ? 'back' : 'fade') }
  if (order.i === 1) { turn(customer, 'lala-find', 'next'); if (late) turn(driver, 'lala-new', 'drop', 0.55) }
  if (order.i === 2) { turn(driver, 'lala-job', 'next'); if (late) turn(customer, 'lala-ride') }
}

/* ---- McGill: a question gets its answer, and the cap can be thrown ---- */
const board = screen(() => by.study.screen, 'uask-board'), asked = { k: '', t: 0 }
const cap = (by.study.toss = { up: 0, turn: 0, swing: 0 }), fly = { t: -1, v: 0, dip: 0 }
/** k: board, ask or answer; nothing: one after the other */
export const boardShows = (k) => { asked.k = k }
export const toss = () => { if (fly.t < 0) fly.t = 0; asked.t = 0 }
$('.try .btn', story.study).onclick = toss
function boardStep(dt, here) {
  asked.t = here ? asked.t + dt : 0
  const k = asked.k || (quiet() ? 'answer' : asked.t < 1.5 ? 'board' : asked.t < 3.8 ? 'ask' : 'answer')
  turn(board, 'uask-' + k, k === 'ask' && board.is === 'uask-board' ? 'next' : 'fade')

  // up, over once, and back onto its corner; the tassel swings after it
  if (fly.t >= 0) {
    const k = calm ? 1 : Math.min(1, fly.t + dt / 1.15)
    fly.t = k < 1 ? k : -1
    cap.up = 4 * k * (1 - k) * 5.6
    cap.turn = k < 1 ? -soft(k) * PI * 2 : 0
    if (k === 1 && !calm) { fly.dip = 1; fly.v += 9 }
  }
  fly.v += (-cap.swing * 60 - fly.v * 2.6 + (fly.t >= 0 ? -30 : 0)) * dt
  cap.swing = clamp(cap.swing + fly.v * dt, -1.2, 1.2)
  fly.dip = toward(fly.dip, 0, 9, dt)
}

/* ---- BotOrNot: the answer is on the back of the poster ---- */
const quiz = $('.quiz'), spin = { goal: 0, k: 0, v: 0 }
$$('.two button', quiz).forEach((b) => {
  b.onclick = () => {
    const [head, more] = b.dataset.a === 'ai' ? WORDS.right : WORDS.wrong, said = $('.said', quiz), strong = document.createElement('b')
    quiz.dataset.done = b.dataset.a
    strong.textContent = head
    said.replaceChildren(strong, ' ' + more)
    said.focus({ preventScroll: true }) // the two buttons are gone now
    spin.goal = PI
  }
})
function posterBack(t) {
  const c = document.createElement('canvas'), x = c.getContext('2d')
  c.width = 852
  c.height = 1212
  x.fillStyle = '#161d26'
  x.fillRect(0, 0, 852, 1212)
  x.fillStyle = '#fff'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.font = `640 200px ${font()}`
  WORDS.back.forEach((line, i, all) => x.fillText(line, 426, 606 + (i - (all.length - 1) / 2) * 220, 760))
  t.back.map = paint(c)
  t.back.map.wrapS = 1000 // it repeats, so that it can be read from behind
  t.back.map.repeat.x = -1
}

/* ---- 60AI: it listens, checks, thinks, and speaks before the thinking is done. What must not be asked goes no further than the check ---- */
const talkBox = $('.talk', story.sixty), bars = $$('.bars li', talkBox), voice = $('.said', talkBox), wave = document.createElement('canvas')
wave.width = 336
wave.height = 288
const wx = wave.getContext('2d'), waveSkin = paint(wave)
/* when each part begins and how long it takes, in seconds: listen, check, think, speak */
const SPAN = [[0, 1.5], [1.5, 0.45], [1.95, 2.4], [2.35, 3.6]], STOPPED = [[0, 1.5], [1.5, 0.9], [0, 0], [2.4, 3.2]]
/** i: which question. t: seconds since it was asked, -1 once it is answered. mode: what the details show */
export const talk = { i: -1, t: -1, mode: '', push: 0 }
const spoken = (s) => (!/\p{Script=Han}/u.test(s) ? 'en' : root.lang === 'zh-Hans' ? root.lang : 'zh-HK')
/** a line that is written letter by letter; what is still to come keeps its place, so that nothing moves. █ is what nobody should read */
const line = (kind, s, lang) => {
  const p = document.createElement('p')
  let at = 0, start = 0
  p.className = kind
  p.lang = lang
  const parts = s.split(/(█+)/).map((words) => {
    const from = start, bar = words[0] === '█', el = document.createElement(bar ? 'i' : 'span'), now = document.createTextNode('')
    start += words.length
    if (bar) el.style.width = words.length * 0.62 + 'em'
    else { el.textContent = words; p.append(now) }
    p.append(el)
    return (n) => { const k = clamp(n - from, 0, words.length); if (bar) el.style.setProperty('--k', k / words.length); else { now.data = words.slice(0, k); el.textContent = words.slice(k) } }
  })
  return { p, s, to: (k) => { const n = Math.ceil(clamp(k) * s.length); if (n !== at) { at = n; parts.forEach((f) => f(n)) } } }
}
const talks = WORDS.talk.map((o, i) => {
  const b = document.createElement('button'), box = document.createElement('div'), q = line('q', o.q, spoken(o.q)), a = line('a', o.a, spoken(o.a)), t = line('t', o.t || '', root.lang)
  b.type = 'button'
  b.textContent = o.c
  b.setAttribute('aria-pressed', 'false')
  b.onclick = () => press(i)
  $('.chips', talkBox).append(b)
  box.append(...(o.no ? [q.p, t.p, a.p] : [q.p, a.p, t.p]))
  $('.heard', talkBox).append(box)
  return { ...o, b, box, q, a, t, span: o.no ? STOPPED : SPAN }
})
/** draws when each part begins and how long it takes */
const plot = (span) => { const end = span[3][0] + span[3][1]; bars.forEach((li, j) => { li.style.setProperty('--a', span[j][0] / end * 100); li.style.setProperty('--b', span[j][1] / end * 100) }) }
plot(SPAN)
export function press(i) {
  const o = talks[i]
  Object.assign(talk, { i, t: 0, push: 1 })
  talks.forEach((n, j) => { n.b.setAttribute('aria-pressed', j === i); n.box.classList.toggle('on', j === i) })
  talkBox.classList.toggle('stopped', !!o.no)
  plot(o.span)
  voice.textContent = (o.no ? [o.q, o.t, o.a] : [o.q, o.a, o.t]).map((l) => l.s).join(' ').replace(/█+/g, '…')
}
function talkStep(dt) {
  talk.push = toward(talk.push, 0, 7, dt)
  if (talk.t < 0) return
  const o = talks[talk.i], [from, long] = o.span[3]
  talk.t = calm ? from + long : talk.t + dt
  bars.forEach((li, j) => li.style.setProperty('--k', o.span[j][1] ? seg(talk.t, o.span[j][0], o.span[j][0] + o.span[j][1]) : 0))
  o.q.to(seg(talk.t, 0.1, 1.3))
  o.a.to(seg(talk.t, from, from + long * 0.6))
  o.t.to(o.no ? seg(talk.t, 1.75, 2.3) : seg(talk.t, from + long * 0.62, from + long * 0.9))
  if (talk.t >= from + long) talk.t = -1
}
function mood() {
  if (talk.mode || talk.t < 0) return talk.mode
  const { span, no } = talks[talk.i]
  return talk.t >= span[3][0] ? 'speak' : talk.t < span[1][0] ? 'listen' : no ? 'stop' : talk.t < span[2][0] ? 'check' : 'think'
}
function drawWave(t, mode) {
  wx.fillStyle = '#0b0b10'
  wx.fillRect(0, 0, 336, 288)
  wx.fillStyle = wx.strokeStyle = { speak: '#b9a5ff', stop: '#ffb454' }[mode] || '#fff'
  if (mode === 'check' || mode === 'stop') {
    // a shield, with a tick or a cross
    wx.lineWidth = 13
    wx.lineCap = wx.lineJoin = 'round'
    wx.beginPath()
    wx.moveTo(168, 58)
    wx.bezierCurveTo(192, 76, 218, 82, 240, 82)
    wx.bezierCurveTo(244, 160, 222, 206, 168, 232)
    wx.bezierCurveTo(114, 206, 92, 160, 96, 82)
    wx.bezierCurveTo(118, 82, 144, 76, 168, 58)
    if (mode === 'stop') { wx.moveTo(142, 120); wx.lineTo(194, 172); wx.moveTo(194, 120); wx.lineTo(142, 172) } else { wx.moveTo(138, 148); wx.lineTo(160, 170); wx.lineTo(200, 124) }
    wx.stroke()
  } else if (mode === 'think') {
    for (let i = 0; i < 3; i++) {
      const a = Math.max(0, Math.sin(t * 6 - i * 0.9))
      wx.globalAlpha = 0.35 + 0.65 * a
      wx.beginPath()
      wx.arc(108 + i * 60, 144 - a * 16, 15, 0, 7)
      wx.fill()
    }
  } else {
    const fast = mode === 'speak' ? 2.4 : mode ? 1.7 : 1
    for (let i = 0; i < 11; i++) {
      const a = Math.abs(Math.sin(t * 2.1 * fast + i * 0.9) * Math.sin(t * 1.3 * fast + i * 1.7)) * Math.sin((i + 0.5) / 11 * PI), h = 14 + a * (mode ? 200 : 110)
      wx.beginPath()
      wx.roundRect(48 + i * 22.6, 144 - h / 2, 12, h, 6)
      wx.fill()
    }
  }
  wx.globalAlpha = 1
  waveSkin.needsUpdate = true
}
drawWave(1.2, '')

/* ---- the end: the visitor fills the blank, and the ball agrees ---- */
const ball = { y: 0, v: 0, r: 0, w: 0, flat: 0 }
export function bounceBall(v = 32) {
  if (calm) return
  ball.v = Math.max(ball.v, v)
  ball.w = (Math.random() < 0.5 ? -1 : 1) * (2 + v * 0.07)
}
const blank = $('#blank'), send = $('.blank .btn'), mail = send.href
blank.oninput = () => {
  const said = blank.value.trim()
  send.href = said ? `${mail}?subject=${encodeURIComponent(WORDS.mail.replace('{x}', said))}` : mail
  send.textContent = WORDS.send[+!!said]
  if (ball.y < 0.4) bounceBall(15)
}
$('.blank').onsubmit = (e) => { e.preventDefault(); send.click() }

/* ---- together ---- */
/** what the steps of a chapter show: before the first one, and in each */
export const STEPS = {
  atlas: { show: laptopShows, keys: ['home', 'read', 'order', 'ask', 'agent'], asks: 2 },
  stamplx: { show: phoneShows, keys: ['card', 'stamp', 'pack', 'map'] },
}
export const TAP = {
  atlas: laptopPress,
  stamplx: () => { if (shop.k === 'pack') tearOpen(); else if (shop.k === 'map' || shop.k === 'till') phoneShows(shop.k === 'map' ? 'till' : 'map'); else stamp() },
  solos: () => nodBy(nod.goal > 0.5 ? 0 : 1),
  lala: orderNext,
  study: toss,
  bot: () => { if (quiz.dataset.done) spin.goal = PI - spin.goal; else spin.v = 9 },
  sixty: () => press((talk.i + 1) % talks.length),
  ball: () => bounceBall(),
}
/** each chapter starts its own once, so that the scrolling pays off even for those who press nothing; never the quiz */
const once = new Set(), DEMO = {
  solos: () => { if (nod.self) { nodTo(1); setTimeout(() => { if (nod.self) nodTo(0) }, 1500) } },
  lala: () => { if (!order.i) orderTo(1) },
  study: toss,
  sixty: () => { if (talk.i < 0) press(0) },
}
let dwell = 0, was = ''
/** id: the chapter that stands still in front of the visitor, or nothing */
export function playStep(dt, id) {
  if (id !== was) { was = id; dwell = 0 }
  dwell += dt
  if (DEMO[id] && dwell > 0.8 && !once.has(id)) { once.add(id); if (!quiet()) DEMO[id]() }

  laptopStep(dt)
  shopStep(dt)
  orderStep(dt)
  boardStep(dt, id === 'study')
  nod.k = toward(nod.k, id === 'solos' ? nod.goal : 0, 9, dt)
  if (calm) spin.k = spin.goal
  spin.v += ((spin.goal - spin.k) * 30 - spin.v * 7.4) * dt
  spin.k += spin.v * dt
  talkStep(dt)
  if (by.sixty.was && (mood() || !quiet())) drawWave(view.now, mood())

  ball.v -= 120 * dt
  ball.y += ball.v * dt
  if (ball.y <= 0) {
    ball.y = 0
    if (ball.v < -5) { ball.flat = Math.min(0.12, -ball.v * 0.0026); ball.v *= -0.7 } else { ball.v = 0; ball.w *= Math.exp(-dt * 5) }
  }
  ball.r += ball.w * dt
  ball.flat = toward(ball.flat, 0, 14, dt)
}
/** how the visitor's hand changes where a thing stands: o = { at, q, s } */
export function touched(id, o, t) {
  if (id === 'solos') { o.q = X(nod.k * 0.78).multiply(o.q); o.at.y -= nod.k * view.VH * 0.035 }
  if (id === 'bot') o.q = Y(spin.k).multiply(o.q)
  if (id === 'sixty') o.s *= 1 - talk.push * 0.07
  if (id === 'stamplx') o.s *= 1 - shop.push * 0.04
  if (id === 'study') { o.at.y -= fly.dip * view.VH * 0.012; o.q = o.q.multiply(X(fly.dip * 0.05)) }
  if (id === 'ball') {
    t.floor = o.at.y - o.s * 5.2
    o.at.y += ball.y * (view.tall ? 0.5 : 1) * view.VH / 25
    o.q = X(ball.r).multiply(o.q)
  }
  return o
}
/** the ball gives a little when it lands */
export const squash = (t) => { t.g.scale.y *= 1 - ball.flat }
export const arrive = { ball: () => { ball.y = 0; bounceBall(34) } }
export const depart = { lala: () => orderTo(0), atlas: () => { if (word.i >= 0) decide(-1) } }
export const state = () => ({ n: shop.n, open: shop.open, phone: phone.is, order: order.i, customer: customer.is, driver: driver.is, board: board.is, cap: cap.up, nod: nod.k, ball: ball.y, talk: talk.t, said: talk.i, mood: mood(), spin: spin.k, shows: show.k, laptop: laptop.is, asked: ask.i, word: word.i })

/* what each thing needs before it can be shown, and what may follow */
export const screens = { atlas: [atlasPicture('laptop')], stamplx: [pics.cards, 'card', 'card-bits'], sixty: [waveSkin], bot: ['poster'], lala: ['lala-book', 'lala-list'], study: ['uask-board'], solos: [] }
export const later = {
  atlas: ['atlas-sources', 'atlas-files', 'atlas-photo', 'atlas-wiki', 'atlas-relation', 'atlas-agent', 'atlas-approve', ...DECIDED],
  stamplx: ['scan', 'pack', 'pack-bits', 'map', 'card-full', 'till'],
  lala: ['lala-find', 'lala-new', 'lala-job', 'lala-ride'],
  study: ['uask-ask', 'uask-answer'],
}
/** only for the details, so only once somebody opens them */
export const deep = { atlas: ['atlas-picker', 'atlas-memory', 'atlas-graph', 'atlas-chart', 'atlas-consent'] }
export const ready = { stamplx: drawCards, bot: posterBack }
