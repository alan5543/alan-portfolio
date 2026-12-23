// One thing at a time. It turns with the pointer; on its thin edge it becomes the next one.
import { $, $$, V, Y, calm, clamp, ease, mix, root, view } from './base.js'
import { CH, END, HERO, LAST, THINGS, by } from './things.js'
import { DIST, bounce, cam, canvas, gl, onScreen, picture, scene, settle, tone, warm } from './scene.js'
import { fit, hand, handStep, put } from './move.js'
import { hero, heroPaint, heroStep, measureHero, nextOf, turnTo } from './hero.js'
import { atRest, eachStep, jump, measureStory, placeOf, reel, stage, story, storyPaint } from './story.js'
import { measureSide, openIt, panelOf, shutIt, side, sidePaint, sideStep } from './details.js'
import { TAP, laptopShows, later, nodBy, phoneShows, playStep, ready, screens, state } from './play.js'
import { fetchAll, screensStep } from './screens.js'
import { flock, gather } from './flock.js'
import { paper } from './rooms.js'
import { strips } from './list.js'

const brief = $('.brief'), top_ = $('.top'), hold = $('.hold')
const inStory = () => scrollY > reel.offsetTop - view.H * 0.4

/* ---- the window ---- */
let sized = ''
function measure() {
  const w = root.clientWidth, h = canvas.clientHeight || innerHeight, sh = stage.offsetHeight, now = [w, h, sh].join()
  if (now === sized) return
  const p = sized && story.i >= 0 && inStory() ? clamp(story.p, 0, END) : -1, layout = getComputedStyle(root).getPropertyValue('--layout').trim()
  sized = now
  Object.assign(view, { W: w, H: h, tall: layout === 'tall', low: layout === 'low' })
  view.VH = 2 * DIST * Math.tan(cam.fov * Math.PI / 360)
  view.VW = view.VH * w / h
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  gl.setSize(w, h, false)
  cam.aspect = w / h
  cam.updateProjectionMatrix()
  measureHero()
  measureStory()
  measureSide()
  // turning the phone or tablet keeps the chapter
  if (p >= 0) { scrollTo(0, reel.offsetTop + p * stage.offsetHeight); story.p = p }
}
hold.hidden = calm
hold.onclick = () => { view.paused = !view.paused; hold.setAttribute('aria-pressed', view.paused); hero.clock = 0 }

/* ---- every frame ---- */
let running = false, start = 0, last = 0, empty = false, drawn = 0
function tick(ms) {
  requestAnimationFrame(tick)
  if (!running || document.hidden) { last = ms; return }
  start ||= last = ms
  const dt = Math.min(0.05, (ms - last) / 1000), to = (scrollY - reel.offsetTop) / stage.offsetHeight
  last = ms
  view.now = (ms - start) / 1000
  handStep(dt)
  story.p = calm || Math.abs(to - story.p) > 2.5 ? to : story.p + (to - story.p) * (1 - Math.exp(-dt * 11))

  const beside = sideStep(dt), first = scrollY < brief.offsetTop - 2, last_ = scrollY + view.H > reel.offsetTop + 2, p = clamp(story.p, -1, END), over = !side.open && scrollY > brief.offsetTop - 60 && scrollY < reel.offsetTop - 50
  if (over !== top_.classList.contains('over')) { top_.classList.toggle('over', over); paper(over) }
  hold.classList.toggle('away', !beside && scrollY > view.H * 0.3 && !inStory())
  root.classList.toggle('in-story', !first && last_)
  for (const t of THINGS) { t.was = t.g.visible; t.g.visible = false; t.dark = 0 }
  heroStep(first && !beside ? dt : 0)
  if (beside) { playStep(dt, ''); sidePaint() } else if (first) { heroPaint(); laptopShows('home'); phoneShows('card'); playStep(dt, '') } else if (last_) storyPaint(p, dt)
  else {
    if (!empty) { gl.clear(); empty = true }
    return
  }
  empty = false
  screensStep(dt)
  settle()
  flock(dt, !beside && !first && story.i === 0 && jump.from < 0 && p > -0.12 && p < CH[0].b, story.step, atRest())
  gl.render(scene, cam)
  drawn++
}
/** what the checks in test/ look at */
Object.defineProperty(window, 'film', { get: () => ({ p: story.p, at: story.i, ...state(), side: side.t.id, dk: side.k, hero: { ...hero }, twist: hand.twist, drawn, info: gl.info.render }) })

/* ---- the hand: everything turns with it, and a pull turns to the next one ---- */
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') { if (!hand.drag) return } else {
    hand.moved = true
    if (CH[story.i]?.id === 'solos' && !side.open && inStory() && e.clientX > view.W * 0.46) nodBy((e.clientY / view.H - 0.3) / 0.45)
  }
  hand.x = e.clientX / view.W * 2 - 1
  hand.y = e.clientY / view.H * 2 - 1
}, { passive: true })

const reach = () => Math.min(view.W * 0.42, 460)
canvas.addEventListener('pointerdown', (e) => {
  if (e.button || !e.isPrimary) return // two fingers make it bigger
  hand.drag = { x: e.clientX, from: e.clientX, t: performance.now(), v: 0, hero: !calm && !side.open && scrollY < brief.offsetTop * 0.6 }
  if (hand.drag.hero && hero.j >= 0) { if (hero.k > 0.5) hero.i = hero.j; hero.j = -1; hero.k = hero.v = 0 }
  canvas.setPointerCapture(e.pointerId)
  canvas.classList.add('held')
})
canvas.addEventListener('pointermove', (e) => {
  const d = hand.drag
  if (!d || !e.isPrimary) return
  const t = performance.now(), step = e.clientX - d.x, all = e.clientX - d.from
  d.v = mix(d.v, step / Math.max(6, t - d.t) * 1000, 0.5)
  d.x = e.clientX
  d.t = t
  if (!d.hero) { hand.twist = clamp(hand.twist + step / view.W * (view.tall ? 2.6 : 4.4), -1.3, 1.3); return }
  if (Math.abs(all) < 4) return
  const dir = all < 0 ? -1 : 1, j = nextOf(-dir)
  if (hero.j !== j) { hero.j = j; hero.dir = dir }
  hero.k = clamp(Math.abs(all) / reach(), 0, 0.999)
})
function drop(e) {
  const d = hand.drag
  if (!d) return
  hand.drag = null
  canvas.classList.remove('held')
  const all = d.x - d.from, tap = Math.abs(all) < 5 && e.type === 'pointerup'
  if (performance.now() - d.t > 90) d.v = 0
  const flung = Math.sign(d.v) === Math.sign(all) && Math.abs(d.v) > (d.hero ? 380 : 700)
  if (!d.hero) {
    if (side.open || story.i < 0 || !inStory()) return
    if (tap) TAP[CH[story.i].id]?.(onScreen(CH[story.i].t, e.clientX, e.clientY))
    else if (e.type === 'pointerup' && (Math.abs(all) > view.W * (view.tall ? 0.38 : 0.26) || (flung && Math.abs(all) > 60))) { const n = CH[story.i + (all < 0 ? 1 : -1)]; if (n) jumpTo(n.id) }
    return
  }
  hero.wait = 9
  hero.clock = 0
  if (hero.j < 0) { if (tap) turnTo(nextOf(1), true); return }
  hero.goal = hero.k > 0.38 || flung ? 1 : 0
  hero.v = clamp(Math.abs(d.v) / reach() * (hero.goal ? 1 : -1), -4, 4)
}
canvas.addEventListener('pointerup', drop)
canvas.addEventListener('pointercancel', drop)

/* ---- links ride there, chapters turn straight into each other ---- */
let ride = 0
function go(y1, hash) {
  const y0 = scrollY, long = calm ? 1 : clamp(Math.abs(y1 - y0) / view.H * 0.32, 0.6, 1.5) * 1000, t0 = performance.now()
  cancelAnimationFrame(ride)
  const f = (t) => {
    const k = clamp((t - t0) / long)
    scrollTo(0, mix(y0, y1, ease(k)))
    if (k < 1) ride = requestAnimationFrame(f)
    else if (hash && !side.open) history.replaceState(history.state, '', hash)
  }
  ride = requestAnimationFrame(f)
}
for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, () => cancelAnimationFrame(ride), { passive: true })

const under = (q) => () => $(q).getBoundingClientRect().top + scrollY - 90
const PLACE = { hello: () => 0, about: () => brief.offsetTop, work: under('#work'), research: under('#research'), ...Object.fromEntries(CH.map((c, i) => [c.id, () => placeOf(i)])) }
/** true when it turned there, or was there already */
function jumpTo(id) {
  const to = CH.findIndex((c) => c.id === id), from = story.i
  if (to < 0 || from < 0 || from === to || !inStory() || jump.from >= 0) return false
  Object.assign(jump, { from: calm ? -1 : from, to, k: 0, p: clamp(story.p, 0, CH[from].b) })
  cancelAnimationFrame(ride)
  scrollTo(0, placeOf(to))
  story.p = (scrollY - reel.offsetTop) / stage.offsetHeight
  history.replaceState(history.state, '', '#' + id)
  return true
}
eachStep(go)
addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="#"]')
  if (!running || !a || e.metaKey || e.ctrlKey) return
  const id = a.hash.slice(1)
  if (panelOf(a.hash)) { e.preventDefault(); openIt(id, { by: a, seen: scrollY < brief.offsetTop * 0.5 || inStory() }); return }
  if (!PLACE[id]) return
  e.preventDefault()
  if (!jumpTo(id)) go(PLACE[id](), '#' + id)
  if (a.classList.contains('skip')) $('#h-about').focus({ preventScroll: true })
})
addEventListener('popstate', () => { if (!running) return; if (panelOf(location.hash)) openIt(location.hash.slice(1), { quietly: true }); else shutIt() })

/* another language opens at the same chapter */
const lang = $('.lang')
for (const a of $$('a', lang)) a.addEventListener('click', () => { a.hash = side.open ? side.open.id : inStory() && story.i >= 0 ? CH[story.i].id : scrollY > brief.offsetTop - view.H * 0.5 ? 'about' : '' })
addEventListener('pointerdown', (e) => { if (!lang.contains(e.target)) lang.open = false })
lang.addEventListener('keydown', (e) => { if (e.key === 'Escape') { lang.open = false; lang.firstElementChild.focus() } })

/* ---- the start: the first thing is shown as soon as it is there, the others follow ---- */
const asked = location.hash.slice(1), opening = by[asked.replace('-details', '')] || by.atlas, how = { screens, ready }
measure()
addEventListener('resize', measure)
try { await Promise.all([warm(opening, how), document.fonts.ready]) } catch (e) { window.plain(); throw e }
sized = ''
measure()
if (panelOf('#' + asked)) {
  scrollTo(0, PLACE[opening.id]())
  story.p = (scrollY - reel.offsetTop) / stage.offsetHeight
  requestAnimationFrame(() => openIt(asked, { quietly: true, seen: true }))
} else if (PLACE[asked]) scrollTo(0, PLACE[asked]())
running = true
root.classList.add('on')
requestAnimationFrame(tick)
// one small push, so that people see it can be turned
if (!calm && scrollY < 40) setTimeout(() => { if (!hand.moved && !hand.drag) hand.v = 2.6 }, 1500)
// the things in the order they are met, and in between the other pictures of those that have been met already
for (const id of ['atlas', 'stamplx', '+atlas', 'sixty', 'lala', 'solos', '+stamplx', 'study', 'bot', 'ball', '+lala', '+study']) {
  if (id === '+atlas') await gather().catch(() => {})
  if (id[0] === '+') await fetchAll(later[id.slice(1)])
  else if (by[id] !== opening) await warm(by[id], how).catch(() => {})
}
root.classList.add('all')
strips()

/** makes the turning pictures of the list; see test/strips.mjs. other: another picture for its screen */
window.strip = async (id, n = 15, size = 480, other = '') => {
  running = false
  if (other) by[id].screen.emissiveMap = await picture(other)
  tone.value.set(0.07, 0.12, 0.19, 1)
  bounce.intensity = 0
  const t = by[id], c = document.createElement('canvas'), x = c.getContext('2d')
  c.width = size * n
  c.height = size
  gl.setPixelRatio(1)
  gl.setSize(size, size, false)
  cam.aspect = 1
  cam.updateProjectionMatrix()
  const s = fit(t, view.VH * 0.8, view.VH * 0.74), yaw = 2 * Math.atan2(t.pose.y, t.pose.w)
  for (let i = 0; i < n; i++) {
    for (const o of THINGS) { o.g.visible = false; o.dark = 0 }
    put(t, V(0, view.VH * 0.03), Y(mix(-0.95, 0.95, i / (n - 1)) - yaw * 0.6).multiply(t.pose), s)
    settle()
    gl.render(scene, cam)
    x.drawImage(canvas, i * size, 0)
  }
  return c.toDataURL('image/webp', 0.86)
}
