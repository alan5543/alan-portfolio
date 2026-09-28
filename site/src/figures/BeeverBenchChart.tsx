import { useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { useLang, type Lang } from '../i18n/lang'
import './BeeverBenchChart.css'

type Row = { id: string; name: string; atlas: boolean; v: number }
type ViewId = 'acc' | 'mh' | 'lat'
type View = { id: ViewId; unit: '%' | 's'; max: number; ticks: number[]; rows: Row[] }

/* Real in-house BeeverBench results (n = 92). Names are product names, kept in English. */
const VIEWS: View[] = [
  {
    id: 'acc', unit: '%', max: 100, ticks: [0, 25, 50, 75, 100],
    rows: [
      { id: 'aq', name: 'Atlas (quick)', atlas: true, v: 72.0 },
      { id: 'ad', name: 'Atlas (deep)', atlas: true, v: 71.2 },
      { id: 'rag', name: 'RAG baseline', atlas: false, v: 38.6 },
      { id: 'rr', name: 'RAG + cross-encoder reranker', atlas: false, v: 37.0 },
    ],
  },
  {
    id: 'mh', unit: '%', max: 100, ticks: [0, 25, 50, 75, 100],
    rows: [
      { id: 'aq', name: 'Atlas', atlas: true, v: 66.7 },
      { id: 'rag', name: 'RAG baseline', atlas: false, v: 10.0 },
    ],
  },
  {
    id: 'lat', unit: 's', max: 12, ticks: [0, 3, 6, 9, 12],
    rows: [
      { id: 'aq', name: 'Atlas (quick)', atlas: true, v: 6.92 },
      { id: 'rag', name: 'RAG baseline', atlas: false, v: 10.26 },
      { id: 'rr', name: 'RAG + reranker', atlas: false, v: 10.34 },
      { id: 'ad', name: 'Atlas (deep)', atlas: true, v: 11.53 },
    ],
  },
]

type Str = {
  group: string; system: string; value: string; atlas: string; baseline: string; note: string
  tab: Record<ViewId, string>; axis: Record<ViewId, string>; head: Record<ViewId, string>
}
const S: Record<Lang, Str> = {
  en: {
    group: 'BeeverBench metric', system: 'System', value: 'Value', atlas: 'Atlas', baseline: 'Baseline',
    note: 'In-house evaluation, 800-message synthetic workspace; LLM-judged.',
    tab: { acc: 'Overall accuracy', mh: 'Multi-hop', lat: 'Latency' },
    axis: {
      acc: 'Accuracy, % of 92 questions · higher is better',
      mh: 'Multi-hop accuracy, % · higher is better',
      lat: 'Mean latency, seconds · lower is better',
    },
    head: {
      acc: 'Atlas (quick) answered 72.0% correctly, 33.4 points above the RAG baseline.',
      mh: 'On multi-hop questions the gap widens: 66.7% against 10.0%.',
      lat: 'Atlas (quick) is also the fastest, at 6.92 s mean; Atlas (deep) is the slowest.',
    },
  },
  'zh-Hant': {
    group: 'BeeverBench 指標', system: '系統', value: '數值', atlas: 'Atlas', baseline: '基線',
    note: '內部評測：800 則訊息的合成工作區；由 LLM 評分。',
    tab: { acc: '整體準確率', mh: '多跳推理', lat: '延遲' },
    axis: {
      acc: '準確率（92 題之百分比）· 越高越好',
      mh: '多跳推理準確率（%）· 越高越好',
      lat: '平均延遲（秒）· 越低越好',
    },
    head: {
      acc: 'Atlas (quick) 答對 72.0%，較 RAG 基線高出 33.4 個百分點。',
      mh: '在多跳推理題上，差距更為擴大：66.7% 對 10.0%。',
      lat: 'Atlas (quick) 同時也是最快的，平均 6.92 秒；Atlas (deep) 則最慢。',
    },
  },
  'zh-Hans': {
    group: 'BeeverBench 指标', system: '系统', value: '数值', atlas: 'Atlas', baseline: '基线',
    note: '内部评测：800 条消息的合成工作区；由 LLM 评分。',
    tab: { acc: '整体准确率', mh: '多跳推理', lat: '延迟' },
    axis: {
      acc: '准确率（92 道题的百分比）· 越高越好',
      mh: '多跳推理准确率（%）· 越高越好',
      lat: '平均延迟（秒）· 越低越好',
    },
    head: {
      acc: 'Atlas (quick) 答对 72.0%，比 RAG 基线高出 33.4 个百分点。',
      mh: '在多跳推理题上，差距进一步拉大：66.7% 对 10.0%。',
      lat: 'Atlas (quick) 同时也是最快的，平均 6.92 秒；Atlas (deep) 则最慢。',
    },
  },
}

const fmt = (v: number, unit: View['unit']) => (unit === '%' ? `${v.toFixed(1)}%` : `${v.toFixed(2)} s`)
const ease = [0.16, 1, 0.3, 1] as const

export function BeeverBenchChart() {
  const reduce = !!useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const [vi, setVi] = useState(0)
  const view = VIEWS[vi]
  const s = S[useLang().lang]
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
    <div className={`bench${inView && !reduce ? ' is-lit' : ''}`} ref={ref}>
      <div className="bench-seg" role="tablist" aria-label={s.group} onKeyDown={onKey}>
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
            <span className="bench-seg__label">{s.tab[v.id]}</span>
          </button>
        ))}
      </div>

      <div id="bench-panel" role="tabpanel" aria-labelledby={`bench-tab-${view.id}`} className="bench-panel">
        <p className="bench-head" aria-live="polite">{s.head[view.id]}</p>

        <div className="bench-legend" aria-hidden>
          <span><i className="bench-sw bench-sw--atlas" />{s.atlas}</span>
          <span><i className="bench-sw" />{s.baseline}</span>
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
                        style={{ animationDelay: `${i * 70}ms` }}
                        initial={false}
                        animate={{ width: `${pct}%` }}
                        transition={reduce ? { duration: 0 } : { duration: 0.7, ease }}
                      />
                      <motion.span
                        className="bench-val tnum"
                        initial={false}
                        animate={{ left: `${pct}%` }}
                        transition={reduce ? { duration: 0 } : { duration: 0.7, ease }}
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
          <p className="bench-axis__title">{s.axis[view.id]}</p>
        </div>

        <table className="sr-only">
          <caption>{s.tab[view.id]}: {s.axis[view.id]}</caption>
          <thead><tr><th scope="col">{s.system}</th><th scope="col">{s.value}</th></tr></thead>
          <tbody>
            {view.rows.map((r) => <tr key={r.id}><th scope="row">{r.name}</th><td>{fmt(r.v, view.unit)}</td></tr>)}
          </tbody>
        </table>
      </div>

      <p className="bench-note">{s.note}</p>
    </div>
  )
}
