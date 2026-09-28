/**
 * StarMap: the hero's "memory star map". Every entity in content.ts is a star, every fact is dust
 * orbiting its entities, and `edges` are the constellation lines. When Ask Atlas retrieves
 * (window event 'atlas:retrieve'), the matching stars ignite.
 *
 * Interaction: hover a star to light its neighbourhood, click (or tap) to pin a small info card,
 * drag the sky to turn the constellation in 3D (inertia, then it settles home), and use the legend
 * chips to focus one constellation. Nothing scrolls unless the card's explicit link is used.
 *
 * Accessibility: the canvas is aria-hidden (all of this exists as text on the page); a single
 * keyboard stop tours the stars (arrows move, Enter opens the card, Esc closes), and the card is a
 * labelled dialog with a focusable close button.
 *
 * three.js is imported dynamically after first paint, so it never competes with the hero text.
 */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useReducedMotion } from 'motion/react'
import type * as ThreeNS from 'three'
import { edges, entities, facts, type EntityKind } from '../data/content'
import { useLang } from '../i18n/lang'
import { goToAnchor } from './askCore'
import './StarMap.css'

type Three = Pick<typeof ThreeNS, 'WebGLRenderer' | 'Scene' | 'Camera' | 'Vector2' | 'Vector4' | 'Color' | 'BufferGeometry' | 'BufferAttribute' | 'ShaderMaterial' | 'Points' | 'Mesh' | 'DoubleSide' | 'NormalBlending' | 'AdditiveBlending' | 'DynamicDrawUsage'>
type Group = 'alan' | 'ai' | 'mobile' | 'edu'
type Lens = Exclude<Group, 'alan'>
type Retrieve = { query?: string; factIds?: string[]; entityIds?: string[]; scores?: number[]; abstained?: boolean; source?: string }
type Section = 'works' | 'experience' | 'education'

const S = {
  en: {
    kbd: 'Memory star map. Use the arrow keys to move between stars, Enter to open a star’s card, Escape to close it.',
    hint: 'Arrow keys to explore · Enter for details',
    groups: { alan: 'Centre', ai: 'AI constellation', mobile: 'Mobile constellation', edu: 'Education and places' },
    kinds: { person: 'Person', org: 'Organisation', project: 'Project', tech: 'Technology', place: 'Place', school: 'School' } as Record<EntityKind, string>,
    lens: { ai: 'AI', mobile: 'Mobile', edu: 'Education' },
    drag: 'Drag to rotate · click a star',
    close: 'Close',
    linked: 'Connected stars',
    see: { works: 'See in Work', experience: 'See in Experience', education: 'See in Education' } as Record<Section, string>,
  },
  'zh-Hant': {
    kbd: '記憶星圖。以方向鍵在星體之間移動，按 Enter 開啟星體資料卡，按 Esc 關閉。',
    hint: '方向鍵瀏覽 · Enter 查看詳情',
    groups: { alan: '中心', ai: 'AI 星座', mobile: '手機應用星座', edu: '教育與地點' },
    kinds: { person: '人物', org: '機構', project: '項目', tech: '技術', place: '地點', school: '學校' } as Record<EntityKind, string>,
    lens: { ai: 'AI', mobile: '手機應用', edu: '教育' },
    drag: '拖曳以旋轉 · 點選星體',
    close: '關閉',
    linked: '相連星體',
    see: { works: '於「作品」查看', experience: '於「經歷」查看', education: '於「學歷」查看' } as Record<Section, string>,
  },
  'zh-Hans': {
    kbd: '记忆星图。用方向键在星体之间移动，按 Enter 打开星体信息卡，按 Esc 关闭。',
    hint: '方向键浏览 · Enter 查看详情',
    groups: { alan: '中心', ai: 'AI 星座', mobile: '移动端星座', edu: '教育与地点' },
    kinds: { person: '人物', org: '机构', project: '项目', tech: '技术', place: '地点', school: '学校' } as Record<EntityKind, string>,
    lens: { ai: 'AI', mobile: '移动端', edu: '教育' },
    drag: '拖动旋转 · 点击星体',
    close: '关闭',
    linked: '相连星体',
    see: { works: '在“作品”中查看', experience: '在“经历”中查看', education: '在“教育背景”中查看' } as Record<Section, string>,
  },
}

const GROUP: Record<string, Group> = {
  alan: 'alan',
  'beever-ai': 'ai', atlas: 'ai', beeverbench: 'ai', neo4j: 'ai', weaviate: 'ai', adk: 'ai', mcp: 'ai',
  botornot: 'ai', edumate: 'ai', contentfarm: 'ai', travel: 'ai', flanphi: 'ai', phi: 'ai',
  stamplx: 'mobile', 'stamplx-appstore': 'mobile', rn: 'mobile', reanimated: 'mobile', lalamove: 'mobile',
  solos: 'mobile', swift: 'mobile', kotlin: 'mobile', grocery: 'mobile', uask: 'mobile',
  mcgill: 'edu', cityu: 'edu', toronto: 'edu', hongkong: 'edu', votee: 'edu',
}
const LENSES: Lens[] = ['ai', 'mobile', 'edu']

/**
 * Desktop sky (v4 hero): a centred constellation around the Alan star, world px at scale 1, y down,
 * z towards the back. AI fans across the top, mobile arcs down the right, education and research sit
 * lower left. z is spread so a drag reads as real depth.
 */
const SKY: Record<string, [number, number, number]> = {
  alan: [0, 0, 0],
  'beever-ai': [-70, -118, 30], atlas: [-30, -215, -40], beeverbench: [80, -282, 60], neo4j: [-138, -268, -90],
  weaviate: [-40, -318, 100], adk: [70, -200, -110], mcp: [-150, -178, 70], edumate: [-196, -86, -60],
  travel: [-238, -214, 20], contentfarm: [-250, -8, 90], botornot: [-190, 168, -40], phi: [-252, 232, 50], flanphi: [-120, 250, 110],
  stamplx: [140, -48, -30], rn: [228, -120, 60], reanimated: [262, -22, -80], 'stamplx-appstore': [176, -176, 100],
  lalamove: [168, 104, 50], kotlin: [250, 170, -60], solos: [140, 206, -100], swift: [226, 272, 40], grocery: [110, 300, 90], uask: [-50, 244, -70],
  mcgill: [-104, 128, 20], cityu: [-8, 132, -100], hongkong: [72, 54, -60], toronto: [52, -96, -70], votee: [-2, -168, 120],
}
/** Mobile band (single-column hero): the original wide arc, squeezed into the strip beside the photo. */
const BAND: Record<string, [number, number, number]> = {
  alan: [0, 0, 0],
  'beever-ai': [-100, -98, 40], atlas: [-205, -118, -20], beeverbench: [-310, -128, 30], neo4j: [-270, -30, -70],
  weaviate: [-355, -84, 50], adk: [-420, -120, -40], mcp: [-150, -28, 60], edumate: [-52, -62, -90],
  contentfarm: [-505, -96, 10], travel: [-420, -30, 90], botornot: [150, 128, 40], phi: [168, 190, -40], flanphi: [112, 238, 60],
  stamplx: [96, -44, 40], rn: [162, -92, -30], reanimated: [176, 22, 60], 'stamplx-appstore': [120, -128, -80],
  lalamove: [130, 336, 30], kotlin: [166, 404, -40], solos: [112, 462, 50], swift: [160, 524, 0], grocery: [128, 590, -50], uask: [96, 176, -60],
  mcgill: [128, 92, 0], cityu: [58, -116, 60], hongkong: [26, -78, -60], toronto: [-30, 40, -40], votee: [-40, -122, -20],
}

const SIZE: Record<string, number> = { person: 66, org: 32, project: 26, school: 27, place: 19, tech: 18 }
const MAJOR = new Set(['beever-ai', 'atlas', 'stamplx'])
const NEB: Group[] = ['ai', 'mobile', 'edu', 'alan']

/** Neighbours in the order the card should show them: same constellation first, bigger stars first, Alan last. */
function neighbourList() {
  const list = entities.filter((e) => GROUP[e.id] && SKY[e.id])
  const byId = new Map(list.map((e) => [e.id, e]))
  const adj = new Map<string, string[]>()
  for (const [a, b] of edges) {
    if (!byId.has(a) || !byId.has(b)) continue
    adj.set(a, [...(adj.get(a) ?? []), b]); adj.set(b, [...(adj.get(b) ?? []), a])
  }
  const rank = (from: string, id: string) => (id === 'alan' ? -100 : 0) + (GROUP[id] === GROUP[from] ? 50 : 0) + (MAJOR.has(id) ? 20 : 0) + (SIZE[byId.get(id)!.kind] ?? 10) / 4
  for (const [k, v] of adj) v.sort((x, y) => rank(k, y) - rank(k, x))
  return { list, adj }
}

/** tiny deterministic PRNG so the sky is the same on every visit */
function rng(seed: number) {
  let s = seed >>> 0
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}
function parseColor(v: string): [number, number, number] {
  const s = v.trim()
  if (s.startsWith('#')) {
    const h = s.length === 4 ? s.slice(1).split('').map((c) => c + c).join('') : s.slice(1, 7)
    const n = parseInt(h, 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
  }
  const m = s.match(/[\d.]+/g)
  if (m && m.length >= 3) return [+m[0] / 255, +m[1] / 255, +m[2] / 255]
  return [0.6, 0.6, 0.6]
}
const mix3 = (a: number[], b: number[], k: number): [number, number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x))
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x)

const AVOID = /* glsl */ `
float avoidK(vec2 p, float floorK) {
  float k = 1.0;
  for (int i = 0; i < 2; i++) { vec4 r = uAvoid[i]; vec2 q = max(r.xy - p, p - r.zw); k = min(k, mix(floorK, 1.0, smoothstep(-2.0, 16.0, max(q.x, q.y)))); }
  return k;
}`
const POINT_VS = /* glsl */ `
attribute float aSize; attribute vec3 aColor; attribute vec3 aHalo; attribute float aAlpha; attribute float aShape;
uniform vec2 uRes; uniform float uDpr; uniform vec4 uAvoid[2];
varying vec3 vColor; varying vec3 vHalo; varying float vAlpha; varying float vShape;
${AVOID}
void main() {
  vec2 p = position.xy;
  gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
  gl_PointSize = aSize * uDpr;
  vColor = aColor; vHalo = aHalo; vAlpha = aAlpha * avoidK(p, 0.18); vShape = aShape;
}`
/* shapes: 0 star (core + halo), 1 ring, 2 soft glow, 3 star with diffraction spikes */
const POINT_FS = /* glsl */ `
uniform float uLight;
varying vec3 vColor; varying vec3 vHalo; varying float vAlpha; varying float vShape;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0; float d = length(c);
  if (d > 1.0) discard;
  float a; vec3 col;
  if (vShape < 0.5 || vShape > 2.5) {
    float core = smoothstep(0.13, 0.035, d);
    float halo = exp(-d * d * 10.0) * (1.0 - d) * 0.7 + exp(-d * 3.2) * (1.0 - d) * 0.28;
    if (vShape > 2.5) {
      vec2 ac = abs(c);
      halo += (exp(-ac.x * 42.0) * exp(-ac.y * 3.4) + exp(-ac.y * 42.0) * exp(-ac.x * 3.4)) * (1.0 - d) * 0.55;
    }
    a = core + halo;
    col = mix(vHalo, vColor, core / max(a, 0.001));
    col = mix(col, vec3(1.0), core * 0.55 * (1.0 - uLight));
  } else if (vShape < 1.5) {
    a = smoothstep(0.07, 0.0, abs(d - 0.86)) * 0.9; col = vColor;
  } else {
    a = (1.0 - d); a *= a; col = vColor;
  }
  gl_FragColor = vec4(col, a * vAlpha);
}`
/* constellation lines as anti-aliased quads: vAcross is the signed distance from the centre line in px */
const LINE_VS = /* glsl */ `
attribute vec3 aColor; attribute float aAlpha; attribute float aAcross; attribute float aHw;
uniform vec2 uRes; uniform vec4 uAvoid[2];
varying vec3 vColor; varying float vAlpha; varying float vAcross; varying float vHw;
${AVOID}
void main() {
  vec2 p = position.xy;
  gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
  vColor = aColor; vAlpha = aAlpha * avoidK(p, 0.15); vAcross = aAcross; vHw = aHw;
}`
const LINE_FS = /* glsl */ `
varying vec3 vColor; varying float vAlpha; varying float vAcross; varying float vHw;
void main() { gl_FragColor = vec4(vColor, vAlpha * clamp(vHw + 0.5 - abs(vAcross), 0.0, 1.0)); }`
const GLOW_VS = /* glsl */ `
uniform vec2 uRes; varying vec2 vPos;
void main() { vPos = position.xy; gl_Position = vec4(position.x / uRes.x * 2.0 - 1.0, 1.0 - position.y / uRes.y * 2.0, 0.0, 1.0); }`
const GLOW_FS = /* glsl */ `
uniform vec2 uCenter; uniform vec2 uHalf; uniform float uR; uniform float uEnergy; uniform vec3 uColor; varying vec2 vPos;
void main() {
  vec2 q = abs(vPos - uCenter) - uHalf + uR;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uR;
  if (d < 0.0) discard;
  float g = exp(-d / 26.0) * 0.55 + exp(-d / 3.0) * 0.5;
  gl_FragColor = vec4(uColor, g * uEnergy);
}`

type Star = {
  id: string; group: Group; sky: [number, number, number]; band: [number, number, number]; scatter: [number, number, number]
  size: number; delay: number; phase: number
  sx: number; sy: number; ss: number; vis: number
  ign: number; ignLevel: number; ignAt: number; hover: number; sel: number; em: number; emT: number
}
type Grain = { star: number; fact: string; r: number; speed: number; phase: number; tilt: number; size: number; ign: number; ignAt: number; sx: number; sy: number }
type Dust = { u: number; v: number; w: number; size: number; phase: number; delay: number }
type Flow = { from: number; grain: number; t0: number; dur: number; bend: number; tx: number; ty: number; size: number; mode: number; jx: number; jy: number }
type Hop = { a: number; b: number; t0: number }

type Engine = {
  setHover: (i: number) => void
  select: (i: number, hop?: boolean) => void
  setLens: (g: Lens | null, mode: 'focus' | 'preview') => void
  dispose: () => void
}

export function StarMap() {
  const reduce = !!useReducedMotion()
  const { lang, t } = useLang()
  const s = S[lang]
  const layerRef = useRef<HTMLDivElement>(null)
  const uiRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const legendRef = useRef<HTMLDivElement>(null)
  const kbdRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<Engine | null>(null)
  const lastKbd = useRef(0)
  const [tip, setTip] = useState(-1)
  const [sel, setSel] = useState(-1)
  const [kbd, setKbd] = useState(-1)
  const [lens, setLensState] = useState<Lens | null>(null)
  const [band, setBand] = useState(false)
  const [ready, setReady] = useState(false)

  const graph = useRef(neighbourList()).current
  const stars = graph.list

  useEffect(() => {
    const layer = layerRef.current, canvas = canvasRef.current, ui = uiRef.current
    const hero = layer?.closest('.hero') as HTMLElement | null
    if (!layer || !canvas || !hero || !ui) return
    let disposed = false
    let engine: Engine | null = null
    const boot = () => {
      // destructured so the bundler can tree-shake three down to what the map uses
      import('three').then(({ WebGLRenderer, Scene, Camera, Vector2, Vector4, Color, BufferGeometry, BufferAttribute, ShaderMaterial, Points, Mesh, DoubleSide, NormalBlending, AdditiveBlending, DynamicDrawUsage }) => {
        if (disposed) return
        const THREE: Three = { WebGLRenderer, Scene, Camera, Vector2, Vector4, Color, BufferGeometry, BufferAttribute, ShaderMaterial, Points, Mesh, DoubleSide, NormalBlending, AdditiveBlending, DynamicDrawUsage }
        try {
          engine = startEngine(THREE, { layer, ui, canvas, hero, tip: tipRef, card: cardRef, legend: legendRef, reduce, onHover: setTip, onSelect: setSel, onBand: setBand, stars })
          engineRef.current = engine
          setReady(true)
        } catch (err) { if (import.meta.env.DEV) console.warn('[StarMap]', err) /* no WebGL: the page is complete without the map */ }
      })
    }
    // After first paint and the load event, when the main thread is idle.
    type RIC = (cb: () => void, o?: { timeout: number }) => number
    const ric: RIC = (window as unknown as { requestIdleCallback?: RIC }).requestIdleCallback ?? ((cb) => window.setTimeout(cb, 1))
    const go = () => ric(boot, { timeout: 900 })
    if (document.readyState === 'complete') requestAnimationFrame(() => requestAnimationFrame(go))
    else window.addEventListener('load', go, { once: true })
    return () => { disposed = true; window.removeEventListener('load', go); engine?.dispose(); engineRef.current = null; setSel(-1); setTip(-1) }
  }, [reduce, stars])

  // Esc closes the card from anywhere; focus returns to the map's keyboard stop if it was inside the card
  useEffect(() => {
    if (sel < 0) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const inCard = !!cardRef.current?.contains(document.activeElement)
      engineRef.current?.select(-1)
      if (inCard) kbdRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sel])

  const moveKbd = (i: number) => { setKbd(i); if (i >= 0) lastKbd.current = i; engineRef.current?.setHover(i) }
  const openCard = (i: number, focus: boolean) => {
    engineRef.current?.select(i, sel >= 0)
    if (focus) requestAnimationFrame(() => cardRef.current?.focus({ preventScroll: true }))
  }
  const closeCard = () => {
    const inCard = !!cardRef.current?.contains(document.activeElement)
    engineRef.current?.select(-1)
    if (inCard) kbdRef.current?.focus({ preventScroll: true })
  }
  const onKey = (e: KeyboardEvent) => {
    const n = stars.length
    const cur = kbd < 0 ? 0 : kbd
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); moveKbd((cur + 1) % n) }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); moveKbd((cur - 1 + n) % n) }
    else if (e.key === 'Home') { e.preventDefault(); moveKbd(0) }
    else if (e.key === 'End') { e.preventDefault(); moveKbd(n - 1) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(cur, true) }
    else if (e.key === 'Escape' && sel < 0) { moveKbd(-1) }
  }
  const toggleLens = (g: Lens) => {
    const next = lens === g ? null : g
    setLensState(next)
    engineRef.current?.setLens(next, 'focus')
  }

  const tipStar = tip >= 0 && tip !== sel ? stars[tip] : null
  const tipGroup = tipStar ? GROUP[tipStar.id] : 'alan'
  const card = sel >= 0 ? stars[sel] : null
  const cardGroup = card ? GROUP[card.id] : 'alan'
  const links = card ? (graph.adj.get(card.id) ?? []).slice(0, 3).map((id) => stars.findIndex((x) => x.id === id)).filter((i) => i >= 0) : []
  const more = card ? seeMore(card.id, graph.adj.get(card.id) ?? []) : null

  return (
    <>
      <div ref={layerRef} className={`sm-layer${ready ? ' is-ready' : ''}`} aria-hidden="true">
        <canvas ref={canvasRef} className="sm-canvas" />
      </div>
      <div ref={uiRef} className={`sm-ui${ready ? ' is-ready' : ''}${band ? ' is-band' : ''}`}>
        <div ref={tipRef} className={`sm-tip${tipStar ? ' is-on' : ''}`} data-group={tipGroup} aria-hidden="true">
          {tipStar && (
            <>
              <span className="sm-tip__dot" />
              <span className="sm-tip__name">{t(tipStar.name)}</span>
              <span className="sm-tip__group">{s.groups[tipGroup]}</span>
              {kbd >= 0 && <span className="sm-tip__hint">{s.hint}</span>}
            </>
          )}
        </div>
        <div
          ref={cardRef}
          className={`sm-card${card ? ' is-on' : ''}`}
          data-group={cardGroup}
          role="dialog"
          aria-labelledby={card ? 'sm-card-name' : undefined}
          aria-describedby={card ? 'sm-card-sum' : undefined}
          tabIndex={-1}
          hidden={!card}
        >
          {card && (
            <div className="sm-card__in" key={card.id}>
              <div className="sm-card__head">
                <span className="sm-card__dot" aria-hidden="true" />
                <span className="sm-card__meta">{s.kinds[card.kind]} · {s.groups[cardGroup]}</span>
                <button type="button" className="sm-card__x" aria-label={s.close} onClick={closeCard}>
                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                </button>
              </div>
              <div className="sm-card__name" id="sm-card-name">{t(card.name)}</div>
              {card.stat && <div className="sm-card__stat">{t(card.stat)}</div>}
              <p className="sm-card__sum" id="sm-card-sum">{t(card.summary)}</p>
              {links.length > 0 && (
                <div className="sm-card__links">
                  <span className="sm-card__label" id="sm-card-links">{s.linked}</span>
                  <ul aria-labelledby="sm-card-links">
                    {links.map((i) => (
                      <li key={stars[i].id}>
                        <button type="button" className="sm-chip" data-group={GROUP[stars[i].id]} onClick={() => openCard(i, !!cardRef.current?.contains(document.activeElement))}>
                          <span className="sm-chip__dot" aria-hidden="true" />{t(stars[i].name)}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {more && (
                <a
                  className="sm-card__more"
                  href={`#${more.id}`}
                  onClick={(e) => { e.preventDefault(); engineRef.current?.select(-1); goToAnchor(more.id, reduce) }}
                >
                  {s.see[more.section]} <span aria-hidden="true">→</span>
                </a>
              )}
            </div>
          )}
        </div>
        {/* A visual filter for the decorative canvas; kept out of the tab order so the map stays one keyboard stop. */}
        <div ref={legendRef} className="sm-legend" aria-hidden="true">
          <span className="sm-legend__hint">{s.drag}</span>
          {LENSES.map((g) => (
            <button
              key={g}
              type="button"
              tabIndex={-1}
              className={`sm-lens${lens === g ? ' is-on' : ''}`}
              data-group={g}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') engineRef.current?.setLens(g, 'preview') }}
              onPointerLeave={() => engineRef.current?.setLens(null, 'preview')}
              onClick={() => toggleLens(g)}
            >
              <span className="sm-lens__dot" />{s.lens[g]}
            </button>
          ))}
        </div>
      </div>
      {ready && (
        <div
          ref={kbdRef}
          className="sm-kbd"
          tabIndex={0}
          role="listbox"
          aria-label={s.kbd}
          aria-activedescendant={kbd >= 0 ? `sm-opt-${stars[kbd].id}` : undefined}
          onFocus={() => { if (kbd < 0) moveKbd(lastKbd.current) }}
          onBlur={(e) => { if (!cardRef.current?.contains(e.relatedTarget as Node | null)) moveKbd(-1) }}
          onKeyDown={onKey}
        >
          <span className="sm-kbd__label" aria-hidden="true">{s.hint}</span>
          {stars.map((e, i) => (
            <span key={e.id} id={`sm-opt-${e.id}`} role="option" aria-selected={i === kbd} className="sr-only">{t(e.name)}</span>
          ))}
        </div>
      )}
    </>
  )
}
export default StarMap

/** Where the card's optional "See in …" link goes: the star's own section, else its closest linked star's. */
function seeMore(id: string, nbrs: string[]): { id: string; section: Section } | null {
  if (id === 'alan' || typeof document === 'undefined') return null
  for (const cand of [id, ...nbrs.filter((n) => n !== 'alan')]) {
    const a = entities.find((e) => e.id === cand)?.anchor
    if (!a || a === 'top') continue
    const el = document.getElementById(a)
    if (!el) continue
    const section: Section | null = el.closest('#education') ? 'education' : el.closest('#works') ? 'works' : el.closest('#experience') ? 'experience' : null
    if (section) return { id: a, section }
  }
  return null
}

type EngineOpts = {
  layer: HTMLDivElement; ui: HTMLDivElement; canvas: HTMLCanvasElement; hero: HTMLElement
  tip: { current: HTMLDivElement | null }; card: { current: HTMLDivElement | null }; legend: { current: HTMLDivElement | null }
  reduce: boolean; onHover: (i: number) => void; onSelect: (i: number) => void; onBand: (b: boolean) => void; stars: typeof entities
}

function startEngine(THREE: Three, o: EngineOpts): Engine {
  const { layer, ui, canvas, hero, reduce } = o
  const narrow = matchMedia('(max-width: 900px)').matches
  const nav = navigator as Navigator & { deviceMemory?: number }
  const low = narrow || (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4
  const DPR = Math.min(window.devicePixelRatio || 1, 1.5)
  const R = rng(514)

  // ---------- model ----------
  const idx = new Map<string, number>()
  const stars: Star[] = o.stars.map((e, i) => {
    idx.set(e.id, i)
    const h = SKY[e.id]
    const a = R() * Math.PI * 2, rad = 380 + R() * 520
    return {
      id: e.id, group: GROUP[e.id], sky: h, band: BAND[e.id] ?? [h[0] * 1.4, h[1], h[2]],
      scatter: [h[0] * 0.2 + Math.cos(a) * rad, h[1] * 0.2 + Math.sin(a) * rad * 0.55, (R() - 0.5) * 900],
      size: (SIZE[e.kind] ?? 10) * (MAJOR.has(e.id) ? 1.3 : 1), delay: e.id === 'alan' ? 0.05 : 0.1 + R() * 0.3, phase: R() * 6.28,
      sx: -999, sy: -999, ss: 1, vis: 0, ign: 0, ignLevel: 0, ignAt: -99, hover: 0, sel: 0, em: 0, emT: 0,
    }
  })
  const edgeList = edges.map(([a, b]) => [idx.get(a), idx.get(b)] as const).filter((x): x is readonly [number, number] => x[0] !== undefined && x[1] !== undefined)
  const adj: number[][] = stars.map(() => [])
  for (const [a, b] of edgeList) { adj[a].push(b); adj[b].push(a) }
  const edgeEm = new Float32Array(edgeList.length), edgeEmT = new Float32Array(edgeList.length)
  const grains: Grain[] = []
  const perFact = low ? 2 : 4
  for (const f of facts) {
    const ents = f.entities.filter((id) => idx.has(id))
    const home = ents.find((id) => id !== 'alan') ?? ents[0]
    if (!home) continue
    for (let k = 0; k < perFact; k++) {
      const on = k % 2 === 1 && ents.length > 1 ? ents[(k >> 1) % ents.length] : home
      grains.push({ star: idx.get(on)!, fact: f.id, r: 12 + R() * 22, speed: (0.12 + R() * 0.2) * (R() < 0.5 ? -1 : 1), phase: R() * 6.28, tilt: (R() - 0.5) * 1.2, size: 2.2 + R() * 1.8, ign: 0, ignAt: -99, sx: 0, sy: 0 })
    }
  }
  const dust: Dust[] = Array.from({ length: low ? 120 : 380 }, () => ({ u: R(), v: R(), w: R() - 0.5, size: 1.2 + R() * R() * 2.6, phase: R() * 6.28, delay: R() * 0.6 }))
  const MAXFLOW = low ? 90 : 240
  const TRAIL = 6
  const HOP_TRAIL = 9, MAXHOP = 3, HOP_DUR = 0.62
  const flows: Flow[] = []
  const hops: Hop[] = []

  // ---------- GL ----------
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'default' })
  renderer.setPixelRatio(DPR)
  renderer.setClearColor(0x000000, 0)
  const scene = new THREE.Scene()
  const camera = new THREE.Camera()

  const avoid = [new THREE.Vector4(-9, -9, -9, -9), new THREE.Vector4(-9, -9, -9, -9)]
  const uRes = { value: new THREE.Vector2(1, 1) }
  const uLight = { value: 0 }

  const NP = NEB.length + dust.length + grains.length + stars.length * 3 + 2 + MAXFLOW * TRAIL + MAXHOP * HOP_TRAIL
  const pPos = new Float32Array(NP * 3), pSize = new Float32Array(NP), pCol = new Float32Array(NP * 3), pHalo = new Float32Array(NP * 3), pA = new Float32Array(NP), pShape = new Float32Array(NP)
  const pGeo = new THREE.BufferGeometry()
  const attr = (a: Float32Array, n: number) => { const b = new THREE.BufferAttribute(a, n); b.setUsage(THREE.DynamicDrawUsage); return b }
  pGeo.setAttribute('position', attr(pPos, 3)); pGeo.setAttribute('aSize', attr(pSize, 1)); pGeo.setAttribute('aColor', attr(pCol, 3))
  pGeo.setAttribute('aHalo', attr(pHalo, 3)); pGeo.setAttribute('aAlpha', attr(pA, 1)); pGeo.setAttribute('aShape', attr(pShape, 1))
  const pMat = new THREE.ShaderMaterial({ vertexShader: POINT_VS, fragmentShader: POINT_FS, transparent: true, depthTest: false, depthWrite: false, uniforms: { uRes, uDpr: { value: DPR }, uAvoid: { value: avoid }, uLight } })
  const points = new THREE.Points(pGeo, pMat); points.frustumCulled = false; points.renderOrder = 3

  // lines: each edge is SEG anti-aliased quads, so colour and alpha can run as a gradient along it
  const SEG = 8
  const NQ = edgeList.length * SEG, NV = NQ * 4
  const lPos = new Float32Array(NV * 3), lCol = new Float32Array(NV * 3), lA = new Float32Array(NV), lAc = new Float32Array(NV), lHw = new Float32Array(NV)
  const lIdx = new Uint16Array(NQ * 6)
  for (let q = 0; q < NQ; q++) { const b = q * 4; lIdx.set([b, b + 1, b + 2, b, b + 2, b + 3], q * 6) }
  const lGeo = new THREE.BufferGeometry()
  lGeo.setIndex(new THREE.BufferAttribute(lIdx, 1))
  lGeo.setAttribute('position', attr(lPos, 3)); lGeo.setAttribute('aColor', attr(lCol, 3)); lGeo.setAttribute('aAlpha', attr(lA, 1))
  lGeo.setAttribute('aAcross', attr(lAc, 1)); lGeo.setAttribute('aHw', attr(lHw, 1))
  const lMat = new THREE.ShaderMaterial({ vertexShader: LINE_VS, fragmentShader: LINE_FS, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, uniforms: { uRes, uAvoid: { value: avoid } } })
  const lines = new THREE.Mesh(lGeo, lMat); lines.frustumCulled = false; lines.renderOrder = 2

  const gPos = new Float32Array(12)
  const gGeo = new THREE.BufferGeometry()
  gGeo.setAttribute('position', attr(gPos, 3)); gGeo.setIndex([0, 1, 2, 0, 2, 3])
  const gU = { uRes, uCenter: { value: new THREE.Vector2() }, uHalf: { value: new THREE.Vector2() }, uR: { value: 12 }, uEnergy: { value: 0 }, uColor: { value: new THREE.Color() } }
  const gMat = new THREE.ShaderMaterial({ vertexShader: GLOW_VS, fragmentShader: GLOW_FS, transparent: true, depthTest: false, depthWrite: false, uniforms: gU })
  const glow = new THREE.Mesh(gGeo, gMat); glow.frustumCulled = false; glow.renderOrder = 1; glow.visible = false
  scene.add(glow, lines, points)

  // ---------- palette ----------
  type Pal = { light: boolean; core: Record<Group, [number, number, number]>; halo: Record<Group, [number, number, number]>; trail: Record<Group, [number, number, number]>; dust: [number, number, number]; line: [number, number, number]; dim: [number, number, number]; lineA: number; dustA: number }
  let pal: Pal
  const readPalette = () => {
    const cs = getComputedStyle(document.documentElement)
    const v = (n: string) => parseColor(cs.getPropertyValue(n) || '#888')
    const paper = v('--paper'), ink = v('--ink'), ink2 = v('--ink-2'), ink3 = v('--ink-3'), marker = v('--marker'), link = v('--link'), rule = v('--rule')
    const light = paper[0] * 0.3 + paper[1] * 0.59 + paper[2] * 0.11 > 0.5
    pal = light
      ? { light, core: { alan: ink, ai: ink, mobile: link, edu: ink2 }, halo: { alan: mix3(marker, ink, 0.2), ai: mix3(marker, ink, 0.2), mobile: mix3(link, paper, 0.3), edu: mix3(rule, ink, 0.2) }, trail: { alan: mix3(marker, ink, 0.5), ai: mix3(marker, ink, 0.5), mobile: link, edu: ink2 }, dust: ink3, line: ink3, dim: ink3, lineA: 0.34, dustA: 0.55 }
      : { light, core: { alan: ink, ai: marker, mobile: link, edu: ink }, halo: { alan: marker, ai: marker, mobile: link, edu: ink2 }, trail: { alan: marker, ai: marker, mobile: link, edu: ink2 }, dust: ink2, line: ink2, dim: ink3, lineA: 0.24, dustA: 0.8 }
    uLight.value = light ? 1 : 0
    const blend = light ? THREE.NormalBlending : THREE.AdditiveBlending
    pMat.blending = blend; lMat.blending = blend; gMat.blending = blend
    pMat.needsUpdate = lMat.needsUpdate = gMat.needsUpdate = true
    gU.uColor.value.setRGB(...(light ? mix3(marker, ink, 0.25) : marker))
  }
  readPalette()

  // ---------- geometry of the page ----------
  let W = 1, H = 1, ax = 0, ay = 0, scl = 1, band = false, fadeA = 0, fadeB = 1, byN = 1, byP = 1, sizeK = 1, heroH = 1, skyMode = false
  const panel = { x: 0, y: 0, w: 0, h: 0, ok: false }
  const measurePanel = () => {
    // v4: the Ask panel lives far below the hero, so retrieval ignites stars without streaming comets
    if (skyMode) { panel.ok = false; return }
    const lr = layer.getBoundingClientRect()
    const el = hero.querySelector('.hero__demo .ad') ?? hero.querySelector('.hero__demo')
    if (!el) { panel.ok = false; return }
    const r = el.getBoundingClientRect()
    panel.x = r.left - lr.left; panel.y = r.top - lr.top; panel.w = r.width; panel.h = r.height; panel.ok = r.width > 0
  }
  const layout = () => {
    const hr = hero.getBoundingClientRect()
    const vw = document.documentElement.clientWidth
    const demo = hero.querySelector('.hero__demo')?.getBoundingClientRect()
    const text = hero.querySelector('.hero__text')?.getBoundingClientRect()
    const wasBand = band
    band = !demo || !text || demo.width < 2 || demo.top > text.top + 40 || vw <= 900
    skyMode = !band && !!hero.querySelector('.intro__sky')
    heroH = hr.height
    // band mode (single column): the sky is the open title area above the neutrality notice
    const amb = hero.querySelector('.ambox')?.getBoundingClientRect()
    const bandH = Math.max(110, Math.min(220, amb ? amb.top - hr.top : 150))
    const hTarget = band ? bandH + 40 : hr.height + 48
    for (const el of [layer, ui]) {
      el.style.left = `${-hr.left}px`
      el.style.width = `${vw}px`
      el.style.height = `${Math.round(hTarget)}px`
    }
    W = vw; H = Math.round(hTarget)
    sizeK = 1
    if (band) {
      ax = vw * (vw < 600 ? 0.76 : 0.8); ay = bandH * 0.46
      scl = Math.min(1, (ax - vw * 0.3) / 505)
      byN = (ay - 10) / 141; byP = (bandH - ay - 6) / 590
      fadeA = vw * 0.18; fadeB = vw * 0.5
    } else if (skyMode) {
      // v4: the whole right half is open sky; centre the constellation in it and let it fill the space
      const L = Math.max(text!.right + 30, demo!.left - 20), Rt = vw - 24
      const T = 18, B = hr.height - 66
      ax = (L + Rt) / 2 + 6; ay = (T + B) / 2
      scl = clamp(Math.min((Rt - L) / 2 / 300, (B - T) / 2 / 322), 0.78, 1.45)
      sizeK = 1.22 + 0.14 * clamp01((scl - 0.9) / 0.4)
      fadeA = text!.right - 30; fadeB = text!.right + 50
      const lg = o.legend.current
      if (lg) { lg.style.left = `${Math.round(Rt)}px`; lg.style.top = `${Math.round(hr.height - 18)}px` }
    } else {
      scl = Math.max(0.85, Math.min(1.25, vw / 1440))
      ax = Math.min(demo!.right - 70 * scl, vw - 190 * scl); ay = demo!.top - hr.top - 80
      fadeA = text!.right - 60; fadeB = text!.right + 90
    }
    layer.style.setProperty('--sm-fade-a', `${Math.round(fadeA)}px`)
    layer.style.setProperty('--sm-fade-b', `${Math.round(fadeB)}px`)
    layer.classList.toggle('is-band', band)
    if (band !== wasBand || !laidOut) o.onBand(band)
    laidOut = true
    renderer.setSize(W, H, false)
    uRes.value.set(W, H)
    // text that must stay crisp even where stars pass behind it
    const rel = (sel: string, i: number, pad: number) => {
      const el = hero.querySelector(sel)
      if (!el) { avoid[i].set(-9, -9, -9, -9); return }
      const r = el.getBoundingClientRect()
      avoid[i].set(r.left - pad, r.top - hr.top - pad, r.right + pad, r.bottom - hr.top + pad)
    }
    rel('.compile', 0, 6); rel('.page-title', 1, 4)
    measurePanel()
  }
  let laidOut = false

  // ---------- state ----------
  const T0 = performance.now()
  const introDur = reduce ? 0 : 1.75
  let now = 0, last = 0
  let yaw = 0, pitch = 0, pYaw = 0, pPitch = 0, tYaw = 0, tPitch = 0
  // user rotation (drag), its velocity, and the idle drift clock
  let uYaw = 0, uPitch = 0, vYaw = 0, vPitch = 0, releasedAt = -99, driftT = 0, driftK = 1
  let dimAt = -99, glowE = 0, hoverI = -1, selI = -1, lensF: Lens | null = null, lensP: Lens | null = null, lastInput = performance.now()
  let inView = true, visible = document.visibilityState === 'visible'
  let raf = 0, timer = 0, disposed = false
  const stats = { n: 0, ms: 0 }
  const drag = { id: -1, active: false, x: 0, y: 0, lx: 0, ly: 0, lt: 0, touch: false, dragged: false }

  const wLayout = (st: Star): [number, number, number] => {
    if (band) { const h = st.band; return [h[0] * scl, h[1] < 0 ? h[1] * byN : h[1] * byP, h[2] * scl] }
    const h = skyMode ? st.sky : st.band
    return [h[0] * scl, h[1] * scl, h[2] * scl]
  }

  const F = 900
  const project = (x: number, y: number, z: number, out: number[]) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy
    const y1 = y * cp - z1 * sp, z2 = y * sp + z1 * cp
    const s = F / Math.max(120, F + z2)
    out[0] = ax + x1 * s; out[1] = ay + y1 * s; out[2] = s
  }

  const settling = () => Math.abs(vYaw) > 1e-3 || Math.abs(vPitch) > 1e-3 || (now - releasedAt > 3.2 && (Math.abs(uYaw) > 2e-3 || Math.abs(uPitch) > 2e-3))
  const busy = () => {
    if (reduce) return false
    if (now < introDur + 0.2) return true
    if (drag.active || settling() || hops.length) return true
    if (flows.length || glowE > 0.03) return true
    if (now - dimAt < 1.6) return true
    if (Math.abs(pYaw - tYaw) > 2e-4 || Math.abs(pPitch - tPitch) > 2e-4) return true
    // ignition rises and rings run at full rate; the slow fade afterwards is fine at the ambient rate
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i]
      if (now - st.ignAt < 1.2 || Math.abs(st.hover - (i === hoverI ? 1 : 0)) > 0.01 || Math.abs(st.sel - (i === selI ? 1 : 0)) > 0.01 || Math.abs(st.em - st.emT) > 0.01) return true
    }
    for (let e = 0; e < edgeList.length; e++) if (Math.abs(edgeEm[e] - edgeEmT[e]) > 0.01) return true
    return false
  }
  const ambient = () => !reduce && performance.now() - lastInput < 24000
  const schedule = () => {
    if (raf || timer || disposed || !inView || !visible) return
    if (busy()) raf = requestAnimationFrame(frame)
    else if (ambient()) timer = window.setTimeout(() => { timer = 0; raf = requestAnimationFrame(frame) }, 1000 / 22)
  }
  const kick = () => { if (timer) { clearTimeout(timer); timer = 0 } schedule() }

  /** who is lit: a hovered star beats the pinned one, a star beats a constellation lens */
  const refocus = () => {
    const f = hoverI >= 0 ? hoverI : selI
    const g = lensP ?? lensF
    if (f >= 0) {
      for (let i = 0; i < stars.length; i++) stars[i].emT = -1
      stars[f].emT = 1
      for (const n of adj[f]) stars[n].emT = 0.75
      edgeList.forEach(([a, b], e) => { edgeEmT[e] = a === f || b === f ? 1 : -1 })
    } else if (g) {
      for (const st of stars) st.emT = st.group === g ? 0.6 : st.group === 'alan' ? 0 : -1
      edgeList.forEach(([a, b], e) => {
        const ga = stars[a].group, gb = stars[b].group
        edgeEmT[e] = (ga === g || gb === g) && (ga === g || ga === 'alan') && (gb === g || gb === 'alan') ? 0.7 : -1
      })
    } else {
      for (const st of stars) st.emT = 0
      edgeEmT.fill(0)
    }
    if (reduce) { for (const st of stars) st.em = st.emT; edgeEm.set(edgeEmT) }
  }

  const tmp = [0, 0, 0]
  const ignLevel = (st: { ignLevel?: number; ignAt: number }, lvl: number) => {
    if (st.ignAt < -50) return 0
    const age = now - st.ignAt
    if (age < 0) return 0
    if (reduce) return lvl
    const rise = clamp01(age / 0.22)
    return lvl * rise * (age < 2.8 ? 1 : Math.exp(-(age - 2.8) / 1.1))
  }
  const emMul = (em: number) => (em >= 0 ? 1 + 0.55 * em : 1 + 0.7 * em)

  function frame(ts: number) {
    raf = 0
    if (disposed) return
    const c0 = performance.now()
    const tNow = reduce ? 99 : (ts - T0) / 1000
    const dt = Math.min(0.1, Math.max(0, tNow - last)); last = tNow; now = tNow
    if (flows.length) measurePanel()

    // camera: user rotation (with inertia and a slow return home), idle drift, pointer parallax
    const ease = 1 - Math.pow(0.001, dt)
    pYaw += (tYaw - pYaw) * ease; pPitch += (tPitch - pPitch) * ease
    if (!reduce && !drag.active) {
      uYaw += vYaw * dt; uPitch += vPitch * dt
      const fr = Math.exp(-dt * 2.8)
      vYaw *= fr; vPitch *= fr
      if (Math.abs(vYaw) < 1e-3) vYaw = 0
      if (Math.abs(vPitch) < 1e-3) vPitch = 0
      // pitch past the soft limit springs back; the whole rotation eases home a few seconds after release
      if (Math.abs(uPitch) > 0.42) uPitch += (Math.sign(uPitch) * 0.42 - uPitch) * (1 - Math.exp(-dt * 6))
      if (now - releasedAt > 3.2 && !vYaw) {
        const k = 1 - Math.exp(-dt * 1.3)
        uYaw += (0 - uYaw) * k; uPitch += (0 - uPitch) * k
        if (Math.abs(uYaw) < 2e-3) uYaw = 0
        if (Math.abs(uPitch) < 2e-3) uPitch = 0
      }
    }
    // the drift pauses while someone is looking closely (hover, card, drag) and resumes gently
    const still = drag.active || selI >= 0 || hoverI >= 0
    driftK += ((still ? 0 : 1) - driftK) * (1 - Math.exp(-dt * 2.5))
    if (!reduce) driftT += dt * driftK
    const t = reduce ? 0 : now
    const dT = reduce ? 0 : driftT
    yaw = uYaw + 0.17 * Math.sin((dT * Math.PI * 2) / 46) + pYaw
    pitch = clamp(uPitch + 0.07 * Math.sin((dT * Math.PI * 2) / 61) + pPitch, -0.62, 0.62)
    const dim = reduce ? 1 : 1 - 0.6 * (now - dimAt < 0.18 ? (now - dimAt) / 0.18 : now - dimAt < 1.6 ? Math.exp(-(now - dimAt - 0.18) / 0.45) : 0)
    const kEm = reduce ? 1 : 1 - Math.pow(0.002, dt)
    for (const st of stars) st.em += (st.emT - st.em) * kEm
    for (let e = 0; e < edgeList.length; e++) edgeEm[e] += (edgeEmT[e] - edgeEm[e]) * kEm

    let n = 0
    const put = (x: number, y: number, size: number, col: number[], halo: number[], a: number, shape: number) => {
      if (n >= NP) return
      const j = n * 3
      pPos[j] = x; pPos[j + 1] = y; pPos[j + 2] = 0
      pCol[j] = col[0]; pCol[j + 1] = col[1]; pCol[j + 2] = col[2]
      pHalo[j] = halo[0]; pHalo[j + 1] = halo[1]; pHalo[j + 2] = halo[2]
      pSize[n] = size; pA[n] = a; pShape[n] = shape; n++
    }
    const anyFocus = stars.some((st) => st.em < -0.02)

    // background dust (the whole memory, faint)
    const x0 = band ? -ax : fadeA - 140 - ax, x1 = W - ax + 40
    for (const d of dust) {
      const p = reduce ? 1 : clamp01((now - d.delay) / 1.1)
      if (p <= 0) continue
      const hx = x0 + d.u * (x1 - x0), hy = -ay + d.v * H, hz = d.w * 700
      const e = easeOutExpo(p)
      project(hx * (1.25 - 0.25 * e), hy * (1.25 - 0.25 * e), hz, tmp)
      const tw = 0.62 + 0.38 * Math.sin(t * 0.9 + d.phase)
      put(tmp[0], tmp[1], d.size * tmp[2], pal.dust, pal.dust, pal.dustA * 0.5 * tw * e * dim * Math.min(1, tmp[2] * tmp[2]) * (anyFocus ? 0.7 : 1), 2)
    }

    // nebulae: one soft cloud per constellation, brighter when that constellation is in focus
    for (const g of NEB) {
      let sx = 0, sy = 0, c = 0, em = 0
      for (const st of stars) if (st.group === g && st.vis > 0) { sx += st.sx; sy += st.sy; em += st.em; c++ }
      if (!c) continue
      em /= c
      const col = g === 'edu' ? pal.dust : pal.halo[g]
      const a = (pal.light ? 0.07 : 0.085) * (g === 'alan' ? 1.4 : 1) * dim * clamp01(now / 1.4 + (reduce ? 1 : 0)) * (em >= 0 ? 1 + 0.9 * em : 1 + 0.5 * em)
      put(sx / c, sy / c, (g === 'alan' ? 200 : 340) * (band ? 0.55 : scl), col, col, a, 2)
    }

    // stars (projected first, drawn after the blooms so the cores sit on top)
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i]
      const p = reduce ? 1 : clamp01((now - st.delay) / 1.25)
      const e = easeOutExpo(p)
      const h = wLayout(st)
      const sc = st.scatter
      project(sc[0] + (h[0] - sc[0]) * e, sc[1] + (h[1] - sc[1]) * e, sc[2] + (h[2] - sc[2]) * e, tmp)
      st.sx = tmp[0]; st.sy = tmp[1]; st.ss = tmp[2]; st.vis = clamp01(p * 2.2)
      st.ign = ignLevel(st, st.ignLevel)
      const kh = reduce ? 1 : 1 - Math.pow(0.0005, dt)
      st.hover += ((i === hoverI ? 1 : 0) - st.hover) * kh
      st.sel += ((i === selI ? 1 : 0) - st.sel) * kh
    }
    const starSize = (st: Star) => {
      // depth of field: farther stars read smaller and softer
      const df = clamp01((st.ss - 0.8) / 0.4)
      return st.size * sizeK * (band ? 0.8 : 1) * st.ss * (0.9 + 0.2 * df) * (1 + st.ign * 0.8 + Math.max(st.hover, st.sel) * 0.4 + Math.max(0, st.em) * 0.12 - Math.max(0, -st.em) * 0.12)
    }
    // bloom behind lit stars (hovered, pinned, neighbours, ignited)
    for (const st of stars) {
      const b = Math.max(st.hover, st.sel, Math.max(0, st.em) * 0.55, st.ign * 0.7)
      if (b < 0.02 || st.vis <= 0) continue
      put(st.sx, st.sy, starSize(st) * (2.4 + b * 0.8), pal.halo[st.group], pal.halo[st.group], b * (pal.light ? 0.2 : 0.3) * st.vis, 2)
    }
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i]
      const tw = st.group === 'alan' ? 1 : 0.84 + 0.16 * Math.sin(t * 1.3 + st.phase) * (0.7 + 0.3 * Math.sin(t * 0.37 + st.phase * 2))
      const df = clamp01((st.ss - 0.8) / 0.4)
      const base = (st.group === 'alan' ? 1 : 0.72) * (band ? 0.85 : 1) * (pal.light ? 1.25 : 1)
      const size = starSize(st)
      const a = Math.min(1.5, base * tw * st.vis * dim * emMul(st.em) * (1 + st.ign * 1.1 + Math.max(st.hover, st.sel) * 0.6) * (0.5 + 0.5 * df))
      put(st.sx, st.sy, size, pal.core[st.group], pal.halo[st.group], a, st.group === 'alan' || MAJOR.has(st.id) ? 3 : 0)
      // ignition ring
      const age = now - st.ignAt
      if (!reduce && st.ignLevel > 0 && age > 0 && age < 1.1) {
        const k = age / 1.1
        put(st.sx, st.sy, size * (1.2 + 3.2 * easeOutExpo(k)), pal.halo[st.group], pal.halo[st.group], (1 - k) * 0.7 * st.ignLevel, 1)
      }
    }
    // the pinned star wears a slow, breathing ring
    if (selI >= 0) {
      const st = stars[selI]
      const br = reduce ? 1 : 0.85 + 0.15 * Math.sin(t * 2.1)
      const r = Math.max(26, starSize(st) * 0.75) * (1.05 + 0.08 * (1 - st.sel)) * (reduce ? 1 : 0.97 + 0.03 * Math.sin(t * 2.1))
      put(st.sx, st.sy, r, pal.halo[st.group], pal.halo[st.group], 0.75 * st.sel * br * st.vis, 1)
    }
    // Alan's abstention ring: an honest "nothing" wave, grey, no flow
    if (!reduce && now - dimAt < 1.5) {
      const k = (now - dimAt) / 1.5, al = stars[idx.get('alan') ?? 0]
      put(al.sx, al.sy, 30 + 260 * easeOutExpo(k), pal.dim, pal.dim, (1 - k) * 0.5, 1)
    }

    // fact dust orbiting its entities
    for (const g of grains) {
      const st = stars[g.star]
      const a = g.phase + t * g.speed
      const r = g.r * (band ? 0.7 : scl) * st.ss
      const ox = Math.cos(a) * r, oy = Math.sin(a) * r * (0.45 + 0.3 * Math.sin(g.tilt))
      g.sx = st.sx + ox; g.sy = st.sy + oy
      g.ign = ignLevel(g, 1)
      const col = g.ign > 0.01 ? pal.trail[st.group] : pal.dust
      put(g.sx, g.sy, g.size * (1 + g.ign * 1.4), col, col, (0.5 + g.ign * 0.9) * st.vis * dim * (st.em < 0 ? 1 + 0.6 * st.em : 1), 2)
    }

    // retrieval flow: comets along curved paths into the Ask panel (v3 layout only)
    for (let f = flows.length - 1; f >= 0; f--) {
      const fl = flows[f]
      const k = (now - fl.t0) / fl.dur
      if (k >= 1) { glowE = Math.min(1, glowE + 0.06); flows.splice(f, 1); continue }
      if (k < 0) continue
      const src = stars[fl.from]
      const sx = fl.grain >= 0 ? grains[fl.grain].sx : src.sx, sy = fl.grain >= 0 ? grains[fl.grain].sy : src.sy
      const dx = fl.tx - sx, dy = fl.ty - sy
      const cx = fl.mode === 0 ? fl.tx + fl.jx : fl.mode === 1 ? sx + fl.jx : sx + dx * 0.5 - dy * fl.bend
      const cy = fl.mode === 0 ? sy + fl.jy : fl.mode === 1 ? fl.ty + fl.jy : sy + dy * 0.5 + dx * fl.bend
      for (let q = 0; q < TRAIL; q++) {
        const u = easeInOut(clamp01(k - q * 0.028))
        const iu = 1 - u
        const px = iu * iu * sx + 2 * iu * u * cx + u * u * fl.tx
        const py = iu * iu * sy + 2 * iu * u * cy + u * u * fl.ty
        const fade = Math.min(1, k * 6) * (1 - q / TRAIL)
        put(px, py, fl.size * (1 - q * 0.13), q > 0 ? pal.trail[src.group] : pal.light ? pal.core[src.group] : pal.core.alan, q > 0 ? pal.trail[src.group] : pal.halo[src.group], fade * (q === 0 ? 1 : 0.8), q === 0 ? 0 : 2)
      }
    }
    glowE *= Math.exp(-dt * 1.4)
    if (reduce) glowE = 0

    // hops: a small comet flies from the previous star to the one picked from the card's chips
    for (let h = hops.length - 1; h >= 0; h--) {
      const hp = hops[h]
      const k = (now - hp.t0) / HOP_DUR
      if (k >= 1.25) { hops.splice(h, 1); continue }
      const A = stars[hp.a], B = stars[hp.b]
      const dx = B.sx - A.sx, dy = B.sy - A.sy
      const cx = A.sx + dx * 0.5 - dy * 0.18, cy = A.sy + dy * 0.5 + dx * 0.18
      for (let q = 0; q < HOP_TRAIL; q++) {
        const u = easeInOut(clamp01(k - q * 0.035))
        if (u <= 0) continue
        const iu = 1 - u
        const px = iu * iu * A.sx + 2 * iu * u * cx + u * u * B.sx
        const py = iu * iu * A.sy + 2 * iu * u * cy + u * u * B.sy
        const fade = clamp01(k * 8) * (1 - q / HOP_TRAIL) * (k > 1 ? clamp01((1.25 - k) / 0.25) : 1)
        put(px, py, (q === 0 ? 11 : 8) * (1 - q * 0.07), q === 0 ? pal.core[B.group] : pal.trail[B.group], pal.halo[B.group], fade * (q === 0 ? 1 : 0.7), q === 0 ? 0 : 2)
      }
    }

    // constellation lines, drawn in during the intro, with a gradient from each end
    for (let e = 0; e < edgeList.length; e++) {
      const [ia, ib] = edgeList[e]
      const A = stars[ia], B = stars[ib]
      const p = reduce ? 1 : easeOutExpo(clamp01((now - 0.75 - e * 0.018) / 0.8))
      const lit = Math.max(Math.min(A.ign, B.ign), Math.max(0, edgeEm[e]))
      const same = A.group === B.group || A.group === 'alan' || B.group === 'alan'
      const km = same ? clamp01(0.45 + 0.55 * lit) : clamp01(0.15 + 0.85 * lit)
      const cA = mix3(pal.line, pal.halo[A.group === 'alan' ? B.group : A.group], km)
      const cB = mix3(pal.line, pal.halo[B.group === 'alan' ? A.group : B.group], km)
      const base = pal.lineA * dim * (band ? 0.8 : 1) * (edgeEm[e] >= 0 ? 1 + 1.9 * edgeEm[e] : 1 + 0.72 * edgeEm[e]) * (1 + 1.6 * Math.min(A.ign, B.ign))
      // each end is as bright as its star's depth; the middle dips so the lines read as light, not wire
      const aA = base * A.vis * (0.6 + 0.4 * clamp01((A.ss - 0.8) / 0.4)) * (1 + 0.5 * A.sel)
      const aB = base * B.vis * (0.6 + 0.4 * clamp01((B.ss - 0.8) / 0.4)) * (1 + 0.5 * B.sel)
      const dx = (B.sx - A.sx) * p, dy = (B.sy - A.sy) * p
      const len = Math.hypot(dx, dy) || 1
      const hw = 0.5 + 0.45 * Math.max(0, edgeEm[e]) + 0.3 * Math.min(A.ign, B.ign)
      const ext = hw + 1
      const nx = (-dy / len) * ext, ny = (dx / len) * ext
      for (let sgi = 0; sgi < SEG; sgi++) {
        const q = e * SEG + sgi
        for (let c = 0; c < 2; c++) {
          const u = (sgi + c) / SEG
          const x = A.sx + dx * u, y = A.sy + dy * u
          const uu = u * p
          const al = (aA + (aB - aA) * uu) * (0.5 + 0.5 * Math.pow(Math.abs(2 * uu - 1), 1.3)) * (c === 1 && sgi === SEG - 1 ? 0.4 + 0.6 * p : 1)
          const cr = cA[0] + (cB[0] - cA[0]) * uu, cg = cA[1] + (cB[1] - cA[1]) * uu, cbl = cA[2] + (cB[2] - cA[2]) * uu
          // two vertices per end: +side then -side (the second end is written in reverse so the quad winds)
          for (let sd = 0; sd < 2; sd++) {
            const side = c === 0 ? (sd === 0 ? 1 : -1) : (sd === 0 ? -1 : 1)
            const v = q * 4 + c * 2 + sd
            lPos[v * 3] = x + nx * side; lPos[v * 3 + 1] = y + ny * side; lPos[v * 3 + 2] = 0
            lCol[v * 3] = cr; lCol[v * 3 + 1] = cg; lCol[v * 3 + 2] = cbl
            lA[v] = al; lAc[v] = side * ext; lHw[v] = hw
          }
        }
      }
    }

    pGeo.setDrawRange(0, n)
    for (const k of ['position', 'aSize', 'aColor', 'aHalo', 'aAlpha', 'aShape']) (pGeo.getAttribute(k) as ThreeNS.BufferAttribute).needsUpdate = true
    for (const k of ['position', 'aColor', 'aAlpha', 'aAcross', 'aHw']) (lGeo.getAttribute(k) as ThreeNS.BufferAttribute).needsUpdate = true

    glow.visible = panel.ok && glowE > 0.004 && !band
    if (glow.visible) {
      const pad = 90
      gPos.set([panel.x - pad, panel.y - pad, 0, panel.x + panel.w + pad, panel.y - pad, 0, panel.x + panel.w + pad, panel.y + panel.h + pad, 0, panel.x - pad, panel.y + panel.h + pad, 0])
      ;(gGeo.getAttribute('position') as ThreeNS.BufferAttribute).needsUpdate = true
      gU.uCenter.value.set(panel.x + panel.w / 2, panel.y + panel.h / 2); gU.uHalf.value.set(panel.w / 2, panel.h / 2)
      gU.uEnergy.value = Math.min(1, glowE * (pal.light ? 1.1 : 1.6))
    }

    renderer.render(scene, camera)
    positionTip()
    positionCard()
    stats.n++; stats.ms += performance.now() - c0
    if (import.meta.env.DEV) (window as unknown as { __starmap: unknown }).__starmap = { frames: stats.n, avgMs: +(stats.ms / stats.n).toFixed(3), points: n, flows: flows.length, glow: +glowE.toFixed(3), sel: selI, hover: hoverI, yaw: +yaw.toFixed(3), stars: stars.map((st) => [st.id, Math.round(st.sx), Math.round(st.sy)]) }
    schedule()
  }

  const positionTip = () => {
    const el = o.tip.current
    if (!el || hoverI < 0) return
    const st = stars[hoverI]
    const x = Math.round(Math.max(8, Math.min(W - 8, st.sx))), y = Math.round(st.sy - 14 - st.size * st.ss * 0.14)
    const flip = x > W - 200
    el.style.transform = `translate(${x}px, ${y}px) translate(${flip ? '-100%' : '-50%'}, -100%)`
  }

  // the card's size is cached by a ResizeObserver so the loop never reads layout
  const cardSize = { w: 300, h: 230 }
  let cardTf = ''
  const cro = new ResizeObserver(([en]) => {
    const b = en.borderBoxSize?.[0]
    cardSize.w = b ? b.inlineSize : en.contentRect.width; cardSize.h = b ? b.blockSize : en.contentRect.height
    render1()
  })
  if (o.card.current) cro.observe(o.card.current)
  const positionCard = () => {
    const el = o.card.current
    if (!el || selI < 0) return
    const st = stars[selI]
    let x = st.sx, y = st.sy
    const hp = hops.find((h) => h.b === selI)
    if (hp && !reduce) {
      const k = easeInOut(clamp01((now - hp.t0) / HOP_DUR)), A = stars[hp.a]
      x = A.sx + (x - A.sx) * k; y = A.sy + (y - A.sy) * k
    }
    const cw = cardSize.w || 300, ch = cardSize.h || 230, pad = 12
    const r = Math.max(24, st.size * sizeK * st.ss * 0.32) + 16
    const floor = band ? 8 : 12, ceil = (band ? H + 420 : heroH) - ch - 8
    // right of the star, else left (while staying in the sky), else below it, else above it
    const skyL = band ? pad : fadeB - 10
    let left: number, top: number
    if (x + r + cw <= W - pad) { left = x + r; top = y - Math.min(56, ch * 0.3) }
    else if (x - r - cw >= skyL) { left = x - r - cw; top = y - Math.min(56, ch * 0.3) }
    else {
      left = clamp(x - cw * 0.5, Math.min(skyL, W - pad - cw), W - pad - cw)
      top = y + r * 0.8 + ch <= ceil + 8 || band ? y + r * 0.8 : y - r * 0.8 - ch
    }
    top = clamp(top, floor, Math.max(floor, ceil))
    const tf = `translate3d(${Math.round(left)}px, ${Math.round(top)}px, 0)`
    if (tf !== cardTf) { el.style.transform = tf; cardTf = tf }
    el.style.setProperty('--sm-origin', `${Math.round(clamp(x - left, 0, cw))}px ${Math.round(clamp(y - top, 0, ch))}px`)
  }

  // ---------- retrieval ----------
  const onRetrieve = (ev: Event) => {
    const d = ((ev as CustomEvent).detail ?? {}) as Retrieve
    lastInput = performance.now()
    const fids = d.factIds ?? [], eids = d.entityIds ?? []
    if (!reduce) now = (performance.now() - T0) / 1000
    if (d.abstained || (!fids.length && !eids.length)) {
      dimAt = now
      for (const st of stars) { st.ignLevel = 0; st.ignAt = -99 }
      for (const g of grains) g.ignAt = -99
      if (reduce) render1()
      kick(); return
    }
    const sc = d.scores ?? []
    const max = Math.max(1e-6, ...sc.filter((x) => Number.isFinite(x)))
    const level = new Map<string, number>()
    fids.forEach((id, i) => {
      const v = Number.isFinite(sc[i]) ? clamp01(sc[i] / max) : 1
      const f = facts.find((x) => x.id === id)
      f?.entities.forEach((e) => level.set(e, Math.max(level.get(e) ?? 0, v)))
    })
    // entityIds may just restate the facts' entities; they only add stars the facts did not reach
    eids.forEach((e) => { if (!level.has(e)) level.set(e, 0.6) })
    if (level.has('alan')) level.set('alan', (level.get('alan') ?? 0) * 0.45)
    const tn = now
    for (const st of stars) { st.ignLevel = 0; st.ignAt = -99 }
    stars.forEach((st, i) => {
      const lv = level.get(st.id)
      if (!lv) return
      st.ignLevel = 0.35 + 0.65 * lv
      st.ignAt = tn + i * 0.004
    })
    const factSet = new Set(fids)
    grains.forEach((g) => { g.ignAt = factSet.has(g.fact) ? tn + 0.1 : -99 })
    if (reduce) { render1(); return }
    // the flow
    measurePanel()
    if (panel.ok) {
      // keep a little of the previous stream in flight rather than cutting it off
      if (flows.length > MAXFLOW / 3) flows.splice(0, flows.length - Math.floor(MAXFLOW / 3))
      const budget = MAXFLOW
      const lit = stars.map((st, i) => [i, st.ignLevel] as const).filter(([, l]) => l > 0).sort((a, b) => b[1] - a[1])
      const per = (l: number) => Math.round((low ? 3 : 6) + (low ? 6 : 16) * l)
      const spawn = (from: number, grain: number, l: number, n: number, bendSign: number) => {
        const st = stars[from]
        const px1 = panel.x + panel.w, py1 = panel.y + panel.h
        const mode = band ? 2 : st.sy < panel.y ? 0 : st.sx > px1 ? 1 : 2
        for (let k = 0; k < n && flows.length < budget; k++) {
          let tx: number, ty: number
          if (band) { tx = panel.x + panel.w * (0.12 + R() * 0.76); ty = H + 30 }
          else if (mode === 0) { tx = panel.x + panel.w * (0.5 + R() * 0.46); ty = panel.y + 10 + R() * 50 }
          else if (mode === 1) { tx = px1 - 8 - R() * 40; ty = Math.max(panel.y + 24, Math.min(py1 - 24, st.sy + (R() - 0.5) * 220)) }
          else { tx = panel.x + panel.w * (0.2 + R() * 0.6); ty = panel.y + panel.h * (0.1 + R() * 0.3) }
          flows.push({ from, grain, t0: tn + 0.28 + k * 0.075 + R() * 0.45, dur: 1.2 + R() * 0.7, bend: bendSign * (0.16 + R() * 0.16), tx, ty, size: (7 + l * 6) * (band ? 0.75 : 1), mode, jx: (R() - 0.5) * 70, jy: (R() - 0.3) * 40 })
        }
      }
      for (const [i, l] of lit) spawn(i, -1, l, per(l), stars[i].sx > panel.x + panel.w * 0.5 ? -1 : 1)
      grains.forEach((g, gi) => { if (factSet.has(g.fact)) spawn(g.star, gi, 0.6, low ? 1 : 2, R() < 0.5 ? -1 : 1) })
    }
    kick()
  }

  // ---------- pointer: hover, click-to-pin, drag-to-rotate, parallax (the canvas never takes pointer events) ----------
  const BLOCK = 'a,button,input,textarea,select,label,summary,[role=button],[role=region],[role=dialog],[tabindex],p,dl,h1,h2,h3,img,blockquote,.ambox,.hero__demo:not(.intro__sky),.btn,.menu,.intro__photo,.compile,.toc,.topbar,.toc-bar,.preview,.sm-card,.sm-legend'
  const allowed = (el: Element | null) => !!el && !el.closest(BLOCK) && !!el.closest('.hero, .article, .page, main, body')
  const toLayer = (cx: number, cy: number) => { const lr = layer.getBoundingClientRect(); return [cx - lr.left, cy - lr.top] }
  const inSky = (x: number, y: number) => x >= 0 && y >= 0 && x <= W && y <= H && clamp01((x - fadeA) / Math.max(1, fadeB - fadeA)) >= 0.5
  const pick = (cx: number, cy: number, target: EventTarget | null, touch = false) => {
    if (!(target instanceof Element) || !allowed(target)) return -1
    const [x, y] = toLayer(cx, cy)
    if (!inSky(x, y)) return -1
    let best = -1, bd = Infinity
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i]
      if (st.vis < 0.5) continue
      const r = Math.max(touch ? 22 : 15, st.size * sizeK * st.ss * 0.5)
      const d = Math.hypot(st.sx - x, st.sy - y)
      // nearer stars win ties, so the one in front is the one you get
      const score = d - st.ss * 4
      if (d < r && score < bd) { bd = score; best = i }
    }
    return best
  }
  const htmlCls = (c: string, on: boolean) => { if (document.documentElement.classList.contains(c) !== on) document.documentElement.classList.toggle(c, on) }
  const setHover = (i: number) => {
    if (i === hoverI) return
    hoverI = i
    o.onHover(i)
    htmlCls('sm-pointer', i >= 0)
    refocus()
    if (reduce) render1()
    kick()
  }
  const select = (i: number, hop = false) => {
    if (i === selI) return
    if (hop && selI >= 0 && i >= 0 && !reduce) {
      if (hops.length >= MAXHOP) hops.shift()
      hops.push({ a: selI, b: i, t0: (performance.now() - T0) / 1000 })
    }
    selI = i
    lastInput = performance.now()
    o.onSelect(i)
    refocus()
    render1(); kick()
  }
  const setLens = (g: Lens | null, mode: 'focus' | 'preview') => {
    if (mode === 'focus') lensF = g; else lensP = g
    lastInput = performance.now()
    refocus()
    render1(); kick()
  }

  const onDown = (e: PointerEvent) => {
    if (!inView || e.button > 0 || !(e.target instanceof Element) || !allowed(e.target)) return
    const [x, y] = toLayer(e.clientX, e.clientY)
    if (!inSky(x, y)) return
    drag.id = e.pointerId; drag.active = false; drag.dragged = false
    drag.x = e.clientX; drag.y = e.clientY; drag.lx = e.clientX; drag.lt = performance.now()
    drag.touch = e.pointerType !== 'mouse'
    vYaw = 0; vPitch = 0
    if (!drag.touch) htmlCls('sm-pressing', true)
  }
  const endDrag = () => {
    if (drag.id < 0) return
    if (drag.active) {
      releasedAt = (performance.now() - T0) / 1000
      if (reduce || performance.now() - drag.lt > 90) { vYaw = 0; vPitch = 0 }
      uYaw = Math.atan2(Math.sin(uYaw), Math.cos(uYaw))
      htmlCls('sm-grabbing', false)
    }
    drag.id = -1; drag.active = false
    htmlCls('sm-pressing', false)
    kick()
  }
  const onMove = (e: PointerEvent) => {
    if (!inView) return
    lastInput = performance.now()
    if (drag.id === e.pointerId) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y
      if (!drag.active) {
        // touch: only a clearly sideways swipe turns the sky; vertical swipes stay page scrolls
        const go = drag.touch ? Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2 : Math.hypot(dx, dy) > 4
        if (drag.touch && !go && Math.abs(dy) > 10) { drag.id = -1; return }
        if (go) {
          drag.active = true; drag.dragged = true
          drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = performance.now()
          htmlCls('sm-grabbing', true)
          setHover(-1)
        }
      }
      if (drag.active) {
        const tnow = performance.now()
        const mx = e.clientX - drag.lx, my = e.clientY - drag.ly
        const dts = Math.max(1, tnow - drag.lt) / 1000
        const dyaw = mx * 0.005, dpitch = drag.touch ? 0 : -my * 0.0036
        uYaw += dyaw
        // rubber band past the soft pitch limit
        const over = Math.max(0, Math.abs(uPitch) - 0.42)
        uPitch = clamp(uPitch + dpitch * (over > 0 && Math.sign(dpitch) === Math.sign(uPitch) ? 0.35 : 1), -0.6, 0.6)
        const iy = dyaw / dts, ip = dpitch / dts
        vYaw = clamp(vYaw * 0.6 + iy * 0.4, -5, 5); vPitch = clamp(vPitch * 0.6 + ip * 0.4, -3, 3)
        drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = tnow
        if (reduce) render1()
        kick()
        return
      }
    }
    if (e.pointerType === 'mouse' && drag.id < 0) {
      tYaw = ((e.clientX / window.innerWidth) - 0.5) * 0.14
      tPitch = ((e.clientY / window.innerHeight) - 0.5) * -0.08
      const i = pick(e.clientX, e.clientY, e.target)
      setHover(i)
      const [x, y] = toLayer(e.clientX, e.clientY)
      htmlCls('sm-grab', i < 0 && e.target instanceof Element && allowed(e.target) && inSky(x, y))
    }
    kick()
  }
  const onUp = (e: PointerEvent) => { if (e.pointerId === drag.id) endDrag() }
  const onSelectStart = (e: Event) => { if (drag.id >= 0 && !drag.touch) e.preventDefault() }
  const onClick = (e: MouseEvent) => {
    if (drag.dragged) { drag.dragged = false; return }
    const target = e.target instanceof Element ? e.target : null
    // composedPath survives React re-rendering the card (a chip click replaces the chip it came from)
    if (!target?.isConnected || e.composedPath().some((n) => n instanceof Element && n.matches('.sm-card,.sm-legend,.sm-kbd'))) return
    const i = pick(e.clientX, e.clientY, target, e instanceof PointerEvent ? e.pointerType !== 'mouse' : false)
    if (i >= 0) { select(i, selI >= 0); return }
    // anywhere else (empty sky, the page) puts the card away
    if (selI >= 0) select(-1)
  }
  const onWake = () => { lastInput = performance.now(); kick() }
  const onVis = () => { visible = document.visibilityState === 'visible'; if (visible) kick() }

  const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (inView) kick() }, { threshold: 0 })
  io.observe(layer)
  const ro = new ResizeObserver(() => { layout(); render1() })
  ro.observe(hero)
  const mo = new MutationObserver(() => { readPalette(); render1() })
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  const mq = matchMedia('(prefers-color-scheme: dark)')
  const onScheme = () => { readPalette(); render1() }
  mq.addEventListener('change', onScheme)
  window.addEventListener('atlas:retrieve', onRetrieve)
  window.addEventListener('pointerdown', onDown, { passive: true })
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('pointerup', onUp, { passive: true })
  window.addEventListener('pointercancel', onUp, { passive: true })
  window.addEventListener('blur', endDrag)
  document.addEventListener('selectstart', onSelectStart)
  window.addEventListener('click', onClick)
  window.addEventListener('scroll', onWake, { passive: true })
  window.addEventListener('keydown', onWake)
  const onResize = () => { layout(); render1() }
  window.addEventListener('resize', onResize)
  document.addEventListener('visibilitychange', onVis)

  function render1() { if (raf || disposed) return; raf = requestAnimationFrame(frame) }

  layout()
  refocus()
  render1()

  return {
    setHover,
    select,
    setLens,
    dispose() {
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      if (timer) clearTimeout(timer)
      io.disconnect(); ro.disconnect(); mo.disconnect(); cro.disconnect(); mq.removeEventListener('change', onScheme)
      window.removeEventListener('atlas:retrieve', onRetrieve)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('blur', endDrag)
      document.removeEventListener('selectstart', onSelectStart)
      window.removeEventListener('click', onClick)
      window.removeEventListener('scroll', onWake)
      window.removeEventListener('keydown', onWake)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      for (const c of ['sm-pointer', 'sm-grab', 'sm-grabbing', 'sm-pressing']) document.documentElement.classList.remove(c)
      pGeo.dispose(); lGeo.dispose(); gGeo.dispose(); pMat.dispose(); lMat.dispose(); gMat.dispose()
      renderer.dispose(); renderer.forceContextLoss()
    },
  }
}
