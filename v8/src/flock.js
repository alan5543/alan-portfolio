// Everything a team uses, loose around the laptop. Once Atlas starts to read, one after the other goes in through the screen.
import { ExtrudeGeometry, Group, Mesh, Shape, Vector3 } from 'three'
import { PI, Q, V, Z, calm, clamp, ease, mix, out, quiet, seg, soft, view } from './base.js'
import { by } from './things.js'
import { cam, fetchPicture, gl, phys, pics, scene } from './scene.js'
import { own } from './move.js'

const SHEET = [1200, 720], BLANK = [1140 / 1200, 360 / 720]
/* where it is on the sheet (x, y, wide, high); where it hangs, in centimetres from the middle of the laptop; how it leans; when it goes in, in seconds */
const BITS = [
  [0, 0, 240, 240, -12.6, 12.4, 3, 0.16], [240, 0, 240, 240, -5.6, 14.4, -2, -0.1], [480, 0, 240, 240, 2.2, 13.6, 4, 0.12], [720, 0, 240, 240, 9.2, 14.6, 0, -0.14],
  [960, 0, 240, 240, 14.4, 9.6, 2, 0.18], [0, 240, 240, 240, 14.2, 2.4, 4, -0.12], [240, 240, 240, 240, -15.4, 4.8, 2, -0.16], [480, 240, 240, 240, 13.6, -4.8, 6, 0.14],
  [720, 240, 360, 202, -14, -4.6, 6, 0.12], [0, 480, 360, 202, -8.4, -9.4, 21, -0.1], [360, 480, 360, 202, -0.4, -10.2, 21, 0.07], [720, 480, 360, 202, 7.4, -9.5, 21, -0.08],
].map(([x, y, w, h, ...rest], i) => ({ x, y, w, h, home: V(...rest.slice(0, 3)), lean: rest[3], at: i < 8 ? 0.3 + i * 0.17 : 2 + (i - 8) * 0.24, a: 0, k: 0, mesh: null }))
const all = new Group()
all.visible = false
scene.add(all)

/** a tile with round corners; its front shows its part of the sheet, everything else a white spot */
function tile({ x, y, w, h }) {
  const a = w / 240 * 4.1, b = h / 240 * 4.1, r = w === h ? 0.95 : 0.6, s = new Shape(), X = a / 2, Y = b / 2
  s.moveTo(-X + r, -Y).lineTo(X - r, -Y).absarc(X - r, -Y + r, r, -PI / 2, 0).lineTo(X, Y - r).absarc(X - r, Y - r, r, 0, PI / 2).lineTo(-X + r, Y).absarc(-X + r, Y - r, r, PI / 2, PI).lineTo(-X, -Y + r).absarc(-X + r, -Y + r, r, PI, PI * 1.5)
  const g = new ExtrudeGeometry(s, { depth: 0.36, bevelThickness: 0.09, bevelSize: 0.09, bevelOffset: -0.09, bevelSegments: 2, curveSegments: 10 }), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    if (n.getZ(i) > 0.99) uv.setXY(i, (x + (p.getX(i) / a + 0.5) * w) / SHEET[0], (y + (0.5 - p.getY(i) / b) * h) / SHEET[1])
    else uv.setXY(i, ...BLANK)
  }
  g.translate(0, 0, -0.2)
  return g
}
export async function gather() {
  await fetchPicture('atlas-bits')
  const m = phys('#ffffff', 0.34, 0, { map: pics['atlas-bits'], clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.9 })
  for (const b of BITS) all.add(b.mesh = new Mesh(tile(b), m))
  await gl.compileAsync(all, cam, scene)
}

const end = new Vector3(), aim = new Vector3()
let clock = 0, flash = 0
/** here: the laptop stands in front of the visitor. step: -1 before Atlas reads, then which step. rest: where the laptop stands before that ({ at, s }) */
export function flock(dt, here, step, rest) {
  const lap = by.atlas, glass = lap.glass
  if (!glass || !all.children.length) return
  const into = step >= 0
  clock = into ? clock + dt * (step > 0 ? 6 : 1) : 0
  flash = Math.max(0, flash - dt * 3)
  let any = false
  if (here || BITS.some((b) => b.a > 0)) {
    lap.g.updateWorldMatrix(true, true)
    glass.geometry.boundingBox || glass.geometry.computeBoundingBox()
    glass.localToWorld(glass.geometry.boundingBox.getCenter(end))
  }
  const { s } = rest, turn = own(0.7), [wide, high, big] = view.tall ? [1, 0.8, 1.12] : view.low ? [0.92, 0.8, 1] : [1, 1, 1]
  BITS.forEach((b, i) => {
    const goal = here && (!into || b.k < 1) ? 1 : 0
    b.a = calm ? goal : clamp(b.a + (goal ? dt * 2.4 : -dt * 5))
    const was = b.k
    if (calm) b.k = +into
    else if (into) b.k = clock > b.at ? Math.min(1, b.k + dt / 0.72 * (step > 0 ? 1.8 : 1)) : b.k
    else b.k = Math.max(0, b.k - dt / 0.6)
    if (was < 0.96 && b.k >= 0.96) flash = 1
    b.mesh.visible = b.a > 0 && b.k < 1
    if (!b.mesh.visible) return
    any = true

    // it hangs in the air and moves a little; then a curve through the space in front of the screen, and in
    const t = quiet() ? 0 : view.now, k = ease(b.k), bob = (1 - k) * 0.42, in_ = seg(b.a, i * 0.035, 0.6 + i * 0.035), pop = out(in_) * (1 + 0.35 * Math.sin(in_ * PI) * (1 - in_))
    aim.set(b.home.x * wide, b.home.y * high, b.home.z).multiplyScalar(s)
    aim.x += Math.sin(t * 0.7 + i * 2.1) * bob * s
    aim.y += Math.sin(t * 0.9 + i * 1.3) * bob * s
    aim.applyQuaternion(turn).add(rest.at)
    const mid = aim.clone().lerp(end, 0.45)
    mid.z += (b.home.z + 7) * s
    b.mesh.position.copy(aim).multiplyScalar((1 - k) ** 2).addScaledVector(mid, 2 * k * (1 - k)).addScaledVector(end, k * k)
    b.mesh.quaternion.copy(turn).multiply(Q(Math.sin(t * 0.6 + i) * 0.2 * (1 - k), Math.sin(t * 0.5 + i * 1.7) * 0.14 * (1 - k), 0)).multiply(Z(b.lean * (1 - k) + soft(b.k) * (i % 2 ? 0.7 : -0.7)))
    b.mesh.scale.setScalar(s * big * (b.home.z > 20 ? 0.82 : 1) * pop * mix(1, 0.1, soft(seg(b.k, 0.4, 1))))
  })
  all.visible = any
  lap.screen.emissiveIntensity = 1 + 0.16 * flash
}
