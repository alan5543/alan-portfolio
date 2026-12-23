// The panels with the details. Each has an address of its own; Back closes it, and nothing behind it has moved.
import { $, $$, Q, V, calm, clamp, mix, root, view } from './base.js'
import { by } from './things.js'
import { fit, own, put, spot } from './move.js'
import { boardShows, deep, laptopShows, orderTo, phoneShows, talk } from './play.js'
import { fetchAll } from './screens.js'
import { jump, story } from './story.js'
import { enter } from './rooms.js'

const panels = $$('dialog'), at = V()
/** k: how far the thing has moved beside the panel. from: where it stood before, if it was in sight */
export const side = { t: by.atlas, open: null, k: 0, v: 0, from: null }
let opener = null, closing = 0

export const panelOf = (hash) => (/^#\w+-details$/.test(hash) ? $(hash) : null)
export function measureSide() {
  const { W, H, VW, VH } = view, css = getComputedStyle(panels[0]), unit = VH / H
  if (view.tall) {
    const free = parseFloat(css.top)
    at.set(0, VH / 2 - free * 0.53 * unit, 0)
    for (const t of Object.values(by)) t.ds = fit(t, VW * 0.6, free * (t.lid ? 0.7 : 0.66) * unit)
  } else {
    const free = W - parseFloat(css.width)
    at.set((W - free / 2 - W / 2) * unit, VH * 0.01, 0)
    for (const t of Object.values(by)) t.ds = fit(t, free * unit * 0.72, VH * 0.54)
  }
}

/** seen: whether the thing stands somewhere on the screen now, so that it can move over from there */
export function openIt(id, { by: link, quietly, seen } = {}) {
  if (side.open) return
  if (closing) { clearTimeout(closing); closing = 0; $('dialog[open]')?.close() }
  const panel = $('#' + id), key = id.replace('-details', ''), t = by[key]
  opener = link || $(`.case [data-open][href="#${id}"]`)
  side.open = panel
  side.t = t
  side.from = seen && t.g.visible && !side.k ? { at: t.g.position.clone(), q: t.g.quaternion.clone(), s: t.g.scale.x } : null
  side.k = Math.max(side.k, 0.01)
  story.open = true
  jump.from = -1
  enter(key, spot(at), 'H', true)
  root.classList.add('still')
  if (deep[key]) fetchAll(deep[key].splice(0))
  if (!quietly) history.pushState({ details: 1 }, '', '#' + id)
  panel.showModal()
  void panel.offsetWidth
  panel.classList.add('in')
  $('.page', panel).scrollTop = 0
  $('h2', panel).focus({ preventScroll: true })
  tell($('.how button', panel), true)
}
export function shutIt() {
  const panel = side.open
  if (!panel) return
  side.open = null
  story.open = false
  talk.mode = ''
  boardShows('')
  panel.classList.remove('in')
  closing = setTimeout(() => { closing = 0; panel.close(); giveBack() }, calm ? 0 : 380)
}
/** the keyboard goes back to where it came from, once the page behind is there again */
function giveBack() {
  if (closing || side.open || root.classList.contains('still')) return
  opener?.focus({ preventScroll: true })
  opener = null
}
export function leave() {
  if (!side.open) return
  if (history.state?.details) history.back()
  else { history.replaceState(null, '', '#' + side.t.id); shutIt() }
}
for (const d of panels) {
  $('.shut', d).onclick = leave
  d.addEventListener('cancel', (e) => { e.preventDefault(); leave() })
  d.addEventListener('click', (e) => { const r = d.getBoundingClientRect(); if (e.target === d && (e.clientY < r.top || e.clientX > r.right)) leave() })
}

/** returns true while the panel or the way back needs the canvas */
export function sideStep(dt) {
  const goal = side.open ? 1 : 0
  side.v += (goal ? (1 - side.k) * 60 - 15.5 * side.v : -side.k * 120 - 21.5 * side.v) * dt
  side.k = calm ? goal : side.k + side.v * dt
  if (goal || side.k >= 0.01) return true
  side.k = side.v = 0
  if (root.classList.contains('still')) { root.classList.remove('still'); side.from = null; requestAnimationFrame(giveBack) }
  return false
}
export function sidePaint() {
  const { t, from } = side, k = clamp(side.k, 0, 1.06), q = t.lid ? Q(view.tall ? -0.2 : -0.34, 0.14, 0) : t.pose
  if (from) put(t, from.at.clone().lerp(at, k), own(0.8).multiply(from.q.clone().slerp(q, k)), mix(from.s, t.ds, k))
  else put(t, at.clone().add(V(0, (1 - k) * -view.VH * 0.1)), own(0.8).multiply(Q(-1.1, 0.2, 0).slerp(q, k)), t.ds * mix(0.8, 1, k))
}

/* how it works: each box says what it does, and the thing beside it shows it */
const SHOW = { atlas: laptopShows, stamplx: phoneShows, study: boardShows, lala: (k) => orderTo(+k), sixty: (k) => { talk.mode = k } }
const upright = (how) => getComputedStyle(how).flexDirection === 'column'
function tell(b, first) {
  const d = b.closest('dialog'), how = b.closest('.how'), words = $('.tell', how), key = b.dataset.s, was = b.getBoundingClientRect().top
  const more = () => { if (!first && upright(how)) words.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }) }
  if (!first && b.getAttribute('aria-pressed') === 'true') return more()
  $$('button', how).forEach((n) => n.setAttribute('aria-pressed', n === b))
  words.textContent = b.dataset.t
  words.style.setProperty('--o', +b.closest('.how > *').style.order + 1)
  if (key) SHOW[d.dataset.k](key)
  // on a phone the words open right under the box, which stays where the finger is
  if (!first && upright(how)) $('.page', d).scrollTop += b.getBoundingClientRect().top - was
  more()
}
for (const how of $$('.how')) [...how.children].forEach((e, i) => { if (!e.matches('.tell')) e.style.order = i * 2 })
for (const b of $$('.how button')) {
  b.onclick = () => tell(b)
  b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !upright(b.closest('.how'))) tell(b) })
}
