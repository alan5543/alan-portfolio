import { useRef } from 'react'
import type { CSSProperties } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { useLang, type Lang } from '../i18n/lang'
import './BotOrNotChart.css'

/**
 * Figure 4: BotOrNot staircase. Share of generated tweets GPT-4o judged human,
 * as each technique stacks on the last. Real results from the study.
 * Every bar and value renders at its final state by default; scroll-in only
 * adds a short settle (from 85%) as an enhancement.
 */
const VALUES = [4, 10, 20, 32, 34]
const MAX = 40
const TICKS = [0, 10, 20, 30, 40]

const S: Record<Lang, { steps: string[]; up: (d: number) => string; note: string; label: string }> = {
  en: {
    steps: ['Phi-3.5-mini base', 'Fine-tuned on 50k quality tweets', 'Fine-tuned on 100k broad tweets', '+ RAG (Wikipedia + news)', '+ Lexical post-processing'],
    up: (d) => `, up ${d} points`,
    note: 'Share of generated tweets GPT-4o judged human. Green figures are percentage points gained over the row above.',
    label: 'Share of tweets judged human, by technique',
  },
  'zh-Hant': {
    steps: ['Phi-3.5-mini 基礎模型', '以 5 萬則優質推文微調', '以 10 萬則廣泛推文微調', '+ RAG（Wikipedia + 新聞）', '+ 詞彙後處理'],
    up: (d) => `，上升 ${d} 個百分點`,
    note: 'GPT-4o 判定為真人所寫的生成推文比例。綠色數字為相對上一列所增加的百分點。',
    label: '各項技術下被判定為真人的推文比例',
  },
  'zh-Hans': {
    steps: ['Phi-3.5-mini 基础模型', '用 5 万条优质推文微调', '用 10 万条广泛推文微调', '+ RAG（Wikipedia + 新闻）', '+ 词汇后处理'],
    up: (d) => `，上升 ${d} 个百分点`,
    note: 'GPT-4o 判定为真人所写的生成推文比例。绿色数字为相对上一行增加的百分点。',
    label: '各项技术下被判定为真人的推文比例',
  },
}

const pct = (v: number) => `${(v / MAX) * 100}%`

export function BotOrNotChart() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.45 })
  const reduce = useReducedMotion() ?? false
  const s = S[useLang().lang]

  return (
    <div className="bot-wrap">
      <div className={`bot${inView && !reduce ? ' is-lit' : ''}`} ref={ref}>
        <ol className="bot-rows" aria-label={s.label}>
          {VALUES.map((value, i) => {
            const prev = i > 0 ? VALUES[i - 1] : null
            const delta = prev === null ? null : value - prev
            const last = i === VALUES.length - 1
            return (
              <li
                key={i}
                className={`bot-row${last ? ' is-final' : ''}`}
                style={{ '--v': pct(value), '--p': prev === null ? '0%' : pct(prev), '--i': i } as CSSProperties}
              >
                <span className="bot-label">{s.steps[i]}</span>
                <span className="bot-track" aria-hidden="true">
                  {prev !== null && <span className="bot-riser" />}
                  <span className="bot-bar" />
                  {prev !== null && <span className="bot-was" />}
                  {delta !== null && <span className="bot-delta tnum">+{delta}</span>}
                </span>
                <span className="bot-value tnum">{value}%</span>
                {delta !== null && <span className="sr-only">{s.up(delta)}</span>}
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
        <p className="bot-note">{s.note}</p>
      </div>
    </div>
  )
}
