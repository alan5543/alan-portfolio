// The first screen: "I put AI into ＿＿." The last word and the thing turn together.
import { $, $$, V, calm, clamp, quiet, root, seg, soft, view } from './base.js'
import { HERO } from './things.js'
import { fit, hand, own, put, spot, swap } from './move.js'
import { enter } from './rooms.js'

const hello = $('.hello'), sheet = $('.words'), slot = $('.slot'), pick = $('.pick'), cap = document.createElement('p')
const STAY = 4.6, STAY_AFTER_HAND = 9
/** i: the thing in front, j: the one it turns into (-1: none), k: how far */
export const hero = { i: 0, j: -1, k: 0, v: 0, dir: -1, goal: 1, clock: 0, wait: STAY, at: V() }

slot.replaceChildren()
const words = HERO.map(({ word }) => slot.appendChild(Object.assign(document.createElement('i'), { textContent: word })))
const picks = HERO.map((h, i) => {
  const b = document.createElement('button'), name = document.createElement('b'), role = document.createElement('span')
  b.type = 'button'
  name.textContent = h.t.name
  role.textContent = h.role
  b.append(name, ' ', role)
  b.onclick = () => turnTo(i, true)
  return pick.appendChild(b)
})
cap.className = 'cap'
cap.setAttribute('aria-hidden', 'true')
pick.append(cap)

export function measureHero() {
  const { W, H, VW, VH } = view, unit = VH / H
  if (view.tall) {
    const top = sheet.getBoundingClientRect().bottom + scrollY - hello.offsetTop + 16, end = hello.offsetHeight - pick.offsetHeight - 26
    hero.at = V(0, VH / 2 - (top + end) / 2 * unit)
    for (const { t } of HERO) t.hs = fit(t, VW * (t.id === 'solos' ? 0.64 : t.wide ? 0.78 : 0.8), Math.max(120, end - top) * unit * (t.id === 'atlas' ? 0.8 : 0.92))
  } else {
    hero.at = V(VW * (view.low ? 0.255 : 0.228), VH * (view.low ? -0.012 : 0.035))
    for (const { t } of HERO) t.hs = fit(t, VW * t.box[0] * (view.low ? 0.92 : 1), VH * t.box[1] * (view.low ? 0.98 : 1))
  }
}

export const nextOf = (d) => (hero.i + d + HERO.length) % HERO.length
export function turnTo(j, byHand) {
  if (byHand) hero.wait = STAY_AFTER_HAND
  hero.clock = 0
  if (hero.j < 0 && j === hero.i) return
  if (hero.j >= 0 && hero.k > 0.5) settleOn(hero.j)
  if (j === hero.i) { hero.goal = 0; return }
  hero.dir = (j - hero.i + HERO.length) % HERO.length <= HERO.length / 2 ? -1 : 1
  if (hero.j !== j) hero.k = hero.v = 0
  hero.j = j
  hero.goal = 1
  if (calm) settleOn(j)
}
function settleOn(i) { hero.i = i; hero.j = -1; hero.k = hero.v = 0 }

export function heroStep(dt) {
  if (hand.drag?.hero) return
  if (hero.j >= 0) {
    const w = 6.1
    hero.v += ((hero.goal - hero.k) * w * w - 2 * w * hero.v) * dt
    hero.k = clamp(hero.k + hero.v * dt)
    if (Math.abs(hero.goal - hero.k) < 0.003) { settleOn(hero.goal ? hero.j : hero.i); hero.clock = 0 }
    return
  }
  if (hand.drag || quiet() || scrollY > view.H * 0.3 || pick.querySelector(':focus-visible')) return
  hero.clock += dt
  if (hero.clock > hero.wait && HERO[nextOf(1)].t.ok) { hero.wait = STAY; turnTo(nextOf(1)) }
}

let told = -1
export function heroPaint() {
  const gone = scrollY / view.H, at = hero.at.clone(), a = HERO[hero.i], b = HERO[hero.j], h = b ? hero.k : 0, from = { t: a.t, at, s: a.t.hs, q: a.t.pose }
  at.y += gone * view.VH * 0.55
  const flat = a.t.lid || b?.t.lid
  if (h > 0) swap(from, { t: b.t, at, s: b.t.hs, q: b.t.pose }, h, flat ? 'H' : 'V', hero.dir)
  else put(a.t, at, own().multiply(a.t.pose), a.t.hs)
  const on = h > 0.5 ? hero.j : hero.i
  enter(HERO[on].id, spot(hero.at), flat ? 'H' : 'V')

  // the last word turns over together with it
  const up = -hero.dir
  words.forEach((w, i) => {
    const y = i === hero.i ? (h > 0 ? -up * soft(clamp(h * 2)) * 118 : 0) : i === hero.j && h > 0 ? up * (1 - soft(clamp(h * 2 - 1))) * 118 : 118
    w.style.visibility = Math.abs(y) > 117 ? 'hidden' : 'visible'
    w.style.transform = `translateY(${y}%)`
  })
  // the words leave before they reach the menu
  if (!view.tall) sheet.style.opacity = 1 - seg(gone, 0.12, 0.36)
  else sheet.style.opacity = ''

  if (on !== told) {
    told = on
    picks.forEach((p, i) => p.setAttribute('aria-pressed', i === on))
    const name = document.createElement('b')
    name.textContent = HERO[on].t.name
    cap.replaceChildren(name, ' ' + HERO[on].role)
  }
  picks.forEach((p, i) => p.style.setProperty('--k', i !== on ? 0 : quiet() || (b && h <= 0.5) ? 1 : b ? 0 : clamp(hero.clock / hero.wait)))
}
