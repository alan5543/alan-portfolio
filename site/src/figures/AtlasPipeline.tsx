import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useInView, useReducedMotion } from 'motion/react'
import './AtlasPipeline.css'

/* ───────────── Illustrative workspace ───────────── */
type Src = 'm1' | 'm2' | 'm3'
type Msg = { id: Src; channel: string; author: string; text: string }
const MESSAGES: Msg[] = [
  { id: 'm1', channel: '#launch', author: 'maya', text: 'Atlas demo is locked for Toronto Tech Week.' },
  { id: 'm2', channel: '#eng', author: 'sam', text: 'Moved graph memory to Neo4j. Wiki pages now cite every fact.' },
  { id: 'm3', channel: '#eng', author: 'maya', text: 'Who owns the permissions work? I think it’s sam.' },
]

type Fact = { id: string; src: Src; subj: string; obj: string; unconfirmed?: boolean; vx: number; vy: number }
const FACTS: Fact[] = [
  { id: 'f1', src: 'm1', subj: 'Atlas demo', obj: 'Toronto Tech Week', vx: 22, vy: 30 },
  { id: 'f2', src: 'm2', subj: 'Graph memory', obj: 'Neo4j', vx: 70, vy: 26 },
  { id: 'f3', src: 'm2', subj: 'Wiki pages', obj: 'cite every fact', vx: 78, vy: 62 },
  { id: 'f4', src: 'm3', subj: 'Permissions owner', obj: 'sam', unconfirmed: true, vx: 30, vy: 74 },
]

type Ent = { id: string; name: string; type: string; src: Src[] }
const ENTS: Ent[] = [
  { id: 'atlas', name: 'Atlas', type: 'product', src: ['m1', 'm2'] },
  { id: 'ttw', name: 'Toronto Tech Week', type: 'event', src: ['m1'] },
  { id: 'neo4j', name: 'Neo4j', type: 'database', src: ['m2'] },
  { id: 'maya', name: 'maya', type: 'person', src: ['m1', 'm3'] },
]

const STAGES = ['Ingest', 'Extract facts', 'Resolve entities', 'Write memory', 'Answer with citations']
const CAPTIONS = [
  'Three illustrative chat messages wait to be compiled. Press Play or step through.',
  'Ingest: each message enters the pipeline with a stable source id: m1, m2, m3.',
  'Extract: messages split into atomic facts, and every fact keeps a tag back to its message.',
  'Resolve: mentions become entities. “sam” and “@sam” are the same person, so they merge.',
  'Write: each fact lands in three memories at once: an embedding, graph edges and a cited wiki line.',
  'Answer: Atlas retrieves from graph memory and cites m2. With only “I think” as evidence, it abstains.',
]
const STEP_MS = 1600
const spring = { type: 'spring' as const, stiffness: 240, damping: 32, mass: 0.9 }

/* ───────────── Glyphs (1.6-stroke family) ───────────── */
const svgBase = { width: 18, height: 18, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
const IcoPrev = () => <svg {...svgBase}><path d="M12.5 4.5 7 10l5.5 5.5" /></svg>
const IcoNext = () => <svg {...svgBase}><path d="M7.5 4.5 13 10l-5.5 5.5" /></svg>
const IcoPlay = () => <svg {...svgBase}><path d="M6.5 4.2v11.6L15.5 10z" /></svg>
const IcoPause = () => <svg {...svgBase}><path d="M7 4.5v11M13 4.5v11" /></svg>
const IcoReset = () => <svg {...svgBase}><path d="M4 10a6 6 0 1 0 1.8-4.3M4 3.8v3.2h3.2" /></svg>
const Arrow = () => (
  <svg className="pipe-arrow" width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M1 5h11M8.5 1.5 12 5l-3.5 3.5" />
  </svg>
)

/* ───────────── Pieces ───────────── */
function ChipBody({ f, seeds }: { f: Fact; seeds?: boolean }) {
  return (
    <>
      <span className="pipe-chip__text">
        <span>{f.subj}</span>
        <Arrow />
        <span className="pipe-chip__obj">{f.obj}</span>
        {f.unconfirmed && <span className="pipe-chip__unc"> (unconfirmed)</span>}
      </span>
      <span className="pipe-tag">
        {f.src}
        {seeds && <motion.span layoutId={`w-${f.id}`} className="pipe-seed pipe-seed--cite">[{f.src}]</motion.span>}
      </span>
      {seeds && <motion.span layoutId={`v-${f.id}`} className="pipe-seed pipe-seed--dot" />}
    </>
  )
}

function Region({ n, stage, title, sub, className = '', children }: { n: number; stage: number; title: string; sub?: ReactNode; className?: string; children: ReactNode }) {
  const state = stage < n ? 'idle' : stage === n ? 'active' : 'done'
  return (
    <div role="group" className={`pipe-region pipe-region--${state} ${className}`} aria-label={`Stage ${n}: ${title}`}>
      <div className="pipe-region__head">
        <span className="pipe-badge tnum" aria-hidden>{n}</span>
        <h4 className="pipe-region__title">{title}</h4>
        {sub && <span className="pipe-region__sub">{sub}</span>}
      </div>
      {children}
    </div>
  )
}

function Cite({ src, onTrace }: { src: Src; onTrace: (s: Src) => void }) {
  return (
    <sup className="pipe-cite">
      <button type="button" onClick={() => onTrace(src)} aria-label={`Source ${src}: show message`}>[{src}]</button>
    </sup>
  )
}

/* graph lane geometry (viewBox 260 × 150) */
const GN: Record<string, { x: number; y: number; label: string; lx: number; ly: number; anchor: 'start' | 'middle' | 'end' }> = {
  atlas: { x: 34, y: 34, label: 'Atlas', lx: 34, ly: 20, anchor: 'middle' },
  neo4j: { x: 222, y: 34, label: 'Neo4j', lx: 222, ly: 20, anchor: 'middle' },
  ttw: { x: 34, y: 112, label: 'Toronto Tech Week', lx: 20, ly: 134, anchor: 'start' },
  maya: { x: 128, y: 90, label: 'maya', lx: 128, ly: 76, anchor: 'middle' },
  sam: { x: 222, y: 92, label: 'sam', lx: 232, ly: 96, anchor: 'start' },
  perm: { x: 222, y: 132, label: 'permissions?', lx: 212, ly: 136, anchor: 'end' },
}
const GE: { a: string; b: string; src: Src; key?: boolean; dashed?: boolean }[] = [
  { a: 'atlas', b: 'neo4j', src: 'm2', key: true },
  { a: 'atlas', b: 'ttw', src: 'm1' },
  { a: 'maya', b: 'ttw', src: 'm1' },
  { a: 'sam', b: 'neo4j', src: 'm2' },
  { a: 'sam', b: 'perm', src: 'm3', dashed: true },
]

/* ───────────── Figure ───────────── */
export function AtlasPipeline() {
  const reduce = !!useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const graphRef = useRef<HTMLDivElement>(null)
  const ans1Ref = useRef<HTMLDivElement>(null)
  const msgRefs = useRef<Record<string, HTMLLIElement | null>>({})

  const [stage, setStage] = useState(reduce ? 5 : 0)
  const [playing, setPlaying] = useState(false)
  const [merged, setMerged] = useState(reduce)
  const [trace, setTrace] = useState<Src | null>(null)
  const [pulse, setPulse] = useState(0)
  const [wire, setWire] = useState<{ x: number; y1: number; y2: number } | null>(null)

  const inView = useInView(rootRef, { once: true, amount: 0.35 })
  const started = useRef(false)

  // autoplay once on first view
  useEffect(() => {
    if (inView && !reduce && !started.current) {
      started.current = true
      setPlaying(true)
    }
  }, [inView, reduce])

  // advance while playing
  useEffect(() => {
    if (!playing) return
    if (stage >= 5) { setPlaying(false); return }
    const t = window.setTimeout(() => setStage((s) => Math.min(5, s + 1)), stage === 0 ? 450 : STEP_MS)
    return () => window.clearTimeout(t)
  }, [playing, stage])

  // entity merge beat inside stage 3
  useEffect(() => {
    if (stage < 3) { setMerged(false); return }
    if (stage > 3 || reduce) { setMerged(true); return }
    setMerged(false)
    const t = window.setTimeout(() => setMerged(true), 650)
    return () => window.clearTimeout(t)
  }, [stage, reduce])

  // the retrieval wire: graph lane → answer 1 (desktop only)
  useLayoutEffect(() => {
    if (stage < 5) { setWire(null); return }
    const measure = () => {
      const s = stageRef.current, g = graphRef.current, a = ans1Ref.current
      if (!s || !g || !a || !window.matchMedia('(min-width: 760px)').matches) { setWire(null); return }
      const sr = s.getBoundingClientRect(), gr = g.getBoundingClientRect(), ar = a.getBoundingClientRect()
      const x = gr.left + gr.width / 2 - sr.left
      if (x < ar.left - sr.left + 8 || x > ar.right - sr.left - 8) { setWire(null); return }
      setWire({ x, y1: gr.bottom - sr.top, y2: ar.top - sr.top })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (stageRef.current) ro.observe(stageRef.current)
    return () => ro.disconnect()
  }, [stage])

  const go = useCallback((n: number) => { setPlaying(false); setStage(Math.max(0, Math.min(5, n))) }, [])
  const togglePlay = () => {
    if (playing) { setPlaying(false); return }
    if (stage >= 5) setStage(0)
    setPlaying(true)
  }
  const reset = () => { setPlaying(false); setStage(0); setTrace(null) }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(stage + 1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(stage - 1) }
  }
  const traceTo = (s: Src) => {
    setTrace(s)
    setPulse((p) => p + 1)
    const el = msgRefs.current[s]
    if (el) {
      const r = el.getBoundingClientRect()
      if (r.top < 70 || r.bottom > window.innerHeight) el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
      el.focus({ preventScroll: true })
    }
  }

  const lit: Src | null = trace ?? (stage === 5 ? 'm2' : null)
  const d = (s: number) => (reduce ? 0 : s)
  const blurIn = (delay: number) => ({
    initial: { opacity: 0, filter: 'blur(6px)', y: 6 },
    animate: { opacity: 1, filter: 'blur(0px)', y: 0 },
    transition: { duration: d(0.45), delay: d(delay), ease: [0.16, 1, 0.3, 1] as const },
  })

  return (
    <MotionConfig reducedMotion="user" transition={reduce ? { duration: 0 } : spring}>
      <div
        ref={rootRef}
        className={`pipe pipe--s${stage}`}
        tabIndex={0}
        onKeyDown={onKey}
        role="group"
        aria-roledescription="interactive diagram"
        aria-label="How Atlas compiles memory. Use the left and right arrow keys to change stage."
      >
        {/* ── control bar ── */}
        <div className="pipe-bar">
          <ol className="pipe-steps">
            {STAGES.map((s, i) => {
              const n = i + 1
              return (
                <li key={s}>
                  <button
                    type="button"
                    className={`pipe-step ${stage === n ? 'is-current' : ''} ${stage > n ? 'is-done' : ''}`}
                    aria-current={stage === n ? 'step' : undefined}
                    onClick={() => go(n)}
                  >
                    <span className="pipe-step__n tnum">{n}</span>
                    <span className="pipe-step__label">{s}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="pipe-ctrls">
            <button type="button" className="pipe-btn" onClick={() => go(stage - 1)} disabled={stage === 0} aria-label="Previous step"><IcoPrev /></button>
            <button type="button" className={`pipe-btn pipe-btn--play ${playing ? 'is-on' : ''}`} onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
              {playing ? <IcoPause /> : <IcoPlay />}
            </button>
            <button type="button" className="pipe-btn" onClick={() => go(stage + 1)} disabled={stage === 5} aria-label="Next step"><IcoNext /></button>
            <button type="button" className="pipe-btn" onClick={reset} aria-label="Reset"><IcoReset /></button>
          </div>
        </div>
        <div className="pipe-track" aria-hidden>
          <motion.div className="pipe-track__fill" initial={false} animate={{ scaleX: stage / 5 }} transition={{ duration: d(0.6), ease: [0.16, 1, 0.3, 1] }} />
        </div>
        <p className="pipe-caption" aria-live="polite">
          {stage > 0 && <span className="pipe-caption__n tnum">{stage}/5</span>}
          {CAPTIONS[stage]}
        </p>

        {/* ── diagram ── */}
        <LayoutGroup>
          <div className="pipe-stage" ref={stageRef}>
            {/* 1 · sources */}
            <Region n={1} stage={stage} title="Ingest" sub="Illustrative workspace" className="pipe-src">
              <ol className="pipe-msgs">
                {MESSAGES.map((m) => (
                  <li
                    key={m.id}
                    ref={(el) => { msgRefs.current[m.id] = el }}
                    tabIndex={-1}
                    className={`pipe-msg ${lit === m.id ? 'is-lit' : ''}`}
                    aria-label={`${m.id}, ${m.channel}, ${m.author}: ${m.text}`}
                  >
                    <div className="pipe-msg__meta">
                      <span className="pipe-msg__ch">{m.channel} · {m.author}</span>
                      <AnimatePresence>
                        {stage >= 1 && (
                          <motion.span
                            key="id"
                            className="pipe-tag pipe-tag--id"
                            initial={{ opacity: 0, scale: 1.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: d(0.5), delay: d(stage === 1 ? 0.12 * Number(m.id[1]) : 0), ease: [0.16, 1, 0.3, 1] }}
                          >
                            {m.id}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                    <p className="pipe-msg__text">
                      <span key={lit === m.id ? `hl-${pulse}` : 'plain'} className={lit === m.id ? 'pipe-hl is-on' : 'pipe-hl'}>{m.text}</span>
                    </p>
                    {stage < 2 && (
                      <span className="pipe-seedbox" aria-hidden>
                        {FACTS.filter((f) => f.src === m.id).map((f) => (
                          <motion.span key={f.id} layoutId={`fact-${f.id}`} className="pipe-chip pipe-chip--ghost">
                            <ChipBody f={f} />
                          </motion.span>
                        ))}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
              {stage === 1 && !reduce && (
                <motion.span className="pipe-scan" aria-hidden initial={{ top: '12%', opacity: 0 }} animate={{ top: ['12%', '96%'], opacity: [0, 1, 0] }} transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }} />
              )}
            </Region>

            {/* 2 · facts */}
            <Region n={2} stage={stage} title="Atomic facts" sub={stage >= 2 ? <span className="tnum">4 facts · 3 sources</span> : undefined} className="pipe-facts">
              {stage < 2 && <p className="pipe-empty">Facts peel off the messages here, each tagged to its source.</p>}
              <ul className="pipe-chips">
                {stage >= 2 && FACTS.map((f, i) => (
                  <motion.li
                    key={f.id}
                    layoutId={`fact-${f.id}`}
                    className={`pipe-chip ${f.unconfirmed ? 'pipe-chip--unc' : ''} ${stage === 5 && f.id === 'f2' ? 'is-used' : ''}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ ...spring, delay: d(stage === 2 ? i * 0.09 : 0), opacity: { duration: d(0.35), delay: d(stage === 2 ? i * 0.09 : 0) } }}
                    onPointerEnter={() => setTrace(f.src)}
                    onPointerLeave={() => setTrace(null)}
                  >
                    <ChipBody f={f} seeds={stage < 4} />
                  </motion.li>
                ))}
              </ul>
            </Region>

            {/* 3 · entities */}
            <Region n={3} stage={stage} title="Entities" sub={stage >= 3 ? <span className="tnum">{merged ? '5 entities' : '6 mentions'}</span> : undefined} className="pipe-ents">
              {stage < 3 && <p className="pipe-empty">Mentions resolve to people, products and places.</p>}
              {stage >= 3 && (
                <ul className="pipe-pills">
                  {ENTS.map((e, i) => (
                    <motion.li key={e.id} layout className="pipe-pill" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: d(stage === 3 ? i * 0.06 : 0) }}>
                      <span className="pipe-pill__name">{e.name}</span>
                      <span className="pipe-pill__type">{e.type}</span>
                      <span className="pipe-pill__src">{e.src.join(' ')}</span>
                    </motion.li>
                  ))}
                  <motion.li layout className={`pipe-pill pipe-pill--sam ${merged ? 'is-merged' : ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: d(stage === 3 ? 0.24 : 0) }}>
                    <motion.span layout="position" className="pipe-pill__name">sam</motion.span>
                    <motion.span layout="position" className="pipe-pill__type">person</motion.span>
                    <motion.span layout="position" className="pipe-pill__src">{merged ? 'm2 m3' : 'm3'}</motion.span>
                    {merged && (
                      <motion.span layoutId="ent-atsam" className="pipe-pill__merged" initial={{ opacity: 1 }} animate={{ opacity: 1 }}>
                        = @sam
                      </motion.span>
                    )}
                  </motion.li>
                  {!merged && (
                    <motion.li layoutId="ent-atsam" className="pipe-pill pipe-pill--alias" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: d(0.3) }}>
                      <span className="pipe-pill__name">@sam</span>
                      <span className="pipe-pill__type">handle</span>
                      <span className="pipe-pill__src">m2</span>
                    </motion.li>
                  )}
                </ul>
              )}
            </Region>

            {/* 4 · memory lanes */}
            <Region n={4} stage={stage} title="Write memory" sub="three stores, one fact set" className="pipe-mem">
              <div className="pipe-lanes">
                {/* vector */}
                <div className={`pipe-lane ${stage === 5 ? 'is-dim' : ''}`}>
                  <div className="pipe-lane__head"><span className="pipe-lane__title">Vector</span><span className="pipe-lane__store">Weaviate</span></div>
                  <div className="pipe-vec" aria-hidden>
                    {stage >= 4 && FACTS.map((f, i) => (
                      <motion.span
                        key={f.id}
                        layoutId={`v-${f.id}`}
                        className="pipe-vec__dot"
                        style={{ left: `${f.vx}%`, top: `${f.vy}%` }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ ...spring, delay: d(stage === 4 ? i * 0.07 : 0), opacity: { duration: d(0.3), delay: d(stage === 4 ? i * 0.07 : 0) } }}
                      >
                        <span className="pipe-vec__lab">{f.src}</span>
                      </motion.span>
                    ))}
                    {stage >= 4 && (
                      <motion.svg className="pipe-vec__near" viewBox="0 0 100 100" preserveAspectRatio="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: d(0.5), delay: d(stage === 4 ? 0.5 : 0) }}>
                        <line x1="70" y1="26" x2="78" y2="62" vectorEffect="non-scaling-stroke" />
                      </motion.svg>
                    )}
                    {stage < 4 && <span className="pipe-empty pipe-empty--lane">Embeddings</span>}
                  </div>
                  <p className="pipe-lane__foot">{stage >= 4 ? 'm2 facts sit close: similar meaning' : ' '}</p>
                </div>

                {/* graph */}
                <div ref={graphRef} className={`pipe-lane pipe-lane--graph ${stage === 5 ? 'is-hit' : ''}`}>
                  <div className="pipe-lane__head"><span className="pipe-lane__title">Graph</span><span className="pipe-lane__store">Neo4j</span></div>
                  <div className="pipe-graph">
                    <svg viewBox="0 0 260 150" aria-hidden>
                      {GE.map((e, i) => {
                        const A = GN[e.a], B = GN[e.b]
                        const hit = stage === 5 && e.key
                        return (
                          <g key={i}>
                            {hit && <motion.line x1={A.x} y1={A.y} x2={B.x} y2={B.y} className="pipe-edge--glow" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: d(0.5), delay: d(0.35), ease: [0.16, 1, 0.3, 1] }} />}
                            {stage >= 4 && (
                              <motion.line
                                x1={A.x} y1={A.y} x2={B.x} y2={B.y}
                                className={`pipe-edge ${e.dashed ? 'pipe-edge--dash' : ''} ${hit ? 'is-hit' : ''}`}
                                initial={{ pathLength: e.dashed ? 1 : 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 1 }}
                                transition={{ duration: d(0.6), delay: d(stage === 4 ? 0.25 + i * 0.08 : 0), ease: [0.16, 1, 0.3, 1] }}
                              />
                            )}
                          </g>
                        )
                      })}
                      {stage >= 4 && (
                        <motion.text x={128} y={52} className="pipe-edge-lab" textAnchor="middle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: d(0.4), delay: d(stage === 4 ? 0.6 : 0) }}>
                          graph memory · m2
                        </motion.text>
                      )}
                      {Object.entries(GN).map(([k, n], i) => {
                        const on = k === 'perm' ? stage >= 4 : stage >= 4
                        return (
                          <motion.g key={k} initial={false} animate={{ opacity: on ? 1 : 0.0 }} transition={{ duration: d(0.35), delay: d(stage === 4 ? i * 0.05 : 0) }}>
                            <circle cx={n.x} cy={n.y} r={k === 'perm' ? 3.5 : 4.5} className={`pipe-node ${k === 'atlas' || k === 'neo4j' ? 'pipe-node--key' : ''} ${k === 'perm' ? 'pipe-node--unc' : ''} ${stage === 5 && (k === 'atlas' || k === 'neo4j') ? 'is-hit' : ''}`} />
                            <text x={n.lx} y={n.ly} textAnchor={n.anchor} className={`pipe-node-lab ${k === 'perm' ? 'pipe-node-lab--unc' : ''}`}>{n.label}</text>
                          </motion.g>
                        )
                      })}
                    </svg>
                    {stage < 4 && <span className="pipe-empty pipe-empty--lane">Nodes and edges</span>}
                  </div>
                  <p className="pipe-lane__foot">{stage >= 4 ? <>dashed = unconfirmed (m3)</> : ' '}</p>
                </div>

                {/* wiki */}
                <div className={`pipe-lane ${stage === 5 ? 'is-dim' : ''}`}>
                  <div className="pipe-lane__head"><span className="pipe-lane__title">Wiki</span><span className="pipe-lane__store">page</span></div>
                  <div className="pipe-wiki">
                    {stage >= 4 ? (
                      <motion.article className="pipe-wiki__page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: d(0.4) }}>
                        <h5 className="pipe-wiki__title">Beever Atlas</h5>
                        <p className="pipe-wiki__p">
                          The demo is set for Toronto Tech <span className="pipe-nw">Week.<WSup f={FACTS[0]} /></span>{' '}
                          Graph memory lives in <span className="pipe-nw">Neo4j.<WSup f={FACTS[1]} /></span>{' '}
                          Wiki pages cite every <span className="pipe-nw">fact.<WSup f={FACTS[2]} /></span>
                        </p>
                        <p className="pipe-wiki__p pipe-wiki__p--unc">
                          Permissions owner: <span className="pipe-nw"><em>unconfirmed</em>.<WSup f={FACTS[3]} /></span>
                        </p>
                      </motion.article>
                    ) : (
                      <span className="pipe-empty pipe-empty--lane">A cited page</span>
                    )}
                  </div>
                  <p className="pipe-lane__foot">{stage >= 4 ? 'every line carries its source' : ' '}</p>
                </div>
              </div>
            </Region>

            {/* 5 · answer */}
            <Region n={5} stage={stage} title="Answer with citations" className="pipe-ask">
              {stage < 5 && <p className="pipe-empty">Questions are answered from memory, with a source for every claim.</p>}
              {stage >= 5 && (
                <div className="pipe-qa">
                  <div className="pipe-qa__row">
                    <motion.div className="pipe-q" {...blurIn(0)}><span className="pipe-q__who">Q</span>Where does Atlas keep relationships?</motion.div>
                    <div ref={ans1Ref} className="pipe-qa__acell">
                      <motion.div className="pipe-a" {...blurIn(0.7)}>
                        <span className="pipe-a__via">graph lookup · 1 fact</span>
                        <span className="pipe-a__text">In <mark className="pipe-mark">Neo4j graph memory</mark>.<Cite src="m2" onTrace={traceTo} /></span>
                      </motion.div>
                    </div>
                  </div>
                  <div className="pipe-qa__row">
                    <motion.div className="pipe-q" {...blurIn(1.1)}><span className="pipe-q__who">Q</span>Who owns permissions?</motion.div>
                    <div className="pipe-qa__acell">
                      <motion.div className="pipe-a pipe-a--abstain" {...blurIn(1.5)}>
                        <span className="pipe-a__via">abstained · evidence too weak</span>
                        <span className="pipe-a__text">Not confirmed. m3 says ‘I think’.<Cite src="m3" onTrace={traceTo} /></span>
                      </motion.div>
                    </div>
                  </div>
                </div>
              )}
            </Region>

            {wire && (
              <svg className="pipe-wire" aria-hidden style={{ left: wire.x - 40, top: wire.y1, height: Math.max(0, wire.y2 - wire.y1) }} width="80">
                <motion.line x1="40" y1="0" x2="40" y2={Math.max(0, wire.y2 - wire.y1)} className="pipe-wire__glow" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: d(0.4), delay: d(0.3), ease: [0.16, 1, 0.3, 1] }} />
                <motion.line x1="40" y1="0" x2="40" y2={Math.max(0, wire.y2 - wire.y1)} className="pipe-wire__line" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: d(0.4), delay: d(0.3), ease: [0.16, 1, 0.3, 1] }} />
                <motion.circle cx="40" r="3.5" className="pipe-wire__dot" initial={{ cy: Math.max(0, wire.y2 - wire.y1), opacity: 0 }} animate={{ cy: 0, opacity: [0, 1, 0] }} transition={{ duration: d(0.6), delay: d(0.15), ease: [0.65, 0, 0.35, 1] }} />
              </svg>
            )}
          </div>
        </LayoutGroup>

        {/* compact controls repeated at the foot on small screens */}
        <div className="pipe-foot">
          <button type="button" className="pipe-btn" onClick={() => go(stage - 1)} disabled={stage === 0} aria-label="Previous step"><IcoPrev /></button>
          <span className="pipe-foot__label"><span className="tnum">{stage}/5</span> {stage > 0 ? STAGES[stage - 1] : 'Not started'}</span>
          <button type="button" className="pipe-btn" onClick={() => go(stage + 1)} disabled={stage === 5} aria-label="Next step"><IcoNext /></button>
        </div>

        {/* accessible equivalent */}
        <div className="sr-only">
          <p>Illustrative workspace messages: {MESSAGES.map((m) => `${m.id} (${m.channel}, ${m.author}): ${m.text}`).join(' ')}</p>
          <ol>
            <li>Ingest: the three messages receive source ids m1, m2 and m3.</li>
            <li>Extract facts: {FACTS.map((f) => `${f.subj} is ${f.obj}${f.unconfirmed ? ' (unconfirmed)' : ''} [${f.src}]`).join('; ')}.</li>
            <li>Resolve entities: Atlas, Toronto Tech Week, Neo4j, maya and sam; the mentions sam and @sam merge into one entity.</li>
            <li>Write memory: each fact is stored as an embedding in Weaviate, as graph edges in Neo4j, and as a cited line on a wiki page.</li>
            <li>Answer: “Where does Atlas keep relationships?” is answered “In Neo4j graph memory” citing m2, via graph lookup. “Who owns permissions?” gets an abstention: not confirmed, because m3 only says “I think”.</li>
          </ol>
        </div>
      </div>
    </MotionConfig>
  )
}

function WSup({ f }: { f: Fact }) {
  return <motion.sup layoutId={`w-${f.id}`} className="pipe-wsup">[{f.src}]</motion.sup>
}
