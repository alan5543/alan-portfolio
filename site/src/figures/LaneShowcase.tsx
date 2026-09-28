import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { useLang } from '../i18n/lang'
import './LaneShowcase.css'

/**
 * "Two lanes, one engineer": two specimen plates directly under At a glance.
 * Left: Atlas's pipeline in miniature (chat → highlighted facts → cited wiki line → graph), a ~5 s WAAPI loop.
 * Right: a three-card Stamplx wallet stack on the app's own spring; hover or tap fans it and a stamp lands.
 * Both plates rest at their final state (reduced motion, before scroll-in, screenshots).
 */

const S = {
  en: {
    chat: 'Chat', wiki: 'Cited wiki + graph',
    aiAlt: 'Animation: three chat messages have facts highlighted, the facts fly into a wiki line that gains a citation, and a small knowledge graph draws its edges.',
    fan: 'Fan the demo wallet cards and land a stamp', demo: 'Demo cards', hint: 'Hover or tap',
    stamped: 'Stamp landed on Brew Bros: 8 of 8, ready to redeem.',
  },
  'zh-Hant': {
    chat: '對話', wiki: '附引用的維基 + 圖譜',
    aiAlt: '動畫：三則對話訊息中的事實被標示出來，飛入一行維基文字並加上引用標註，隨後一個小型知識圖譜連起邊線。',
    fan: '展開示範錢包卡片並蓋上印章', demo: '示範卡片', hint: '懸停或輕按',
    stamped: 'Brew Bros 已蓋章：8/8，可以兌換。',
  },
  'zh-Hans': {
    chat: '对话', wiki: '带引用的维基 + 图谱',
    aiAlt: '动画：三条对话消息中的事实被标出，飞入一行维基文字并加上引用标注，随后一个小型知识图谱连起边线。',
    fan: '展开示例钱包卡片并盖上印章', demo: '示例卡片', hint: '悬停或轻点',
    stamped: 'Brew Bros 已盖章：8/8，可以兑换。',
  },
} as const

/* ─────────────────────────── Agent memory: the pipeline in miniature ─────────────────────────── */

const D = 5400
const EASE = 'cubic-bezier(.16,1,.3,1)'
type Frame = Keyframe & { offset: number }
const at = (ms: number) => Math.min(1, Math.max(0, ms / D))
/** Hidden until `start`, eases into its resting state over `dur`, then holds. */
function reveal(from: Keyframe, to: Keyframe, start: number, dur: number, mid?: Keyframe): Frame[] {
  const f: Frame[] = [{ ...from, offset: 0 }, { ...from, offset: at(start), easing: EASE }]
  if (mid) f.push({ ...mid, offset: at(start + dur * 0.5), easing: EASE })
  f.push({ ...to, offset: at(start + dur) }, { ...to, offset: 1 })
  return f
}

/* Bubble "fact" bars (where the highlighter lands) and the wiki slots their chips snap into. */
const BUBBLES = [
  { y: 28, w: 110, bars: [[40, 52]], fact: [98, 32] },
  { y: 76, w: 92, bars: [[40, 30], [104, 10]], fact: [74, 26] },
  { y: 124, w: 116, bars: [[40, 26], [118, 20]], fact: [70, 44] },
] as const
const SLOTS = [
  { x: 234, y: 66, w: 32 },
  { x: 192, y: 82, w: 26 },
  { x: 262, y: 82, w: 44 },
] as const
const NODES = [[214, 146], [262, 126], [312, 150]] as const
const EDGES = [[0, 1], [1, 2], [0, 2]] as const

export function MemoryLoop() {
  const { lang } = useLang()
  const s = S[lang]
  const reduce = useReducedMotion()
  const ref = useRef<SVGSVGElement>(null)
  const anims = useRef<Animation[]>([])

  useEffect(() => {
    const svg = ref.current
    if (!svg || reduce || typeof svg.animate !== 'function') return
    const q = (k: string) => svg.querySelector<SVGElement>(`[data-k="${k}"]`)
    const run = (k: string, frames: Frame[]) => {
      const el = q(k)
      if (!el) return
      const a = el.animate(frames, { duration: D, iterations: Infinity, fill: 'both' })
      a.pause()
      anims.current.push(a)
    }
    BUBBLES.forEach((_, i) => {
      run(`bub${i}`, reveal({ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }, 120 + i * 320, 520))
      run(`hl${i}`, reveal({ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }, 1350 + i * 200, 420))
      const b = BUBBLES[i], sl = SLOTS[i]
      const dx = b.fact[0] - sl.x, dy = b.y + 8 - sl.y
      run(`chip${i}`, reveal(
        { opacity: 0, transform: `translate(${dx}px, ${dy}px)` },
        { opacity: 1, transform: 'translate(0, 0)' },
        2050 + i * 170, 760,
        { opacity: 1, transform: `translate(${dx * 0.45}px, ${dy * 0.5 - 22}px)` },
      ))
    })
    run('cite', reveal({ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1)' }, 3050, 420))
    run('line', reveal({ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }, 2900, 520))
    NODES.forEach((_, i) => run(`n${i}`, reveal({ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'scale(1)' }, 3250 + i * 140, 420)))
    EDGES.forEach((_, i) => run(`e${i}`, reveal({ strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 3500 + i * 170, 520)))
    run('all', [
      { opacity: 1, offset: 0 }, { opacity: 1, offset: at(4900), easing: 'ease-in' }, { opacity: 0, offset: at(5300) }, { opacity: 0, offset: 1 },
    ])
    // Open on the resting frame so the first thing a visitor sees is the finished picture, then loop.
    anims.current.forEach((a) => { a.currentTime = 4300 })

    const io = new IntersectionObserver(([en]) => {
      anims.current.forEach((a) => (en.isIntersecting ? a.play() : a.pause()))
    }, { threshold: 0.2 })
    io.observe(svg)
    return () => { io.disconnect(); anims.current.forEach((a) => a.cancel()); anims.current = [] }
  }, [reduce])

  return (
    <svg ref={ref} className="lane-mem" viewBox="0 0 360 212" role="img" aria-label={s.aiAlt} preserveAspectRatio="xMidYMid meet">
      <g data-k="all">
        {/* the compiled page */}
        <g className="lane-page">
          <rect className="lane-page__card" x="178" y="18" width="164" height="166" rx="2" />
          <rect className="lane-page__title" x="192" y="32" width="72" height="9" rx="1" />
          <rect className="lane-page__rule" x="192" y="49" width="136" height="1" />
          <rect className="lane-bar" x="192" y="68" width="38" height="6" rx="1" />
          <rect className="lane-bar" x="270" y="68" width="58" height="6" rx="1" />
          <rect className="lane-bar" x="222" y="84" width="36" height="6" rx="1" />
          <rect className="lane-bar lane-bar--soft" x="192" y="100" width="118" height="6" rx="1" />
          {SLOTS.map((sl, i) => <rect key={i} className="lane-slot" x={sl.x + .5} y={sl.y + .5} width={sl.w - 1} height="9" rx="1.5" />)}
          <rect className="lane-page__line" data-k="line" x="192" y="112" width="136" height="1" />
          <text className="lane-cite" data-k="cite" x="310" y="82">[1]</text>
          <g className="lane-graph">
            {EDGES.map(([a, b], i) => (
              <line key={i} data-k={`e${i}`} className="lane-edge" pathLength={1}
                x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} />
            ))}
            {NODES.map(([x, y], i) => (
              <circle key={i} data-k={`n${i}`} className={`lane-node${i === 1 ? ' lane-node--hot' : ''}`} cx={x} cy={y} r={i === 1 ? 7 : 5} />
            ))}
          </g>
        </g>

        <path className="lane-flow" d="M154 100h16M166 96l4 4-4 4" />

        {/* the conversation */}
        {BUBBLES.map((b, i) => (
          <g key={i} data-k={`bub${i}`} className="lane-bub">
            <circle className="lane-bub__who" cx="18" cy={b.y + 12} r="7" />
            <rect className="lane-bub__box" x="30" y={b.y} width={b.w} height="24" rx="7" />
            {b.bars.map(([x, w], j) => <rect key={j} className="lane-bar" x={x} y={b.y + 9} width={w} height="6" rx="1" />)}
            <rect data-k={`hl${i}`} className="lane-hl" x={b.fact[0] - 2} y={b.y + 6} width={b.fact[1] + 4} height="12" rx="1.5" />
            <rect className="lane-bar lane-bar--fact" x={b.fact[0]} y={b.y + 9} width={b.fact[1]} height="6" rx="1" />
          </g>
        ))}

        {/* facts in flight: they rest in their wiki slots */}
        {SLOTS.map((sl, i) => (
          <g key={i} data-k={`chip${i}`} className="lane-chip">
            <rect x={sl.x} y={sl.y} width={sl.w} height="10" rx="1.5" />
          </g>
        ))}
      </g>
      <text className="lane-cap" x="86" y="204" textAnchor="middle">{s.chat}</text>
      <text className="lane-cap" x="260" y="204" textAnchor="middle">{s.wiki}</text>
    </svg>
  )
}

/* ─────────────────────────── Mobile feel: the wallet stack ─────────────────────────── */

const SPRING = { type: 'spring', stiffness: 195, damping: 22, mass: 1 } as const
const INSTANT = { duration: 0 } as const

/** Back to front. Faces are the Stamplx demo palette and keep their colours in both themes. */
const CARDS = [
  { en: 'Pearl Tea', zh: '珍珠奶茶', bg: '#f3ead8', fg: '#3b2f22', sub: 'rgba(59,47,34,.62)', dot: '#5a4330', dotInk: '#f6eedf', empty: 'rgba(59,47,34,.22)', mark: 'brightness(0)', n: 3, goal: 10 },
  { en: 'Golden Phoenix Café', zh: '金鳳茶餐廳', bg: '#8f1d1d', fg: '#fbeee0', sub: 'rgba(251,238,224,.7)', dot: '#f4cf6b', dotInk: '#7a1717', empty: 'rgba(251,238,224,.3)', mark: 'brightness(0) invert(1)', n: 5, goal: 8 },
  { en: 'Brew Bros', zh: '咖啡兄弟', bg: '#124324', fg: '#f1efe6', sub: 'rgba(241,239,230,.7)', dot: '#cfe6c9', dotInk: '#124324', empty: 'rgba(241,239,230,.3)', mark: 'brightness(0) invert(1)', n: 7, goal: 8 },
] as const
const REST = [{ y: -80, r: 0, x: 0 }, { y: -54, r: 0, x: 0 }, { y: -28, r: 0, x: 0 }]
const FAN = [{ y: -100, r: -3, x: -8 }, { y: -51, r: 1.4, x: 6 }, { y: -2, r: -0.6, x: 0 }]

export function WalletStack() {
  const { lang } = useLang()
  const s = S[lang]
  const reduce = !!useReducedMotion()
  const ref = useRef<HTMLButtonElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const [fanned, setFanned] = useState(reduce)
  const [stamped, setStamped] = useState(reduce)
  const touched = useRef(false)

  useEffect(() => { if (reduce) { setFanned(true); setStamped(true) } }, [reduce])

  // The stamp lands once the fan has mostly opened; closing lifts it again so the demo repeats.
  useEffect(() => {
    if (reduce) return
    if (!fanned) { setStamped(false); return }
    const t = window.setTimeout(() => setStamped(true), 300)
    return () => window.clearTimeout(t)
  }, [fanned, reduce])

  // One gentle, unprompted demo when the plate first comes into view.
  useEffect(() => {
    if (!inView || reduce) return
    const a = window.setTimeout(() => { if (!touched.current) setFanned(true) }, 450)
    const b = window.setTimeout(() => { if (!touched.current) setFanned(false) }, 2700)
    return () => { window.clearTimeout(a); window.clearTimeout(b) }
  }, [inView, reduce])

  const set = (v: boolean) => { touched.current = true; if (!reduce) setFanned(v) }
  const pos = fanned ? FAN : REST

  return (
    <>
      <button
        ref={ref}
        type="button"
        className={`lane-wallet${fanned ? ' is-fanned' : ''}`}
        aria-label={s.fan}
        aria-pressed={fanned}
        onClick={() => set(!fanned)}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') set(true) }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') set(false) }}
      >
        {CARDS.map((card, i) => {
          const front = i === CARDS.length - 1
          const count = front && stamped ? card.n + 1 : card.n
          return (
            <motion.span
              key={card.en}
              className="lane-card"
              style={{ background: card.bg, color: card.fg, zIndex: i }}
              initial={false}
              animate={{ y: pos[i].y, x: pos[i].x, rotate: pos[i].r, scale: fanned ? 1 : 1 - (CARDS.length - 1 - i) * 0.04 }}
              transition={reduce ? INSTANT : { ...SPRING, delay: fanned ? (CARDS.length - 1 - i) * 0.035 : i * 0.03 }}
            >
              <span className="lane-card__top">
                <span className="lane-card__badge" style={{ background: card.dot }}>
                  <img src="img/stamplx-mark.svg" alt="" width={8} height={10} style={{ filter: card.dotInk === '#f6eedf' ? 'brightness(0) invert(1)' : 'brightness(0)', opacity: .8 }} />
                </span>
                <span className="lane-card__name">
                  <b>{card.en}</b>
                  <span style={{ color: card.sub }}>{card.zh}</span>
                </span>
                <span className="lane-card__count tnum" style={{ color: card.sub }}>
                  <b style={{ color: card.fg }}>{count}</b>/{card.goal}
                </span>
              </span>
              <span className="lane-card__dots" aria-hidden>
                {Array.from({ length: card.goal }, (_, d) => {
                  const landing = front && d === card.n
                  const filled = d < card.n
                  return (
                    <span key={d} className="lane-dot" style={{ borderColor: card.empty }}>
                      {(filled || landing) && (
                        <motion.span
                          className="lane-dot__ink"
                          style={{ background: card.dot, color: card.dotInk }}
                          initial={false}
                          animate={landing
                            ? stamped ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 0, scale: 2.1, rotate: -24 }
                            : { opacity: 1, scale: 1, rotate: 0 }}
                          transition={reduce ? INSTANT : landing && stamped ? SPRING : { duration: 0.2 }}
                        >
                          <svg viewBox="0 0 12 12" width="9" height="9" aria-hidden><path d="m3 6.3 2 2 4-4.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </motion.span>
                      )}
                      {landing && (
                        <motion.span
                          className="lane-dot__ring"
                          style={{ borderColor: card.dot }}
                          initial={false}
                          animate={stamped && !reduce ? { opacity: [0, .9, 0], scale: [0.6, 1.9, 2.4] } : { opacity: 0, scale: 0.6 }}
                          transition={stamped && !reduce ? { duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.08 } : INSTANT}
                        />
                      )}
                    </span>
                  )
                })}
              </span>
              <img className="lane-card__mark" src="img/stamplx-mark.svg" alt="" width={9} height={12} style={{ filter: card.mark }} />
            </motion.span>
          )
        })}
      </button>
      <p className="lane-note" aria-hidden>{s.demo} · {s.hint}</p>
      <p className="sr-only" aria-live="polite">{stamped && !reduce && touched.current ? s.stamped : ''}</p>
    </>
  )
}
