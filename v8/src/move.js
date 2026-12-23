// How things stand, how they answer to the hand, and how one turns into the next.
import { PI, Q, V, X, Y, Z, calm, clamp, mix, quiet, soft, view } from './base.js'

/** the pointer. x, y: where it is (-1 to 1); mx, my: where the things think it is; twist: how far a pull has turned them */
export const hand = { x: 0, y: 0, mx: 0, my: 0, moved: false, twist: 0, v: 0, drag: null }
export function handStep(dt) {
  const k = 1 - Math.exp(-dt * 6)
  hand.mx += (hand.x - hand.mx) * k
  hand.my += (hand.y - hand.my) * k
  if (hand.drag && !hand.drag.hero) return
  hand.v += (-hand.twist * 30 - hand.v * 7.5) * dt
  hand.twist += hand.v * dt
}
/** everything looks a little towards the pointer; where there is none it sways */
export function own(a = 1) {
  const sway = quiet() || hand.moved ? 0 : Math.sin(view.now * 0.55) * 0.16
  return Y((sway + hand.mx * 0.46) * a + hand.twist).multiply(X(hand.my * 0.2 * a))
}

/** the size at which a thing, as it stands, fits a box */
export function fit(t, w, h) {
  const c = Math.abs(Math.cos(t.roll)), s = Math.abs(Math.sin(t.roll)), [a, b] = t.room || t.dim
  return Math.min(w / (a * c + b * s), h / (a * s + b * c))
}
/** thick: stretches its depth. act: how far it is open. dark: how strong its shadow is */
export function put(t, at, q, s, { thick = 1, act = 1, dark = 1 } = {}) {
  t.g.visible = true
  t.g.position.copy(at)
  t.g.quaternion.copy(q)
  t.g.scale.set(s, t.lid ? s * thick : s, t.lid ? s : s * thick)
  t.act = act
  t.dark = dark
}

/* edge-on: H lies flat, V stands up. A quarter turn makes the long side match */
const edge = (t, way, quarter, end) => (t.lid ? Q() : (way === 'H' ? X(end * PI / 2) : Y(end * PI / 2)).multiply(Z(quarter ? PI / 2 : 0)))
const length = (t, way, quarter) => t.dim[(way === 'H') === !!quarter ? 1 : 0]
/** a, b: { t, at, s, q }. h: how far (0 to 1). Half-way both are the same thin line, and there one takes the place of the other */
export function swap(a, b, h, way, dir) {
  const turned = ({ t }) => (way === 'H' ? !t.wide : !!t.wide), first = h < 0.5, me = first ? a : b, u = first ? h * 2 : 2 - h * 2, k = soft(u)
  const long = (length(a.t, way, turned(a)) * a.s + length(b.t, way, turned(b)) * b.s) / 2 * 0.86
  const deep = b.t.id === 'ball' ? a.t.dim[2] * a.s : a.t.id === 'ball' ? b.t.dim[2] * b.s : (a.t.dim[2] * a.s + b.t.dim[2] * b.s) / 2 * 0.86
  const s = long / length(me.t, way, turned(me)), q = own(1 - k).multiply(me.q).slerp(edge(me.t, way, turned(me), (first ? 1 : -1) * dir), u)
  put(me.t, me.at.clone().lerp(a.at.clone().lerp(b.at, 0.5), k), q, mix(me.s, s, k), { thick: mix(1, deep / (me.t.dim[2] * s), u ** 3), act: 1 - u, dark: 1 - soft(clamp(u * 1.2)) })
}
/** a point of the scene in percent of the window, for the colour that opens there */
export const spot = (at) => `${Math.round(50 + at.x / view.VW * 100)}% ${Math.round(50 - at.y / view.VH * 100)}%`
export const still = (at, q, s) => ({ at, q, s })
export { V }
