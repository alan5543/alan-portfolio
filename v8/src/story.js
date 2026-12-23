// The long version: eight chapters under one stage. Scrolling turns each thing into the next.
import { $, $$, Q, V, calm, clamp, ease, mix, out, root, seg, soft, toward, view } from './base.js'
import { CH, END, LAST, SHOT } from './things.js'
import { fit, own, put, spot, swap } from './move.js'
import { STEPS, TAP, arrive, depart, playStep, squash, touched } from './play.js'
import { enter } from './rooms.js'

export const reel = $('.reel'), stage = $('.stage')
const cases = CH.map((c) => $(`.case[data-k="${c.id}"]`)), rail = $$('.rail a'), year = $('.year'), canvas = $('canvas')
/** p: where in the story, in screens. i: which chapter is in front (-1: not there yet). step: which step of the first one (-1: before them) */
export const story = { p: 0, i: -1, step: -2, open: false }
/** a jump turns straight into a chapter that is not the next one */
export const jump = { from: -1, to: 0, k: 0, p: 0 }

/* on a tall window the thing gets whatever room the words leave, and follows when they grow */
function room(i) {
  const c = CH[i], top = rail[0].parentElement.offsetTop + rail[0].parentElement.offsetHeight, bottom = cases[i].offsetTop - 14, unit = view.VH / view.H
  c.goal = { y: view.VH / 2 - (top + Math.max(96, bottom - top) / 2) * unit, h: Math.max(96, bottom - top) * unit * 0.9 }
  c.now ??= { ...c.goal }
}
const watch = new ResizeObserver((all) => { if (view.tall) for (const e of all) room(cases.indexOf(e.target)) })
cases.forEach((el) => watch.observe(el))

export function measureStory() {
  const { VW, VH } = view
  CH.forEach((c, i) => {
    c.now = null
    if (view.tall) return room(i)
    c.at = V(VW * (view.low ? 0.255 : 0.22), i && !c.t.wide ? VH * (view.low ? -0.012 : c.id === 'ball' ? 0.01 : 0.032) : 0)
    c.s = fit(c.t, VW * c.t.box[0] * (view.low ? 0.9 : 1), VH * c.t.box[1] * (view.low ? 0.98 : c.t.wide || c.id === 'ball' ? 1 : 0.95))
  })
  reel.style.height = (END + 1) * stage.offsetHeight + 'px'
}
/* the 60AI lies flatter where there is little room above the words, so that it can be larger */
const flat = { pose: Q(-0.3, -0.24, 0.1), roll: 0.1 }, look = (i) => (view.tall && CH[i].id === 'sixty' ? { ...CH[i].t, ...flat } : CH[i].t)
function base(i) {
  const c = CH[i]
  if (!view.tall) return { at: c.at.clone(), s: c.s }
  const s = fit(look(i), view.VW * ({ solos: 0.66, ball: 0.56, lala: 0.88, study: 0.86 }[c.id] || 0.8), c.now.h)
  return { at: V(0, c.now.y), s: c.id === 'solos' ? Math.min(s, c.now.h / 9.6) : s } // the glasses need room for their arms when they tip
}

/** the laptop moves a little with every step */
function laptop(p) {
  let i = 0
  while (i < SHOT.length - 2 && p > SHOT[i + 1][0]) i++
  const a = SHOT[i], b = SHOT[i + 1], k = ease(seg(p, a[0], b[0])), [, x, y, s, yaw, pitch] = a.map((v, n) => mix(v, b[n], k)), o = base(0)
  if (view.tall) return { at: o.at, s: o.s * mix(1, s, 0.4), q: Q(yaw * 0.8, pitch, 0) }
  return { at: V((x + (view.low ? 0.03 : 0)) * view.VW, (y - (view.low ? 0.02 : 0)) * view.VH), s: fit(CH[0].t, view.VW * 0.47, view.VH * (view.low ? 0.74 : 0.66)) * s, q: Q(yaw, pitch, 0) }
}
/** and where it is before the first of them */
export const atRest = () => laptop(SHOT[1][0])
/** where chapter i stands, how big, and turned how */
function place(i, p) {
  const { id, t } = CH[i]
  return i ? { t, ...touched(id, { ...base(i), q: look(i).pose.clone() }, t) } : { t, ...laptop(p) }
}

const showCase = (el, a, y) => {
  el.style.opacity = a
  el.style.visibility = a > 0.01 ? 'visible' : 'hidden'
  el.style.transform = view.tall ? `translateY(${y}px)` : `translateY(calc(-50% + ${y}px))`
}
/** how far the words of chapter j have come in, and gone out again */
function seen(j, p, front) {
  const c = CH[j], before = j ? CH[j - 1].gap : 0
  if (jump.from >= 0) return [j === jump.to ? seg(jump.k, 0.6, 1) : +(j === jump.from), j === jump.from ? seg(jump.k, 0, 0.3) : 0]
  if (calm) return [+(j === front && p > -0.5), 0]
  return [j ? seg(p, c.a - before * 0.24, c.a) : seg(p, -0.42, -0.08), j < LAST ? seg(p, c.b - 0.12, c.b + 0.08) : 0]
}

/* two chapters have steps: the words of one open at a time, and the thing shows what it is about */
const flights = CH.flatMap((c, j) => (c.steps ? [{ j, at: c.steps.map((s) => c.a + s), li: $$('.steps li', cases[j]), on: -2, told: -2, ...STEPS[c.id] }] : []))
function stepsPaint(f, p) {
  const on = f.at.findLastIndex((s, i) => i < f.li.length && p >= s), open = Math.max(0, on)
  f.li.forEach((s, i) => s.style.setProperty('--k', i === on ? seg(p, f.at[i], f.at[i + 1]) : +(i < on)))
  cases[f.j].classList.toggle('going', p > f.at[0] - 0.1)
  cases[f.j].classList.toggle('asking', on === f.asks)
  if (story.open) f.told = -2
  else if (on !== f.told) { f.told = on; f.show(f.keys[on + 1]) }
  if (CH[f.j].id === 'atlas') story.step = on
  if (on === f.on) return
  f.on = on
  f.li.forEach((s, i) => { s.classList.toggle('on', i === open); s.firstElementChild.setAttribute('aria-expanded', i === open) })
}

export function storyPaint(p, dt) {
  let i = CH.findIndex((c) => p < c.b)
  if (i < 0) i = LAST
  let way = i && p < CH[i].a ? (p - CH[i - 1].b) / CH[i - 1].gap : 1, front = way < 0.5 ? i - 1 : i
  if (calm && way < 1) { i = front; way = 1 }
  if (view.tall) for (const c of CH) { c.now.y = toward(c.now.y, c.goal.y, 12, dt); c.now.h = toward(c.now.h, c.goal.h, 12, dt) }
  playStep(dt, way >= 1 && jump.from < 0 && p > -0.1 ? CH[i].id : '')

  let turn = 'H'
  year.style.opacity = 0
  if (jump.from >= 0) {
    const { from: a, to: b } = jump
    jump.k = Math.min(1, jump.k + dt / 0.95)
    front = jump.k > 0.5 ? b : a
    turn = CH[a].t.lid || CH[b].t.lid ? 'H' : 'V'
    swap(place(a, jump.p), place(b, 0.14), ease(jump.k), turn, a > b ? 1 : -1)
  } else if (way < 1) {
    const { b, gap, years, way: w } = CH[i - 1]
    turn = w
    swap(place(i - 1, p), place(i, p), ease(way), w, -1)
    // the years go by on the way
    if (years) {
      year.style.opacity = Math.min(seg(p - b, 0.06, 0.2), 1 - seg(p - b, gap - 0.36, gap - 0.24))
      year.textContent = Math.round(mix(...years, soft(seg(p - b, 0.16, gap - 0.4))))
    }
  } else {
    const o = place(i, p)
    put(o.t, o.at, own(i ? 1 : 0.55).multiply(o.q), o.s, { act: i ? 1 : ease(seg(p, -0.62, 0.02)) })
    if (CH[i].id === 'ball') squash(o.t)
  }
  cases.forEach((el, j) => { const [a, o] = seen(j, p, front); showCase(el, Math.min(out(a), 1 - o), (1 - out(a)) * 32 - o * 28) })
  if (jump.k >= 1) jump.from = -1
  enter(CH[front].id, spot(base(front).at), turn)

  if (front !== story.i) {
    depart[CH[story.i]?.id]?.()
    arrive[CH[front].id]?.()
    story.i = front
    rail.forEach((a, j) => (j === front ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')))
    canvas.classList.toggle('tap', !!TAP[CH[front].id])
  }
  rail.forEach((a, j) => a.style.setProperty('--k', j < front ? 1 : j > front ? 0 : seg(p, CH[j].a, CH[j].b)))
  for (const f of flights) stepsPaint(f, p)
}

/** the scroll position of a chapter; a press on a step goes there as well */
export const placeOf = (i) => reel.offsetTop + (i === LAST ? CH[i].b : CH[i].a + 0.14) * stage.offsetHeight
export const eachStep = (go) => { for (const { at, li } of flights) li.forEach((s, i) => { s.firstElementChild.onclick = () => go(reel.offsetTop + mix(at[i], at[i + 1], 0.35) * stage.offsetHeight) }) }
