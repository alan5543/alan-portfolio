import { useRef } from 'react'
import type { CSSProperties } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import './BotOrNotChart.css'

/**
 * Figure 4: BotOrNot staircase. Share of generated tweets GPT-4o judged human,
 * as each technique stacks on the last. Real results from the study.
 */
const STEPS = [
  { label: 'Phi-3.5-mini base', value: 4 },
  { label: 'Fine-tuned on 50k quality tweets', value: 10 },
  { label: 'Fine-tuned on 100k broad tweets', value: 20 },
  { label: '+ RAG (Wikipedia + news)', value: 32 },
  { label: '+ Lexical post-processing', value: 34 },
]
const MAX = 40
const TICKS = [0, 10, 20, 30, 40]
const EASE = [0.16, 1, 0.3, 1] as const
const STAGGER = 0.24

const pct = (v: number) => `${(v / MAX) * 100}%`

export function BotOrNotChart() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.45 })
  const reduce = useReducedMotion() ?? false
  const on = reduce || inView

  return (
    <div className="bot-wrap">
    <div className="bot" ref={ref}>
      <ol className="bot-rows">
        {STEPS.map((s, i) => {
          const prev = i > 0 ? STEPS[i - 1].value : null
          const delta = prev === null ? null : s.value - prev
          const last = i === STEPS.length - 1
          const d = reduce ? 0 : 0.1 + i * STAGGER
          const t = (extra: number, dur = 0.7) => (reduce ? { duration: 0 } : { duration: dur, ease: EASE, delay: d + extra })
          return (
            <li key={s.label} className={`bot-row${last ? ' is-final' : ''}`} style={{ '--v': pct(s.value), '--p': prev === null ? '0%' : pct(prev) } as CSSProperties}>
              <span className="bot-label">{s.label}</span>
              <span className="bot-track" aria-hidden="true">
                {prev !== null && (
                  <motion.span className="bot-riser" initial={false} animate={{ scaleY: on ? 1 : 0 }} transition={t(-0.08, 0.34)} />
                )}
                <motion.span className="bot-bar" initial={false} animate={{ scaleX: on ? 1 : 0 }} transition={t(0, 0.8)} />
                {prev !== null && (
                  <motion.span className="bot-was" initial={false} animate={{ opacity: on ? 1 : 0 }} transition={t(0.3, 0.3)} />
                )}
                {delta !== null && (
                  <motion.span className="bot-delta tnum" initial={false} animate={{ opacity: on ? 1 : 0, x: on ? 0 : -6 }} transition={t(0.42, 0.5)}>
                    +{delta}
                  </motion.span>
                )}
              </span>
              <motion.span className="bot-value tnum" initial={false} animate={{ opacity: on ? 1 : 0 }} transition={t(0.2, 0.4)}>
                {s.value}%
              </motion.span>
              <span className="sr-only">{delta !== null ? `, up ${delta} points` : ''}</span>
            </li>
          )
        })}
      </ol>
      <div className="bot-axis" aria-hidden="true">
        <span className="bot-axis__line">
          {TICKS.map((v) => (
            <span key={v} className="bot-tick tnum" style={{ left: pct(v) }}>{v}{v === MAX ? '%' : ''}</span>
          ))}
        </span>
      </div>
      <p className="bot-note">Share of generated tweets GPT-4o judged human. Green figures are percentage points gained over the row above.</p>
    </div>
    </div>
  )
}
