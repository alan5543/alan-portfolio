import { useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from 'motion/react'
import { contact, revisions, type Revision } from '../data/content'
import { IconArrow } from '../components/icons'
import './RevisionHistory.css'

type Filter = 'all' | 'ai' | 'mobile' | 'school'
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'school', label: 'Education' },
]
const LANE_NAME: Record<Revision['lane'], string> = { ai: 'AI', mobile: 'Mobile', both: 'AI and mobile', school: 'Education' }
const EASE = [0.16, 1, 0.3, 1] as const

const matches = (r: Revision, f: Filter) =>
  f === 'all' || r.lane === f || (r.lane === 'both' && (f === 'ai' || f === 'mobile'))

const fmtBytes = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toLocaleString('en-US')}`

export function RevisionHistory() {
  const reduce = useReducedMotion()
  const listRef = useRef<HTMLDivElement>(null)
  const inView = useInView(listRef, { once: true, margin: '0px 0px -10% 0px' })
  const [filter, setFilter] = useState<Filter>('all')
  const [open, setOpen] = useState<Set<string>>(() => new Set())

  const shown = revisions.filter((r) => matches(r, filter))
  const toggle = (hash: string) =>
    setOpen((s) => { const n = new Set(s); if (n.has(hash)) n.delete(hash); else n.add(hash); return n })

  const t = (d = 0) => (reduce ? { duration: 0 } : { duration: 0.5, ease: EASE, delay: d })

  return (
    <div className="rev">
      <div className="rev-top">
        <div className="rev-filters" role="group" aria-label="Filter revisions">
          {FILTERS.map((f, i) => (
            <span key={f.id} className="rev-filters__item">
              {i > 0 && <span className="rev-dot" aria-hidden>·</span>}
              <button
                type="button"
                className={`rev-chip${filter === f.id ? ' is-on' : ''}`}
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
              >
                {f.id !== 'all' && <span className={`rev-lane rev-lane--${f.id}`} aria-hidden />}
                {f.label}
                <span className="rev-chip__n tnum">{revisions.filter((r) => matches(r, f.id)).length}</span>
              </button>
            </span>
          ))}
        </div>
        <p className="rev-help">
          <b>cur</b> = live in the current article, <b>diff</b> = show what this revision added.
        </p>
      </div>

      <div ref={listRef} className="rev-listwrap">
        <p className="sr-only" aria-live="polite">{shown.length} revisions shown</p>
        <LayoutGroup>
          <ul className="rev-list">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((r, i) => {
                const isOpen = open.has(r.hash)
                const big = Math.abs(r.bytes) >= 500
                const panelId = `rev-diff-${r.hash}`
                return (
                  <motion.li
                    key={r.hash}
                    layout={reduce ? false : 'position'}
                    className={`rev-row${isOpen ? ' is-open' : ''}${i === 0 && filter === 'all' ? ' is-latest' : ''}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    exit={{ opacity: 0, transition: t(0) }}
                    transition={{ ...t(inView ? Math.min(i, 8) * 0.06 : 0), layout: t(0) }}
                  >
                    <div className="rev-line">
                      <span className={`rev-lane rev-lane--${r.lane}`} title={LANE_NAME[r.lane]}>
                        <span className="sr-only">{LANE_NAME[r.lane]}</span>
                      </span>
                      <span className="rev-links">
                        (<span className="rev-cur">cur</span>
                        <span className="rev-pipe" aria-hidden> | </span>
                        <button
                          type="button"
                          className="rev-diffbtn"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          aria-label={`${isOpen ? 'Hide' : 'Show'} diff for ${r.title}, ${r.org}`}
                          onClick={() => toggle(r.hash)}
                        >diff</button>)
                      </span>
                      <time className="rev-date mono tnum" dateTime={r.date}>{r.date}</time>
                      <code className="rev-hash mono">{r.hash}</code>
                      <span className="rev-user">
                        <a href="#top">Alan Yang</a>{' '}
                        <span className="rev-userlinks">(<a href="#talk">talk</a> | <a href={contact.github} target="_blank" rel="noreferrer">contribs</a>)</span>
                      </span>
                      <span className={`rev-bytes tnum${big ? ' is-big' : ''}`} aria-label={`${fmtBytes(r.bytes)} bytes`}>({fmtBytes(r.bytes)})</span>
                      <span className="rev-summary">
                        <b>{r.title}, {r.org}</b>
                        <span className="rev-summary__sep" aria-hidden> · </span>
                        <span className="rev-summary__text">{r.summary}</span>
                      </span>
                    </div>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          className="rev-diff"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={reduce ? { duration: 0 } : { height: { duration: 0.45, ease: EASE }, opacity: { duration: 0.25 } }}
                        >
                          <div className="rev-diff__inner">
                            <div className="rev-diff__head">
                              <span>Revision as of <span className="mono tnum">{r.date}</span> (<span className="mono">{r.hash}</span>)</span>
                              <span className="rev-diff__bytes tnum">{fmtBytes(r.bytes)} bytes</span>
                            </div>
                            <table className="rev-diff__table">
                              <tbody>
                                <DiffLine k="Title" v={r.title} />
                                <DiffLine k="Org" v={r.org} />
                                <DiffLine k="Lane" v={LANE_NAME[r.lane]} />
                                <DiffLine k="Summary" v={r.summary} />
                              </tbody>
                            </table>
                            <a className="rev-diff__read" href={`#${r.anchor}`}>
                              Read section <IconArrow width={14} height={14} />
                            </a>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>
        </LayoutGroup>
      </div>
    </div>
  )
}

function DiffLine({ k, v }: { k: string; v: string }) {
  return (
    <tr>
      <td className="rev-diff__sign mono" aria-hidden>+</td>
      <td className="rev-diff__text"><span className="sr-only">Added: </span><span className="rev-diff__key">{k}:</span> {v}</td>
    </tr>
  )
}
