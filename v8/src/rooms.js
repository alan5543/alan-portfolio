// The ground: one full colour for each thing. When a thing passes its thin edge, the next colour opens from that line.
// The colours themselves are in style.css, one block for each data-k.
import { $, $$, calm, root } from './base.js'
import { THINGS } from './things.js'
import { bounce, tone } from './scene.js'

const theme = $('meta[name="theme-color"]')
let [front, behind] = $$('.wash')
const ROOM = Object.fromEntries(THINGS.map((t) => {
  const css = getComputedStyle($(`.case[data-k="${t.id}"]`)), read = (name) => css.getPropertyValue(name).trim()
  return [t.id, { ground: read('--g'), shade: read('--shade').split(' ').map(Number), bounce: +read('--bounce') }]
}))
let now = '', onPaper = false
/** the short version is white, up to the edge of the window */
export function paper(on) {
  onPaper = on
  root.classList.toggle('paper', on)
  theme.content = on ? '#ffffff' : ROOM[now].ground
}

/** id: whose room. at: where the thing stands, in percent of the window. way: H when it passes flat, V when it stands on its edge */
export function enter(id, at, way, swift = false) {
  if (id === now) { front.style.setProperty('--at', at); return }
  const first = !now, room = ROOM[id]
  now = id
  root.dataset.k = id
  if (!onPaper) theme.content = room.ground
  tone.value.set(...room.shade)
  bounce.color.set(room.ground)
  bounce.intensity = room.bounce
  ;[front, behind] = [behind, front]
  front.dataset.k = id
  front.style.setProperty('--at', at)
  front.style.zIndex = -1
  behind.style.zIndex = -2
  front.getAnimations().forEach((a) => a.cancel())
  if (first || calm || swift) return
  front.style.transformOrigin = at
  front.animate([{ transform: way === 'H' ? 'scaleY(0)' : 'scaleX(0)' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.3, .6, .1, 1)' })
}
