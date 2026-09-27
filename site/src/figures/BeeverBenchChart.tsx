import { useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import './BeeverBenchChart.css'

type Row = { id: string; name: string; atlas: boolean; v: number }
type View = {
  id: 'acc' | 'mh' | 'lat'
  tab: string
  axis: string
  unit: '%' | 's'
  max: number
  ticks: number[]
  headline: string
  rows: Row[]
}

/* Real in-house BeeverBench results (n = 92). */
const VIEWS: View[] = [
  {
    id: 'acc', tab: 'Overall accuracy', axis: 'Accuracy, % of 92 questions · higher is better', unit: '%', max: 100, ticks: [0, 25, 50, 75, 100],
    headline: 'Atlas (quick) answered 72.0% correctly, 33.4 points above the RAG baseline.',
    rows: [
      { id: 'aq', name: 'Atlas (quick)', atlas: true, v: 72.0 },
      { id: 'ad', name: 'Atlas (deep)', atlas: true, v: 71.2 },
      { id: 'rag', name: 'RAG baseline', atlas: false, v: 38.6 },
      { id: 'rr', name: 'RAG + cross-encoder reranker', atlas: false, v: 37.0 },
    ],
  },
  {
    id: 'mh', tab: 'Multi-hop', axis: 'Multi-hop accuracy, % · higher is better', unit: '%', max: 100, ticks: [0, 25, 50, 75, 100],
    headline: 'On multi-hop questions the gap widens: 66.7% against 10.0%.',
    rows: [
      { id: 'aq', name: 'Atlas', atlas: true, v: 66.7 },
      { id: 'rag', name: 'RAG baseline', atlas: false, v: 10.0 },
    ],
  },
  {
    id: 'lat', tab: 'Latency', axis: 'Mean latency, seconds · lower is better', unit: 's', max: 12, ticks: [0, 3, 6, 9, 12],
    headline: 'Atlas (quick) is also the fastest, at 6.92 s mean; Atlas (deep) is the slowest.',
    rows: [
      { id: 'aq', name: 'Atlas (quick)', atlas: true, v: 6.92 },
      { id: 'rag', name: 'RAG baseline', atlas: false, v: 10.26 },
      { id: 'rr', name: 'RAG + reranker', atlas: false, v: 10.34 },
      { id: 'ad', name: 'Atlas (deep)', atlas: true, v: 11.53 },
    ],
  },
]

const fmt = (v: number, unit: View['unit']) => (unit === '%' ? `${v.toFixed(1)}%` : `${v.toFixed(2)} s`)
const ease = [0.16, 1, 0.3, 1] as const

export function BeeverBenchChart() {
  const reduce = !!useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const [vi, setVi] = useState(0)
  const view = VIEWS[vi]
  const shown = inView || reduce
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const n = (vi + dir + VIEWS.length) % VIEWS.length
    setVi(n)
    tabs.current[n]?.focus()
  }

  return (
    <div className="bench" ref={ref}>
      <div className="bench-seg" role="tablist" aria-label="BeeverBench metric" onKeyDown={onKey}>
        {VIEWS.map((v, i) => (
          <button
            key={v.id}
            ref={(el) => { tabs.current[i] = el }}
            type="button"
            role="tab"
            id={`bench-tab-${v.id}`}
            aria-selected={vi === i}
            aria-controls="bench-panel"
            tabIndex={vi === i ? 0 : -1}
            className={`bench-seg__btn ${vi === i ? 'is-on' : ''}`}
            onClick={() => setVi(i)}
          >
            {vi === i && <motion.span layoutId="bench-seg-ind" className="bench-seg__ind" transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 38 }} />}
            <span className="bench-seg__label">{v.tab}</span>
          </button>
        ))}
      </div>

      <div id="bench-panel" role="tabpanel" aria-labelledby={`bench-tab-${view.id}`} className="bench-panel">
        <p className="bench-head" aria-live="polite">{view.headline}</p>

        <div className="bench-legend" aria-hidden>
          <span><i className="bench-sw bench-sw--atlas" />Atlas</span>
          <span><i className="bench-sw" />Baseline</span>
        </div>

        <div className="bench-plot">
          <div className="bench-grid" aria-hidden>
            {view.ticks.map((t) => (
              <span key={`${view.id}-${t}`} className={`bench-grid__line ${t === 0 ? 'is-zero' : ''}`} style={{ left: `${(t / view.max) * 100}%` }} />
            ))}
          </div>

          <ul className="bench-rows" aria-hidden>
            <AnimatePresence initial={false} mode="popLayout">
              {view.rows.map((r, i) => {
                const pct = (r.v / view.max) * 100
                return (
                  <motion.li
                    key={r.id}
                    layout={!reduce}
                    className="bench-row"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.18 } }}
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 34 }}
                  >
                    <span className={`bench-name ${r.atlas ? 'is-atlas' : ''}`}>{r.name}</span>
                    <span className="bench-track">
                      <motion.span
                        className={`bench-bar ${r.atlas ? 'bench-bar--atlas' : ''}`}
                        initial={{ width: '0%' }}
                        animate={{ width: shown ? `${pct}%` : '0%' }}
                        transition={reduce ? { duration: 0 } : { duration: 0.9, ease, delay: inView && vi === 0 ? i * 0.08 : 0 }}
                      />
                      <motion.span
                        className="bench-val tnum"
                        initial={{ left: '0%', opacity: 0 }}
                        animate={{ left: shown ? `${pct}%` : '0%', opacity: shown ? 1 : 0 }}
                        transition={reduce ? { duration: 0 } : { duration: 0.9, ease, delay: inView && vi === 0 ? i * 0.08 : 0 }}
                      >
                        {fmt(r.v, view.unit)}
                      </motion.span>
                    </span>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>

          <div className="bench-axis" aria-hidden>
            {view.ticks.map((t) => (
              <span key={`${view.id}-${t}`} className="bench-axis__tick tnum" style={{ left: `${(t / view.max) * 100}%` }}>
                {view.unit === '%' ? t : `${t} s`}
              </span>
            ))}
          </div>
          <p className="bench-axis__title">{view.axis}</p>
        </div>

        <table className="sr-only">
          <caption>{view.tab}: {view.axis}</caption>
          <thead><tr><th scope="col">System</th><th scope="col">Value</th></tr></thead>
          <tbody>
            {view.rows.map((r) => <tr key={r.id}><th scope="row">{r.name}</th><td>{fmt(r.v, view.unit)}</td></tr>)}
          </tbody>
        </table>
      </div>

      <p className="bench-note">In-house evaluation, 800-message synthetic workspace; LLM-judged.</p>
    </div>
  )
}
