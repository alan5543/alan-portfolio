// What the screens show. A screen turns to its next picture by itself, as soon as that picture is there.
import { calm, root, soft } from './base.js'
import { fetchPicture, pics } from './scene.js'

const WAY = { fade: 0, wipe: 1, next: 2, back: 3, drop: 4 }, all = []
/** of: gives the material, once the model is there. first: the picture it starts with */
export function screen(of, first) {
  const s = { of, is: first, want: first, way: 'fade', time: 0.4, k: 0, to: '' }
  all.push(s)
  return s
}
/** want: the name of a picture. way: how it comes. time: how long that takes */
export function turn(s, want, way = 'fade', time = 0.4) { if (want !== s.want) Object.assign(s, { want, way, time }) }
export function screensStep(dt) {
  for (const s of all) {
    const m = s.of()
    if (!m) continue
    if (s.to) {
      s.k = Math.min(1, s.k + dt / s.time)
      if (s.k === 1) { m.emissiveMap = pics[s.to]; s.is = s.to; s.to = ''; s.k = 0 }
      m.turn.value.x = soft(s.k)
    } else if (s.want !== s.is && pics[s.want]) {
      if (calm) { m.emissiveMap = pics[s.want]; s.is = s.want; continue }
      m.next.value = pics[s.want]
      m.turn.value.set(0.001, WAY[s.way])
      s.to = s.want
      s.k = 0.001
    }
  }
}

/* small windows get smaller pictures */
export const small = root.clientWidth < 700
export const atlasPicture = (name) => [name, small ? name + '-s' : name]
/** the pictures that come after the things themselves, one after the other */
export async function fetchAll(names) { for (const n of names) await fetchPicture(...(/^atlas-/.test(n) ? atlasPicture(n) : [n])).catch(() => {}) }
