import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from 'react'
import { useReducedMotion } from 'motion/react'
import {
  forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY,
  type Simulation, type SimulationLinkDatum, type SimulationNodeDatum,
} from 'd3-force'
import { edges, entities, type Entity, type EntityKind } from '../data/content'
import './KnowledgeGraph.css'

type N = SimulationNodeDatum & { id: string; e: Entity; r: number; depth: number; angle: number; phase: number; half: number }
type L = SimulationLinkDatum<N> & { key: string; depth: number }

const RADIUS: Record<EntityKind, number> = { person: 21, org: 13, project: 9.5, school: 11, place: 9, tech: 5.5 }
const KIND_LABEL: Record<EntityKind, string> = { person: 'Person', org: 'Organisation', project: 'Project', tech: 'Technology', school: 'School', place: 'Place' }
const IDLE_ALPHA = 0.018
/** Orbit radius by depth, as a fraction of the stage half-size. */
const ORBIT = [0, 0.52, 0.88, 1.04]

/** Clockwise order of Alan's direct neighbours, chosen so shared children sit between their parents. */
const RING_ORDER = ['beever-ai', 'toronto', 'grocery', 'solos', 'lalamove', 'stamplx', 'cityu', 'mcgill', 'contentfarm', 'edumate', 'travel']

/** Breadth-first depth and home angle from Alan: drives the layout seed and the centre-outward entrance. */
function layoutSeed() {
  const depth = new Map<string, number>([['alan', 0]])
  const angle = new Map<string, number>([['alan', 0]])
  const kids = new Map<string, string[]>()
  const q = ['alan']
  while (q.length) {
    const cur = q.shift()!
    for (const [a, b] of edges) {
      const o = a === cur ? b : b === cur ? a : null
      if (o && !depth.has(o)) {
        depth.set(o, depth.get(cur)! + 1); q.push(o)
        kids.set(cur, [...(kids.get(cur) ?? []), o])
      }
    }
  }
  RING_ORDER.forEach((id, i) => angle.set(id, Math.PI + (i / RING_ORDER.length) * Math.PI * 2))
  const place = (id: string) => {
    const ks = kids.get(id) ?? []
    ks.forEach((k, i) => {
      if (!angle.has(k)) angle.set(k, angle.get(id)! + (i - (ks.length - 1) / 2) * (0.42 / depth.get(k)!))
      place(k)
    })
  }
  RING_ORDER.forEach(place)
  return { depth, angle }
}

const neighbours = (() => {
  const m = new Map<string, Set<string>>()
  for (const e of entities) m.set(e.id, new Set())
  for (const [a, b] of edges) { m.get(a)?.add(b); m.get(b)?.add(a) }
  return m
})()

export function KnowledgeGraph() {
  const reduce = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const nodeEls = useRef(new Map<string, SVGGElement>())
  const linkEls = useRef(new Map<string, SVGLineElement>())
  const simRef = useRef<Simulation<N, L> | null>(null)
  const size = useRef({ w: 900, h: 480 })
  const visible = useRef(false)
  const dragging = useRef<{ id: string; moved: boolean; x0: number; y0: number } | null>(null)
  const raf = useRef(0)
  const enteredRef = useRef(false)

  const [dims, setDims] = useState({ w: 900, h: 480 })
  const [entered, setEntered] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const { nodes, links, nodeById } = useMemo(() => {
    const { depth: d, angle } = layoutSeed()
    const nodes: N[] = entities.map((e, i) => ({
      id: e.id, e, r: RADIUS[e.kind], depth: d.get(e.id) ?? 3, angle: angle.get(e.id) ?? i, phase: i * 2.399,
      half: e.name.length * 3.25,
    }))
    const links: L[] = edges.map(([a, b]) => ({ source: a, target: b, key: `${a}~${b}`, depth: Math.max(d.get(a) ?? 3, d.get(b) ?? 3) }))
    return { nodes, links, nodeById: new Map(nodes.map((n) => [n.id, n])) }
  }, [])
  const labelSide = useRef(new Map<string, string>())

  // Write positions straight to the DOM: no React render per frame.
  const paint = () => {
    for (const n of nodes) {
      const el = nodeEls.current.get(n.id)
      if (!el) continue
      el.setAttribute('transform', `translate(${n.x!.toFixed(1)} ${n.y!.toFixed(1)})`)
      // Leaf technologies label on the side away from their parent, so labels fan outward.
      if (n.e.kind === 'tech') {
        const p = nodeById.get([...neighbours.get(n.id)!][0])!
        const dx = n.x! - p.x!, dy = n.y! - p.y!
        const side = Math.abs(dx) > Math.abs(dy) * 1.1 ? (dx > 0 ? 'r' : 'l') : dy > 0 ? 'b' : 't'
        if (labelSide.current.get(n.id) !== side) {
          labelSide.current.set(n.id, side)
          const t = el.querySelector('text')!
          const o = n.r + 5
          t.setAttribute('text-anchor', side === 'r' ? 'start' : side === 'l' ? 'end' : 'middle')
          t.setAttribute('x', String(side === 'r' ? o : side === 'l' ? -o : 0))
          t.setAttribute('y', String(side === 'b' ? o + 9 : side === 't' ? -o - 1 : 4))
        }
      }
    }
    for (const l of links) {
      const el = linkEls.current.get(l.key)
      const s = l.source as N, t = l.target as N
      if (el) {
        el.setAttribute('x1', s.x!.toFixed(1)); el.setAttribute('y1', s.y!.toFixed(1))
        el.setAttribute('x2', t.x!.toFixed(1)); el.setAttribute('y2', t.y!.toFixed(1))
      }
    }
  }

  /** Hard bounds, applied after integration so nothing (or its label) leaves the stage. */
  const clamp = () => {
    const { w, h } = size.current
    for (const n of nodes) {
      const lab = n.e.kind === 'tech' ? (w < 860 ? 0 : n.half * 1.6) : w < 560 && n.e.kind === 'project' && !n.e.missing ? 0 : n.half
      const px = Math.min(w / 2, Math.max(n.r + 6, lab + 4)), py = n.r + 6
      n.x = Math.min(w - px, Math.max(px, n.x!))
      n.y = Math.min(h - py - 16, Math.max(py, n.y!))
    }
  }

  /** Seed every node a few pixels from the centre along its home angle, so the graph blooms outward. */
  const seed = () => {
    const { w, h } = size.current
    // Ease angles toward the long axis of the stage.
    const f = w > h * 1.3 ? -0.3 : w < h * 1.05 ? 0.25 : 0
    for (const n of nodes) {
      const a = n.angle + f * Math.sin(2 * n.angle), rr = 1 + n.depth * 4
      n.x = w / 2 + Math.cos(a) * rr * (w / h)
      n.y = h / 2 + Math.sin(a) * rr
      n.vx = 0; n.vy = 0
    }
  }

  const settle = (sim: Simulation<N, L>) => {
    seed(); sim.alpha(1)
    for (let i = 0; i < 320; i++) { sim.tick(); clamp() }
    paint()
  }

  const loop = () => {
    cancelAnimationFrame(raf.current)
    const step = () => {
      const sim = simRef.current
      if (!sim || !visible.current) return
      sim.tick()
      clamp()
      paint()
      // Under reduced motion the graph settles and the loop sleeps until the next drag.
      if (reduce && !dragging.current && sim.alpha() < sim.alphaMin()) return
      raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }

  // Build the simulation once.
  useEffect(() => {
    const { w, h } = size.current
    seed()
    let t = 0
    const drift = () => {
      if (reduce) return
      t += 0.012
      for (const n of nodes) {
        if (n.fx != null) continue
        n.vx! += Math.cos(t + n.phase) * 0.018
        n.vy! += Math.sin(t * 0.8 + n.phase * 1.3) * 0.018
      }
    }
    // Concentric elliptical orbits by distance from Alan: reads like an org chart, fills the wide figure.
    const rings = (alpha: number) => {
      const { w, h } = size.current
      const cx = w / 2, cy = h / 2 - 8
      const ax = w / 2 - 50, ay = h / 2 - 40
      for (const n of nodes) {
        if (n.fx != null) continue
        if (n.depth === 0) { n.vx! += (cx - n.x!) * 0.2 * alpha; n.vy! += (cy - n.y!) * 0.2 * alpha; continue }
        const dx = n.x! - cx, dy = n.y! - cy
        const d = Math.hypot(dx / ax, dy / ay) || 0.01
        const k = (ORBIT[Math.min(n.depth, 3)] - d) * 0.5 * alpha
        n.vx! += (dx / d) * k
        n.vy! += (dy / d) * k
      }
    }
    const sim = forceSimulation<N, L>(nodes)
      .force('link', forceLink<N, L>(links).id((n) => n.id)
        .distance((l) => {
          const s = l.source as N, tt = l.target as N
          const k = size.current.w < 640 ? 0.72 : 1
          if (s.e.kind === 'tech' || tt.e.kind === 'tech') return 50 * k
          return (s.id === 'alan' || tt.id === 'alan' ? 110 : 70) * k
        })
        .strength((l) => ((l.source as N).id === 'alan' || (l.target as N).id === 'alan' ? 0.03 : 0.3)))
      .force('charge', forceManyBody<N>().strength((n) => (n.e.kind === 'person' ? -500 : n.e.kind === 'tech' ? -120 : -260)).distanceMax(360))
      .force('collide', forceCollide<N>((n) => n.r + 8 + (n.e.kind === 'tech' && size.current.w < 860 ? 0 : n.half * 0.55)).strength(0.8))
      .force('x', forceX<N>(w / 2).strength(0.008))
      .force('y', forceY<N>(h / 2).strength(0.02))
      .force('rings', rings)
      .force('drift', drift)
      .alphaDecay(0.022)
      .stop()
    simRef.current = sim
    if (reduce) settle(sim)
    return () => { sim.stop(); cancelAnimationFrame(raf.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, links, reduce])

  // Size: follow the article column.
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width)
      const h = w < 640 ? 400 : 480
      if (w === size.current.w && h === size.current.h) return
      size.current = { w, h }
      setDims({ w, h })
      const sim = simRef.current
      if (!sim) return
      ;(sim.force('x') as ReturnType<typeof forceX<N>>).x(w / 2)
      ;(sim.force('y') as ReturnType<typeof forceY<N>>).y(h / 2)
      if (reduce) settle(sim)
      else if (visible.current) { sim.alpha(Math.max(sim.alpha(), 0.35)); loop() }
      else if (!enteredRef.current) seed()
    })
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce])

  // Run only while on screen. First view triggers the assemble-from-centre entrance.
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const io = new IntersectionObserver(([en]) => {
      visible.current = en.isIntersecting
      const sim = simRef.current
      if (!sim) return
      if (en.isIntersecting) {
        if (!enteredRef.current) {
          enteredRef.current = true
          setEntered(true)
          if (!reduce) {
            // A heavier medium for the first second makes the bloom unfold instead of snapping.
            seed(); sim.alpha(1).velocityDecay(0.7)
            window.setTimeout(() => sim.velocityDecay(0.4), 1100)
          }
        }
        sim.alphaTarget(reduce ? 0 : IDLE_ALPHA)
        loop()
      } else {
        cancelAnimationFrame(raf.current)
      }
    }, { threshold: 0.15 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf.current) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce])

  useEffect(() => {
    if (!notice) return
    const t = window.setTimeout(() => setNotice(null), 2600)
    return () => window.clearTimeout(t)
  }, [notice])

  const open = (e: Entity) => {
    if (e.missing) { setNotice(`${e.name}: page does not exist yet`); setActive(e.id); return }
    const target = document.getElementById(e.anchor ?? 'top')
    target?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
    ;(target?.querySelector('h2, h3, h1') as HTMLElement | null)?.focus({ preventScroll: true })
  }

  const toLocal = (ev: { clientX: number; clientY: number }) => {
    const r = svgRef.current!.getBoundingClientRect()
    return { x: ev.clientX - r.left, y: ev.clientY - r.top }
  }

  const onDown = (ev: RPointerEvent<SVGGElement>, n: N) => {
    if (ev.button !== 0) return
    try { ev.currentTarget.setPointerCapture(ev.pointerId) } catch { /* synthetic pointer */ }
    const p = toLocal(ev)
    dragging.current = { id: n.id, moved: false, x0: p.x, y0: p.y }
    n.fx = n.x; n.fy = n.y
    setActive(n.id)
    const sim = simRef.current!
    sim.alphaTarget(0.28)
    if (reduce) sim.alpha(Math.max(sim.alpha(), 0.3))
    loop()
  }
  const onMove = (ev: RPointerEvent<SVGGElement>, n: N) => {
    const d = dragging.current
    if (!d || d.id !== n.id) return
    const p = toLocal(ev)
    if (Math.hypot(p.x - d.x0, p.y - d.y0) > 4) d.moved = true
    const { w, h } = size.current
    n.fx = Math.min(w - n.r - 4, Math.max(n.r + 4, p.x))
    n.fy = Math.min(h - n.r - 4, Math.max(n.r + 4, p.y))
  }
  const onUp = (ev: RPointerEvent<SVGGElement>, n: N) => {
    const d = dragging.current
    if (!d || d.id !== n.id) return
    dragging.current = null
    n.fx = null; n.fy = null
    simRef.current?.alphaTarget(reduce ? 0 : IDLE_ALPHA)
    if (!d.moved && ev.type === 'pointerup') open(n.e)
    if (ev.pointerType !== 'mouse') setActive(null)
  }
  const onKey = (ev: KeyboardEvent<SVGGElement>, n: N) => {
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(n.e) }
    if (ev.key === 'Escape') { (ev.currentTarget as SVGGElement).blur(); setActive(null) }
  }

  const lit = active ? neighbours.get(active) : null
  const isLit = (id: string) => !active || id === active || !!lit?.has(id)
  const activeEntity = active ? entities.find((e) => e.id === active) : null
  const wide = dims.w >= 860
  const narrow = dims.w < 560

  return (
    <div className={`kg${entered ? ' is-in' : ''}${active ? ' is-focus' : ''}${reduce ? ' is-still' : ''}`}>
      <div className="kg-stage" ref={wrapRef} style={{ height: dims.h }}>
        <svg ref={svgRef} className="kg-svg" width={dims.w} height={dims.h} viewBox={`0 0 ${dims.w} ${dims.h}`} role="group" aria-label="Knowledge graph of entities in this article. Each node is a button.">
          <g className="kg-links" aria-hidden>
            {links.map((l) => {
              const s = typeof l.source === 'string' ? l.source : (l.source as N).id
              const t = typeof l.target === 'string' ? l.target : (l.target as N).id
              const on = active && (s === active || t === active)
              return (
                <line
                  key={l.key}
                  ref={(el) => { if (el) linkEls.current.set(l.key, el); else linkEls.current.delete(l.key) }}
                  className={`kg-link${on ? ' is-lit' : ''}${active && !on ? ' is-dim' : ''}`}
                  pathLength={1}
                  style={{ transitionDelay: entered && !active ? `${120 + l.depth * 170}ms` : undefined }}
                />
              )
            })}
          </g>
          <g className="kg-nodes">
            {nodes.map((n) => {
              const k = n.e.missing ? 'missing' : n.e.kind
              const showLabel = n.e.kind !== 'tech'
                ? !(narrow && n.e.kind === 'project' && !n.e.missing) || (active != null && isLit(n.id))
                : wide || (active != null && isLit(n.id) && (active === n.id || !narrow))
              const labelY = n.r + (n.e.kind === 'person' ? 20 : 13)
              return (
                <g
                  key={n.id}
                  ref={(el) => { if (el) nodeEls.current.set(n.id, el); else nodeEls.current.delete(n.id) }}
                  className={`kg-node kg-node--${k}${active === n.id ? ' is-active' : ''}${active && !isLit(n.id) ? ' is-dim' : ''}${active && isLit(n.id) ? ' is-lit' : ''}`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${n.e.name}, ${KIND_LABEL[n.e.kind].toLowerCase()}${n.e.missing ? ', page does not exist yet' : ''}. ${neighbours.get(n.id)!.size} connections.`}
                  onPointerDown={(ev) => onDown(ev, n)}
                  onMouseDown={(ev) => ev.preventDefault()}
                  onPointerMove={(ev) => onMove(ev, n)}
                  onPointerUp={(ev) => onUp(ev, n)}
                  onPointerCancel={(ev) => onUp(ev, n)}
                  onPointerEnter={(ev) => { if (ev.pointerType === 'mouse' && !dragging.current) setActive(n.id) }}
                  onPointerLeave={(ev) => { if (ev.pointerType === 'mouse' && !dragging.current) setActive((a) => (a === n.id ? null : a)) }}
                  onFocus={() => setActive(n.id)}
                  onBlur={() => setActive((a) => (a === n.id ? null : a))}
                  onKeyDown={(ev) => onKey(ev, n)}
                >
                  <g className="kg-body" style={{ transitionDelay: entered ? `${n.depth * 150}ms` : undefined }}>
                    <circle className="kg-hit" r={Math.max(n.r + 6, 16)} />
                    <circle className="kg-focusring" r={n.r + 5} />
                    {n.e.kind === 'person' && <circle className="kg-halo" r={n.r + 5} />}
                    <circle className="kg-dot" r={n.r} />
                    <text className={`kg-label${showLabel ? ' is-shown' : ''}`} {...(n.e.kind === 'tech' ? {} : { y: labelY, textAnchor: 'middle' })}>{n.e.name}</text>
                  </g>
                </g>
              )
            })}
          </g>
        </svg>
        <p className={`kg-notice${notice ? ' is-on' : ''}`} role="status" aria-live="polite">{notice ?? ''}</p>
      </div>

      <div className="kg-bar">
        <div className="kg-readout" aria-hidden>
          {activeEntity ? (
            <>
              <span className="kg-readout__name">{activeEntity.name}</span>
              <span className="kg-readout__kind">{activeEntity.missing ? 'Not yet written' : KIND_LABEL[activeEntity.kind]}</span>
              <span className="kg-readout__sum">{activeEntity.summary}</span>
            </>
          ) : (
            <span className="kg-readout__idle"><span className="tnum">{nodes.length}</span> entities, <span className="tnum">{links.length}</span> relations. Drag a node, or select one to open its section.</span>
          )}
        </div>
        <ul className="kg-legend" aria-label="Legend">
          {(['person', 'org', 'project', 'tech', 'school', 'missing'] as const).map((k) => (
            <li key={k}>
              <svg width="16" height="16" viewBox="-8 -8 16 16" aria-hidden className={`kg-node--${k}`}>
                {k === 'person' && <circle className="kg-halo" r="6.5" />}
                <circle className="kg-dot" r={k === 'tech' ? 3.2 : k === 'person' ? 4.5 : 5.5} />
              </svg>
              {k === 'missing' ? 'Not yet written' : k === 'school' ? 'School / place' : KIND_LABEL[k]}
            </li>
          ))}
        </ul>
      </div>

      <ul className="sr-only">
        {entities.map((e) => (
          <li key={e.id}>
            {e.missing
              ? <span>{e.name} (page does not exist yet)</span>
              : <a href={`#${e.anchor ?? 'top'}`} tabIndex={-1}>{e.name}</a>}
            {': '}{KIND_LABEL[e.kind]}. Connected to {[...neighbours.get(e.id)!].map((id) => entities.find((x) => x.id === id)?.name).join(', ')}.
          </li>
        ))}
      </ul>
    </div>
  )
}
