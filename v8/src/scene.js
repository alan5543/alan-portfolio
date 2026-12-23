// The room, the light, the materials and the soft shadows. Everything that touches three.js sits here.
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { $, PI, clamp, ease, file, mix, view } from './base.js'
import { THINGS, by } from './things.js'

export const canvas = $('canvas')
export const DIST = 60
function start() {
  try { return new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }) } catch (e) {
    window.plain() // the same page without 3D
    throw e
  }
}
export const gl = start()
export const scene = new T.Scene()
export const cam = new T.PerspectiveCamera(24, 1, 8, 200)
gl.setClearColor(0, 0)
cam.position.z = DIST

/* light: a bright room with a large window on the left, a strip on the right and dark cards that draw the edges */
function room() {
  const r = new T.Scene()
  const card = (color, k, w, h, at) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k), side: T.DoubleSide }))
    m.position.set(...at)
    m.lookAt(0, 0, 0)
    r.add(m)
  }
  const dome = new T.SphereGeometry(50, 48, 24), at = dome.attributes.position, colors = []
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i) / 50, v = y > 0 ? mix(0.62, 1.05, y) : mix(0.62, 0.82, -y)
    colors.push(v * 0.97, v, v * 1.04)
  }
  dome.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  r.add(new T.Mesh(dome, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })))
  card('#fff6ea', 6.5, 26, 22, [-24, 24, 16])
  card('#eef6ff', 5, 6, 34, [34, 8, 6])
  card('#ffffff', 2.4, 40, 8, [0, 34, -14])
  card('#0b1016', 1, 5, 40, [-36, 0, -6])
  card('#0b1016', 1, 7, 40, [24, 0, -28])
  card('#2a3340', 1, 60, 12, [0, -10, 38])
  const maker = new T.PMREMGenerator(gl)
  scene.environment = maker.fromScene(r, 0.012).texture
  scene.environmentIntensity = 0.92
  maker.dispose()
}
room()
canvas.addEventListener('webglcontextrestored', room)
const sun = new T.DirectionalLight('#fff3e2', 0.9)
sun.position.set(-20, 30, 30)
/** the ground throws its own colour back up */
export const bounce = new T.DirectionalLight('#ffffff', 0)
bounce.position.set(6, -30, 14)
scene.add(sun, bounce)

/* materials. The models carry only names; what they are made of is here */
export const phys = (color, roughness, metalness = 0, more = {}) => new T.MeshPhysicalMaterial({ color, roughness, metalness, ...more })
/* a lit screen. turn.x: how far it has turned to its next picture. turn.y: 0 fades, 1 wipes from the left, 2 a new page comes from the right, 3 and goes back, 4 a new card drops into the list */
const TURN = `uniform sampler2D next; uniform vec2 turn;
  vec3 shown(vec2 u) {
    vec2 dx = dFdx(u), dy = dFdy(u), a = u, b = u;
    float k = turn.x, m = k, dim = 1.;
    if (k <= 0.) return textureGrad(emissiveMap, u, dx, dy).rgb;
    if (turn.y > 3.5) { b.y += u.y > .1375 ? (1. - k) * .37083 : 0.; a.y = b.y - .37083; m = step(b.y, 1.); }
    else if (turn.y > 1.5) {
      float j = turn.y > 2.5 ? 1. - k : k, x = 1. - j;
      vec2 over = vec2(u.x - x, u.y), under = vec2(u.x + .3 * j, u.y);
      m = step(x, u.x); dim = mix((1. - .3 * j) * (1. - .3 * exp((u.x - x) * 26.)), 1., m);
      if (turn.y > 2.5) { a = over; b = under; m = 1. - m; } else { a = under; b = over; }
    } else if (turn.y > .5) m = 1. - smoothstep(0., .07, u.x - k * 1.07);
    return mix(textureGrad(emissiveMap, a, dx, dy).rgb, textureGrad(next, b, dx, dy).rgb, m) * dim;
  }
  void main() {`
const glow = (map) => {
  const m = phys('#000', 0.2, 0, { emissive: '#fff', emissiveMap: map, specularIntensity: 0.05, polygonOffset: true, polygonOffsetUnits: -2 }) // it lies a hair in front of its frame
  m.next = { value: map }
  m.turn = { value: new T.Vector2() }
  m.onBeforeCompile = (s) => {
    s.uniforms.next = m.next
    s.uniforms.turn = m.turn
    s.fragmentShader = s.fragmentShader.replace('void main() {', TURN).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= shown(vEmissiveMapUv);')
  }
  return m
}
const common = () => ({
  face: phys('#020203', 0.16, 0, { specularIntensity: 0.1 }),
  dark: phys('#020203', 0.2, 0, { specularIntensity: 0.1 }),
  well: phys('#070809', 0.7, 0, { specularIntensity: 0.2 }),
  key: phys('#0d0e10', 0.5, 0, { specularIntensity: 0.42 }),
  foot: phys('#0a0a0a', 0.9, 0, { specularIntensity: 0.2 }),
})
const LOOK = {
  laptop: (t) => ({ ...common(), alu: phys('#4a4e55', 0.34, 1), edge: phys('#2c2f34', 0.3, 1), pad: phys('#42464c', 0.24, 1), screen: glow(t) }),
  phone: (t) => ({
    ...common(), rim: phys('#6a6e74', 0.24, 1), btn: phys('#5c6066', 0.26, 1), screen: glow(t),
    back: phys('#26382f', 0.34, 0.1, { clearcoat: 0.6, clearcoatRoughness: 0.2 }),
  }),
  droid: (t) => ({ ...common(), rim: phys('#d8dce1', 0.26, 1), btn: phys('#c9cdd3', 0.28, 1), back: phys('#f0f1f3', 0.3, 0, { clearcoat: 0.5 }), screen: glow(t) }),
  ai60: (t) => ({
    ...common(), purple: phys('#7a63cc', 0.5, 0, { specularIntensity: 0.5 }), hole: phys('#231a44', 0.7), letter: phys('#ffffff', 0.42), outline: phys('#251c48', 0.6), screen: glow(t),
  }),
  tablet: (t) => ({
    ...common(), rim: phys('#c6cbd1', 0.27, 1), btn: phys('#b4b9c0', 0.3, 1), back: phys('#bcc1c8', 0.34, 1), screen: glow(t),
    cloth: phys('#0d0f13', 0.86, 0, { sheen: 0.5, sheenColor: new T.Color('#5d6675'), sheenRoughness: 0.5 }), gold: phys('#e2a93a', 0.46, 0.25),
  }),
  poster: (t) => ({ screen: phys('#ffffff', 0.6, 0, { map: t, specularIntensity: 0.22 }), paper: phys('#f4f4f2', 0.8), edge: phys('#ffffff', 0.8) }),
  glasses: () => ({
    acetate: phys('#050608', 0.17, 0, { specularIntensity: 0.55 }), hin: phys('#d5dae1', 0.2, 1),
    lens: phys('#0e141b', 0.03, 0, { transparent: true, opacity: 0.34, specularIntensity: 0.9, envMapIntensity: 1.4, side: T.DoubleSide, depthWrite: false }),
  }),
}

/** a picture made on a canvas, for a screen */
export function paint(c) {
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.flipY = false
  t.anisotropy = 16
  return t
}
/** every picture that is there, by name */
export const pics = {}
export async function picture(name, from = name) {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = file(`t/${from}.webp`)
  await img.decode()
  const t = new T.Texture(img)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 16
  t.flipY = false
  t.needsUpdate = true
  return (pics[name] = t)
}
/** and one that is sent to the graphics card at once, so that nothing waits when it is wanted */
export const fetchPicture = async (name, from) => gl.initTexture(await picture(name, from))

/* soft shadows, worked out from how each thing lies over the floor. tone: colour and strength, set by the room */
export const tone = { value: new T.Vector4(0.07, 0.12, 0.19, 1) }
const floor = new T.PlaneGeometry(1, 1)
const shade = () => new T.Mesh(floor, new T.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { s: { value: new T.Vector2(1, 1) }, b: { value: 1 }, a: { value: 0 }, o: { value: 0 }, tone },
  vertexShader: 'varying vec2 q; uniform vec2 s; uniform float b; void main() { q = position.xy * (s + b * 4.); gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 0., 1.); }',
  fragmentShader: `varying vec2 q; uniform vec2 s; uniform float b, a, o; uniform vec4 tone;
    float e(float x) { return .5 + .5 * tanh(x * 1.6); }
    void main() {
      vec2 h = s * .5;
      float k = (e((q.x + h.x) / b) - e((q.x - h.x) / b)) * (e((q.y + h.y) / b) - e((q.y - h.y) / b));
      if (o > .5) { float d = (length(q / h) - 1.) * min(h.x, h.y); k = 1. - e(d / b * .8); }
      gl_FragColor = vec4(tone.rgb, min(1., a * k * tone.a));
    }`,
}))
for (const t of THINGS) {
  t.g = new T.Group()
  t.inner = new T.Group()
  t.g.add(t.inner)
  t.g.visible = false
  t.shade = shade()
  t.shade.renderOrder = -1
  t.shade.visible = false
  t.shade.rotation.x = -PI / 2 + 0.16
  t.act = 1
  scene.add(t.g, t.shade)
}

const corner = new T.Vector3(), tilt = new T.Quaternion(), FRONT = new T.Vector3(0, 0, 1)
/** moving parts, and shadows */
export function settle() {
  const lap = by.atlas, open = ease(clamp(lap.act * 1.02))
  if (lap.lid) lap.lid.rotation.x = -PI * 0.6 * open
  lap.inner.position.set(0, -mix(0.75, 10.2, open), mix(0, 1.5, open))

  const g = by.solos, fold = (1 - ease(clamp(g.act * 1.1))) * PI / 2
  if (g.arms) {
    g.arms[0].rotation.z = -fold
    g.arms[1].rotation.z = fold * 0.97
    g.arms[1].position.y = g.y1 - fold * 0.5
    g.inner.position.z = mix(3.4, 0.7, fold / PI * 2)
  }

  // two phones side by side; on the edge they are one line
  const two = by.lala, apart = ease(clamp(two.act * 1.2))
  two.pair?.forEach((m, i) => { const s = i ? 1 : -1; m.position.set(s * mix(3.82, 4.3, apart), s * 0.5 * apart, s * -0.9 * apart); m.rotation.z = s * 0.1 * apart })

  // the cap hangs on a corner of the tablet, and can be thrown
  const board = by.study, { cap } = board, on = ease(clamp(board.act * 1.5 - 0.5))
  board.inner.position.y = board.low = -2.4 * on
  if (cap) {
    const { up, turn, swing } = board.toss
    cap.visible = on > 0.01
    cap.scale.setScalar(Math.max(on, 0.01))
    cap.position.set(-10.1 + up * 0.7, 9.9 + up, 0.5)
    cap.rotation.set(0.42 + turn, 0.5, 0.3, 'ZXY')
    cap.tassel.quaternion.copy(cap.quaternion).invert().multiply(tilt.setFromAxisAngle(FRONT, swing))
  }

  for (const t of THINGS) {
    const m = t.shade, U = m.material.uniforms
    m.visible = t.g.visible && t.inner.children.length > 0 && t.dark > 0.01
    if (!m.visible) continue
    if (t.lid) { U.a.value = 0.55 * t.dark * open; continue }
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
    for (let k = 0; k < 8; k++) {
      corner.set((k & 1 ? 0.5 : -0.5) * t.dim[0], (k & 2 ? 0.5 : -0.5) * t.dim[1], (k & 4 ? 0.5 : -0.5) * t.dim[2]).multiply(t.g.scale).applyQuaternion(t.g.quaternion)
      corner.toArray().forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v) })
    }
    const at = t.g.position, lies = t.floor !== undefined && t.act >= 1, gap = lies ? Math.max(0.12, at.y + lo[1] - t.floor) : view.tall ? 0.7 : 1.1
    m.position.set(at.x + (lo[0] + hi[0]) / 2 + 0.4, lies ? t.floor : at.y + lo[1] + (t.low || 0) * t.g.scale.y - gap, at.z + (lo[2] + hi[2]) / 2)
    U.s.value.set((hi[0] - lo[0]) * 0.86, Math.max(1.6, (hi[2] - lo[2]) * 0.9))
    if (lies) U.s.value.multiplyScalar(0.6)
    U.b.value = 1.1 + gap * 0.9
    U.a.value = (view.tall ? 0.24 : 0.3) * t.dark * (lies ? 1.5 / (1 + gap * 0.16) : 1)
    U.o.value = t.id === 'ball' ? 1 : 0
  }
}

/* loading. ready(t, look, pictures) lets each thing finish itself */
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
async function model(t) {
  const early = t.file === 'laptop' && (await window.early)
  return early ? loader.parseAsync(early, '') : loader.loadAsync(file(`m/${t.file}.glb`))
}
async function build(t, { screens, ready }) {
  if (t.id === 'ball') {
    const [skin, bump] = await Promise.all([picture('ball'), picture('ballb')])
    for (const x of [skin, bump]) { x.flipY = true; x.wrapS = T.RepeatWrapping; x.needsUpdate = true }
    bump.colorSpace = T.NoColorSpace
    t.inner.add(new T.Mesh(new T.SphereGeometry(5, 96, 64), phys('#ffffff', 0.62, 0, { map: skin, bumpMap: bump, bumpScale: 1.6, specularIntensity: 0.5 })))
    return
  }
  const [m, ...first] = await Promise.all([model(t), ...(screens[t.id] || []).map((s) => (Array.isArray(s) ? picture(...s) : typeof s === 'string' ? picture(s) : s))])
  const look = LOOK[t.file](first[0]), dress = (scene_) => scene_.traverse((o) => {
    if (!o.isMesh) return
    const name = o.material.name.split('.')[0]
    o.material = look[name] || look.dark || o.material
    if (name === 'lens') o.renderOrder = 3
    if (o.material === look.screen) t.glass ??= o
  })
  t.inner.add(m.scene)
  dress(m.scene)
  if (t.file === 'laptop') {
    t.lid = m.scene.getObjectByName('lid')
    t.shade.rotation.x = -PI / 2
    t.shade.position.set(0.6, -0.12, 0.5)
    t.shade.material.uniforms.s.value.set(30.6, 21.4)
    t.shade.material.uniforms.b.value = 1.5
    m.scene.add(t.shade)
  } else m.scene.rotation.x = PI / 2
  if (t.file === 'glasses') {
    t.arms = [m.scene.getObjectByName('armR'), m.scene.getObjectByName('armL')]
    t.y1 = t.arms[1].position.y
  }
  if (t.id === 'bot') {
    // the back of the paper carries the answer: the same bent sheet, seen from behind
    const front = []
    m.scene.traverse((o) => { if (o.material === look.screen) front.push(o); if (o.material === look.paper) o.visible = false })
    t.back = phys('#ffffff', 0.55, 0, { specularIntensity: 0.25, side: T.BackSide })
    for (const o of front) o.parent.add(new T.Mesh(o.geometry, t.back).copy(o, false)).children.at(-1).material = t.back
  }
  t.screen = look.screen
  if (t.id === 'lala') {
    const other = m.scene.clone(), screen = glow(first[1])
    other.traverse((o) => { if (o.material === look.screen) o.material = screen })
    t.inner.add(other)
    t.pair = [m.scene, other]
    t.screen2 = screen
  }
  if (t.id === 'study') {
    const cap = (await loader.loadAsync(file('m/cap.glb'))).scene
    dress(cap)
    cap.tassel = cap.getObjectByName('tassel')
    t.inner.add(t.cap = cap)
  }
  ready[t.id]?.(t, first)
}
/** load it, send its pictures to the graphics card and prepare its shaders, so that it does not stutter when it first turns up */
export async function warm(t, how) {
  await build(t, how)
  t.g.traverse((o) => { for (const k of ['map', 'emissiveMap', 'bumpMap']) if (o.material?.[k]) gl.initTexture(o.material[k]) })
  const was = t.g.visible
  t.g.visible = true
  await gl.compileAsync(t.g, cam, scene)
  t.g.visible = was
  t.ok = true
}
const ray = new T.Raycaster()
/** where a point of the window (in pixels) lies on the screen of a thing: 0 to 1, from its top left. Nothing if it is beside it */
export function onScreen(t, px, py) {
  if (!t.glass) return
  ray.setFromCamera(new T.Vector2(px / view.W * 2 - 1, 1 - py / view.H * 2), cam)
  const uv = ray.intersectObject(t.glass)[0]?.uv
  return uv && { x: uv.x, y: uv.y }
}
