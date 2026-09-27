import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import './WalletDeck.css'

/**
 * Figure 3: the Stamplx wallet deck, rebuilt for the browser.
 * Every movement runs on the app's one spring (stiffness 195, damping 22, mass 1).
 * Only transforms (and opacity on the stamp ink) are animated.
 */

const SPRING = { type: 'spring', stiffness: 195, damping: 22, mass: 1 } as const
const INSTANT = { duration: 0 } as const

const PEEK = 62 // visible top band of a covered card
const FACE = 214 // full card height
const OVERLAP = FACE - PEEK // what the next card hides: the reveal distance
const TOP = 16 // deck padding above the first card
const DECK_H = 500 // deck viewport height
const LIFT = 14 // hover lift
const SETTLE = 360 // wait for the spring to settle (≈290 ms) with a little air

type Glyph = 'leaf' | 'cup' | 'boba' | 'bread' | 'bowl'

interface Shop {
  id: string
  en: string
  zh: string
  goal: number
  start: number
  reward: string
  glyph: Glyph
  bg: string
  bg2: string
  fg: string
  sub: string
  pill: string
  stampBg: string
  stampInk: string
  ring: string
  edge: string
  mark: string
}

/** Demo cards in the WALLET 靜 palette. Faces keep their own colours in both site themes. */
const SHOPS: Shop[] = [
  {
    id: 'phoenix', en: 'Golden Phoenix Café', zh: '金鳳茶餐廳', goal: 8, start: 8, reward: 'Free iced milk tea', glyph: 'cup',
    bg: '#8f1d1d', bg2: '#a3292a', fg: '#fbeee0', sub: 'rgba(251,238,224,.72)', pill: 'rgba(255,255,255,.14)',
    stampBg: '#f4cf6b', stampInk: '#7a1717', ring: 'rgba(251,238,224,.5)', edge: 'rgba(255,255,255,.16)', mark: 'brightness(0) invert(1)',
  },
  {
    id: 'brew', en: 'Brew Bros', zh: '咖啡兄弟', goal: 8, start: 7, reward: 'Free hand-drip coffee', glyph: 'leaf',
    bg: '#124324', bg2: '#1f5a36', fg: '#f1efe6', sub: 'rgba(241,239,230,.7)', pill: 'rgba(255,255,255,.13)',
    stampBg: '#cfe6c9', stampInk: '#124324', ring: 'rgba(241,239,230,.48)', edge: 'rgba(255,255,255,.14)', mark: 'brightness(0) invert(1)',
  },
  {
    id: 'pearl', en: 'Pearl Tea', zh: '珍珠奶茶', goal: 10, start: 3, reward: 'Free brown-sugar pearl milk', glyph: 'boba',
    bg: '#efe4cf', bg2: '#f6eedf', fg: '#3b2f22', sub: 'rgba(59,47,34,.66)', pill: 'rgba(59,47,34,.08)',
    stampBg: '#5a4330', stampInk: '#f6eedf', ring: 'rgba(59,47,34,.4)', edge: 'rgba(59,47,34,.10)', mark: 'brightness(0)',
  },
  {
    id: 'bakery', en: 'Morning Bakery', zh: '麥園麵包', goal: 6, start: 5, reward: 'Free pineapple bun', glyph: 'bread',
    bg: '#6b4226', bg2: '#7f5233', fg: '#f7ecdf', sub: 'rgba(247,236,223,.72)', pill: 'rgba(255,255,255,.13)',
    stampBg: '#f0d3a8', stampInk: '#5a361e', ring: 'rgba(247,236,223,.48)', edge: 'rgba(255,255,255,.14)', mark: 'brightness(0) invert(1)',
  },
  {
    id: 'ramen', en: 'Sunrise Ramen', zh: '日初拉麵', goal: 10, start: 4, reward: 'Free extra chashu', glyph: 'bowl',
    bg: '#2b3441', bg2: '#374252', fg: '#eef1f5', sub: 'rgba(238,241,245,.68)', pill: 'rgba(255,255,255,.12)',
    stampBg: '#f2b880', stampInk: '#2b3441', ring: 'rgba(238,241,245,.45)', edge: 'rgba(255,255,255,.12)', mark: 'brightness(0) invert(1)',
  },
]
const BY_ID = Object.fromEntries(SHOPS.map((s) => [s.id, s])) as Record<string, Shop>
const START_ORDER = SHOPS.map((s) => s.id)
const START_COUNTS = Object.fromEntries(SHOPS.map((s) => [s.id, s.start])) as Record<string, number>

/* ── glyphs: one authored family, 20px grid, 1.6 stroke ── */
function ShopGlyph({ glyph, size = 18 }: { glyph: Glyph; size?: number }) {
  const p = { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
  switch (glyph) {
    case 'leaf':
      return <svg {...p}><path d="M4 16C4 9 8.6 4.4 16 4c.3 7.4-4.4 12-12 12Z" /><path d="M4 16l7.2-7.2" /></svg>
    case 'cup':
      return <svg {...p}><path d="M3.8 8h10.4v3.4a4.2 4.2 0 0 1-4.2 4.2H8a4.2 4.2 0 0 1-4.2-4.2Z" /><path d="M14.2 9.2h1a1.9 1.9 0 0 1 0 3.8h-1" /><path d="M3 17.6h13" /><path d="M7.6 3c-.7.9.7 1.6 0 2.6M10.6 3c-.7.9.7 1.6 0 2.6" /></svg>
    case 'boba':
      return <svg {...p}><path d="M5.2 7h9.6l-1.3 10.4H6.5Z" /><path d="M4.2 7h11.6" /><path d="m10.8 7 1.8-4.6" /><circle cx="8.4" cy="14.4" r=".6" /><circle cx="11.4" cy="14.6" r=".6" /><circle cx="10" cy="12.2" r=".6" /></svg>
    case 'bread':
      return <svg {...p}><path d="M4.2 10.6A3.4 3.4 0 0 1 5.8 4.4h8.4a3.4 3.4 0 0 1 1.6 6.2v5.6H4.2Z" /><path d="m7.6 7.6 1.6 1.6M10.8 7.6l1.6 1.6" /></svg>
    case 'bowl':
      return <svg {...p}><path d="M3 10.4h14a7 6 0 0 1-14 0Z" /><path d="M7.4 17.2h5.2" /><path d="M8.6 7.6 15 2.8M11.4 8.2 17.2 4.6" /></svg>
  }
}

const IconStamp = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8.2 3.2h3.6v4.9l3.4 2.1v2.6H4.8v-2.6l3.4-2.1Z" /><path d="M4 16.6h12" />
  </svg>
)
const IconOpen = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3.5" y="3" width="13" height="7" rx="2" /><path d="M3.5 13.5h13M3.5 16.8h13" />
  </svg>
)
const IconReset = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 10a6 6 0 1 0 1.8-4.3" /><path d="M4 3.2v3.4h3.4" />
  </svg>
)
const IconCheck = () => (
  <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m4.5 10.5 3.6 3.6 7.4-8" />
  </svg>
)

type Pressed = { id: string; index: number; key: number } | null
type Drag = { id: string; y: number } | null

export function WalletDeck() {
  const reduce = useReducedMotion() ?? false
  const [order, setOrder] = useState<string[]>(START_ORDER)
  const [counts, setCounts] = useState<Record<string, number>>(START_COUNTS)
  const [openId, setOpenId] = useState<string | null>(null)
  const [revealId, setRevealId] = useState<string | null>(null)
  const [pressed, setPressed] = useState<Pressed>(null)
  const [busy, setBusy] = useState(false)
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [drag, setDrag] = useState<Drag>(null)
  const [announce, setAnnounce] = useState('')
  const [cursor, setCursor] = useState(1) // the first press stamps Brew Bros (7/8 → ready)
  const timers = useRef<number[]>([])
  const deckRef = useRef<HTMLDivElement>(null)
  const orderRef = useRef(order)
  useLayoutEffect(() => { orderRef.current = order }, [order])

  const transition = reduce ? INSTANT : SPRING

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])
  const later = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)) }

  /* next stampable card, cycling through the deck by position */
  const nextPos = useCallback((): number | null => {
    for (let k = 0; k < order.length; k++) {
      const pos = (cursor + k) % order.length
      const id = order[pos]
      if (counts[id] < BY_ID[id].goal) return pos
    }
    return null
  }, [order, counts, cursor])
  const upcoming = nextPos()

  const busyRef = useRef(false)
  const stamp = () => {
    if (busyRef.current || drag) return
    const pos = nextPos()
    if (pos === null) return
    const id = order[pos]
    const shop = BY_ID[id]
    const index = counts[id]
    const after = index + 1
    setCursor((pos + 1) % order.length)
    const msg = `${shop.en} stamped: ${after} of ${shop.goal}.${after >= shop.goal ? ' Ready to redeem.' : ''}`
    const apply = () => {
      setCounts((c) => ({ ...c, [id]: c[id] + 1 }))
      setPressed({ id, index, key: Date.now() })
      setAnnounce(msg)
    }
    setOpenId(null)
    setHoverId(null)
    if (reduce) { apply(); return }
    busyRef.current = true
    setBusy(true)
    setRevealId(id)
    later(SETTLE, apply)
    later(SETTLE + 1000, () => setRevealId(null))
    later(SETTLE + 1000 + SETTLE, () => { busyRef.current = false; setBusy(false) })
  }

  const openNext = () => {
    if (busy) return
    const k = openId ? order.indexOf(openId) : -1
    const id = order[(k + 1) % order.length]
    setOpenId(id)
    setAnnounce(`${BY_ID[id].en} opened.`)
  }

  const reset = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    setOrder(START_ORDER)
    setCounts(START_COUNTS)
    setOpenId(null)
    setRevealId(null)
    setPressed(null)
    busyRef.current = false
    setBusy(false)
    setDrag(null)
    setCursor(1)
    setAnnounce('Deck reset.')
  }

  const onCardClick = (id: string) => {
    if (suppressClick.current) { suppressClick.current = false; return }
    if (busy) return
    if (openId === id) { setOpenId(null); setAnnounce(`${BY_ID[id].en} closed.`); return }
    if (openId) {
      // a tap on the pile below closes the open card, as in Wallet
      setOpenId(null)
      setAnnounce(`${BY_ID[openId].en} closed.`)
      return
    }
    setHoverId(null)
    setOpenId(id)
    setAnnounce(`${BY_ID[id].en} opened: ${counts[id]} of ${BY_ID[id].goal} stamps.`)
  }

  const onRootKey = (e: ReactKeyboardEvent) => {
    if (e.key === 'Escape' && openId) {
      e.preventDefault()
      setAnnounce(`${BY_ID[openId].en} closed.`)
      setOpenId(null)
    }
  }

  const moveCard = (id: string, dir: -1 | 1) => {
    const from = order.indexOf(id)
    const to = from + dir
    if (to < 0 || to >= order.length) return
    const next = order.slice()
    next.splice(from, 1)
    next.splice(to, 0, id)
    setOrder(next)
    setAnnounce(`${BY_ID[id].en} moved to position ${to + 1} of ${order.length}.`)
  }

  const onCardKey = (e: ReactKeyboardEvent, id: string) => {
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && !openId && !busy) {
      e.preventDefault()
      moveCard(id, e.key === 'ArrowUp' ? -1 : 1)
    }
  }

  /* ── drag to reorder: mouse drags after 5px; touch after a 300 ms long-press ── */
  const pending = useRef<{ id: string; pointerId: number; x: number; y: number; startY: number; type: string; timer: number; active: boolean } | null>(null)
  const suppressClick = useRef(false)

  const activate = (el: HTMLElement) => {
    const p = pending.current
    if (!p) return
    p.active = true
    window.clearTimeout(p.timer)
    try { el.setPointerCapture(p.pointerId) } catch { /* pointer already gone */ }
    setHoverId(null)
    setDrag({ id: p.id, y: p.startY })
    if (p.type !== 'mouse' && 'vibrate' in navigator) { try { navigator.vibrate(8) } catch { /* unsupported */ } }
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, id: string) => {
    if (openId || busy || e.button !== 0) return
    const pos = order.indexOf(id)
    const el = e.currentTarget
    const type = e.pointerType
    const timer = type === 'mouse' ? 0 : window.setTimeout(() => activate(el), 300)
    pending.current = { id, pointerId: e.pointerId, x: e.clientX, y: e.clientY, startY: pos * PEEK - LIFT, type, timer, active: false }
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const p = pending.current
    if (!p || p.pointerId !== e.pointerId) return
    const dx = e.clientX - p.x
    const dy = e.clientY - p.y
    if (!p.active) {
      const dist = Math.hypot(dx, dy)
      if (p.type === 'mouse') { if (dist > 5) activate(e.currentTarget) }
      else if (dist > 8) { window.clearTimeout(p.timer); pending.current = null }
      if (!pending.current?.active) return
    }
    const n = orderRef.current.length
    const y = Math.max(-LIFT - 6, Math.min((n - 1) * PEEK + 6, p.startY + dy))
    const target = Math.max(0, Math.min(n - 1, Math.round((y + LIFT * 0.5) / PEEK)))
    const cur = orderRef.current.indexOf(p.id)
    if (target !== cur) {
      const next = orderRef.current.slice()
      next.splice(cur, 1)
      next.splice(target, 0, p.id)
      orderRef.current = next
      setOrder(next)
    }
    setDrag({ id: p.id, y })
  }

  const endDrag = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const p = pending.current
    if (!p || p.pointerId !== e.pointerId) return
    window.clearTimeout(p.timer)
    if (p.active) {
      suppressClick.current = e.type === 'pointerup'
      const pos = orderRef.current.indexOf(p.id)
      setAnnounce(`${BY_ID[p.id].en} moved to position ${pos + 1} of ${orderRef.current.length}.`)
      setDrag(null)
      setCursor(0)
    }
    pending.current = null
  }

  // while a touch drag is live, stop the page from scrolling under the finger
  useEffect(() => {
    const el = deckRef.current
    if (!el) return
    const block = (ev: TouchEvent) => { if (pending.current?.active) ev.preventDefault() }
    el.addEventListener('touchmove', block, { passive: false })
    return () => el.removeEventListener('touchmove', block)
  }, [])

  /* ── layout: one function from state to each card's transform ── */
  const openPos = openId ? order.indexOf(openId) : -1
  const revealPos = revealId ? order.indexOf(revealId) : -1
  const place = (id: string, pos: number): { y: number; scale: number } => {
    if (drag?.id === id) return { y: drag.y, scale: 1.02 }
    if (openPos >= 0) {
      if (pos === openPos) return { y: 0, scale: 1 }
      if (pos < openPos) return { y: -(FACE + TOP + 24), scale: 1 }
      return { y: DECK_H - TOP - 64 + (pos - openPos - 1) * 12, scale: 0.94 }
    }
    if (revealPos >= 0) return { y: pos * PEEK + (pos > revealPos ? OVERLAP : 0), scale: 1 }
    return { y: pos * PEEK - (hoverId === id ? LIFT : 0), scale: 1 }
  }

  let stateLine = `closed · ${PEEK} px peek`
  if (drag) stateLine = `reorder · ${BY_ID[drag.id].en}`
  else if (revealId) stateLine = `reveal · rows below +${OVERLAP} px`
  else if (openId) stateLine = `open · ${BY_ID[openId].en}`

  return (
    <div className="deck-wrap" onKeyDown={onRootKey}>
    <div className="deck">
      <div className="deck-legend">
        <p className="deck-legend__title">Gestures</p>
        <dl className="deck-keys">
          <div><dt>Tap a card</dt><dd>Lifts it and opens it in place</dd></div>
          <div><dt>Tap again, Esc</dt><dd>Drops it back into its slot</dd></div>
          <div><dt>Hover</dt><dd>The peek lifts {LIFT} px</dd></div>
          <div><dt>Drag</dt><dd>Reorder (long-press on touch; Alt + arrow keys)</dd></div>
          <div><dt>Stamp</dt><dd>The rows below part by exactly the hidden overlap, the stamp lands, the deck closes</dd></div>
        </dl>
      </div>

      <div className="deck-stage">
        <div className="deck-stage__bar">
          <img src="img/stamplx-mark.svg" alt="" width={11} height={14} className="deck-stage__mark" />
          <span className="deck-stage__title">Wallet</span>
          <span className="deck-stage__demo">Demo cards</span>
        </div>
        <div className="deck-deck" ref={deckRef} style={{ height: DECK_H }}>
          {order.map((id, pos) => {
            const shop = BY_ID[id]
            const count = counts[id]
            const ready = count >= shop.goal
            const isOpen = openId === id
            const displaced = openPos >= 0 && pos < openPos
            const { y, scale } = place(id, pos)
            const dragging = drag?.id === id
            const style = {
              '--deck-bg': shop.bg, '--deck-bg2': shop.bg2, '--deck-fg': shop.fg, '--deck-sub': shop.sub,
              '--deck-pill': shop.pill, '--deck-ring': shop.ring, '--deck-edge': shop.edge,
              zIndex: dragging ? 20 : pos + 1,
            } as CSSProperties
            return (
              <motion.button
                key={id}
                type="button"
                className={`deck-card${dragging ? ' is-dragging' : ''}${isOpen ? ' is-open' : ''}`}
                style={style}
                initial={false}
                animate={{ y, scale }}
                transition={dragging ? INSTANT : transition}
                aria-expanded={isOpen}
                aria-label={`${shop.en} ${shop.zh}, ${count} of ${shop.goal} stamps${ready ? ', ready to redeem' : ''}. Reward: ${shop.reward}.`}
                inert={displaced}
                onClick={() => onCardClick(id)}
                onKeyDown={(e) => onCardKey(e, id)}
                onPointerEnter={(e) => { if (e.pointerType === 'mouse' && !pending.current) setHoverId(id) }}
                onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHoverId((h) => (h === id ? null : h)) }}
                onPointerDown={(e) => onPointerDown(e, id)}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onContextMenu={(e) => { if (pending.current) e.preventDefault() }}
              >
                <span className="deck-card__band">
                  <span className="deck-mono" style={{ background: shop.stampBg, color: shop.stampInk }}>
                    <ShopGlyph glyph={shop.glyph} size={20} />
                  </span>
                  <span className="deck-names">
                    <span className="deck-en">{shop.en}</span>
                    <span className="deck-zh">
                      <span lang="zh-HK">{shop.zh}</span>
                      <AnimatePresence initial={false}>
                        {ready && (
                          <motion.span
                            className="deck-ready"
                            initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.4, opacity: 0 }}
                            transition={transition}
                          >
                            <IconCheck /> Ready to redeem
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </span>
                  <span className="deck-count tnum">
                    <AnimatePresence initial={false} mode="popLayout">
                      <motion.span
                        key={count}
                        className="deck-count__n"
                        initial={reduce ? false : { y: -10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 10, opacity: 0 }}
                        transition={transition}
                      >
                        {count}
                      </motion.span>
                    </AnimatePresence>
                    <span className="deck-count__goal">/{shop.goal}</span>
                  </span>
                </span>

                <span className="deck-card__body">
                  <span className="deck-grid" style={{ gridTemplateColumns: `repeat(${Math.ceil(shop.goal / 2)}, var(--deck-slot))` }}>
                    {Array.from({ length: shop.goal }, (_, i) => {
                      const filled = i < count
                      if (!filled) return <span key={`e${i}`} className="deck-slot deck-slot--empty tnum">{i + 1}</span>
                      const fresh = !reduce && pressed?.id === id && pressed.index === i
                      return (
                        <span key={`f${i}${fresh ? pressed.key : ''}`} className="deck-slot deck-slot--wrap">
                          {fresh && (
                            <motion.span
                              className="deck-ink"
                              style={{ borderColor: shop.stampBg }}
                              initial={{ scale: 0.9, opacity: 0.9 }}
                              animate={{ scale: 2.1, opacity: 0 }}
                              transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                            />
                          )}
                          <motion.span
                            className="deck-slot deck-slot--filled"
                            style={{ background: shop.stampBg, color: shop.stampInk }}
                            initial={fresh ? { scale: 1.75, opacity: 0, rotate: -16, y: -10 } : false}
                            animate={{ scale: 1, opacity: 1, rotate: 0, y: 0 }}
                            transition={SPRING}
                          >
                            <ShopGlyph glyph={shop.glyph} size={18} />
                          </motion.span>
                        </span>
                      )
                    })}
                  </span>
                  <span className="deck-reward">
                    <span className="deck-reward__text">
                      <span className="deck-reward__k">{ready ? 'Earned' : `${shop.goal - count} to go`}</span>
                      {shop.reward}
                    </span>
                    <img src="img/stamplx-mark.svg" alt="" width={9} height={12} className="deck-card__mark" style={{ filter: shop.mark }} />
                  </span>
                </span>
              </motion.button>
            )
          })}
        </div>
      </div>

      <div className="deck-panel">
        <div className="deck-actions">
          <button type="button" className="deck-btn deck-btn--primary" onClick={stamp} disabled={busy || upcoming === null}>
            <IconStamp /> Stamp
          </button>
          <button type="button" className="deck-btn" onClick={openNext} disabled={busy}>
            <IconOpen /> Open next card
          </button>
          <button type="button" className="deck-btn deck-btn--quiet" onClick={reset}>
            <IconReset /> Reset
          </button>
        </div>
        <p className="deck-next">
          {upcoming === null ? 'Every card is full. Reset to stamp again.' : <>Next stamp lands on <b>{BY_ID[order[upcoming]].en}</b>.</>}
        </p>
        <div className="deck-readout">
          <p aria-label="spring: stiffness 195, damping 22, about 290 ms">
            <span>spring: stiffness 195 ·</span> <span>damping 22 · ≈290 ms</span>
          </p>
          <p className="deck-readout__state">{reduce ? 'reduced motion · instant' : stateLine}</p>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">{announce}</p>
    </div>
    </div>
  )
}
