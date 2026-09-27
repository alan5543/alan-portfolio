/**
 * Ask Atlas: a command palette that runs Alan's product idea live, client-side.
 * BM25 retrieval over the atomic facts in content.ts, a visible retrieval trace whose
 * line weight encodes confidence (the particle-detector rule), a cited answer composed
 * only from retrieved facts, and an honest abstention when nothing clears the threshold.
 */
import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState,
  type KeyboardEvent as ReactKeyboardEvent, type ReactNode,
} from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { contact, entities, facts, refs, type Fact } from '../data/content'
import { IconArrow, IconDoc, IconMail, IconMoon, IconSearch, IconSun } from '../components/icons'
import './AskAtlas.css'

/* ───────────────────────── Retrieval ───────────────────────── */

const STOP = new Set((
  'a an the is are was were be been being of to in on at for from by with and or but not no do does did doing done has have had ' +
  'what whats which who whom whose when where why how i im me my you your he hes him his she her it its they them their this that ' +
  'these those there here about any anything tell show give can could would should will shall may might much many some more most ' +
  'very really just also so than then as if into over out up down alan yang alans get got strong good great know please like ' +
  'project projects build built make made experience background describe summary summarise summarize explain fit'
).split(' '))

/** Light synonym expansion. Expanded terms count at half weight. */
const SYN: Record<string, string[]> = {
  mobile: ['react native', 'android', 'ios', 'swift', 'kotlin', 'expo'],
  app: ['mobile', 'android', 'ios'],
  ai: ['llm', 'agent', 'memory', 'rag'],
  ml: ['llm', 'fine', 'tuning'],
  contact: ['email', 'phone', 'hire', 'reach'],
  hire: ['contact', 'email'],
  email: ['contact'],
  benchmark: ['eval', 'accuracy'],
  eval: ['benchmark', 'accuracy'],
  result: ['accuracy', 'benchmark'],
  study: ['education', 'degree'],
  studied: ['education', 'degree'],
  education: ['degree', 'school'],
  school: ['education', 'degree'],
  job: ['role', 'current'],
  fast: ['performance', 'latency'],
  speed: ['performance', 'latency'],
  live: ['toronto'],
  based: ['toronto'],
}

function stem(w: string) {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) return w.slice(0, -1)
  return w
}
const words = (s: string) => s.toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9]+/).filter(Boolean)
const tok = (s: string) => words(s).map(stem)

type Doc = { fact: Fact; tf: Map<string, number>; len: number }
const DOCS: Doc[] = facts.map((f) => {
  const names = f.entities.map((id) => entities.find((e) => e.id === id)?.name ?? '').join(' ')
  // Tags and entity names are the curated signal, so they count twice.
  const toks = [...tok(f.text), ...tok(f.tags.join(' ')), ...tok(f.tags.join(' ')), ...tok(names), ...tok(names)]
  const tf = new Map<string, number>()
  toks.forEach((t) => tf.set(t, (tf.get(t) ?? 0) + 1))
  return { fact: f, tf, len: toks.length }
})
const N = DOCS.length
const AVGDL = DOCS.reduce((s, d) => s + d.len, 0) / N
const DF = new Map<string, number>()
DOCS.forEach((d) => d.tf.forEach((_, t) => DF.set(t, (DF.get(t) ?? 0) + 1)))
const idf = (t: string) => { const n = DF.get(t) ?? 0; return Math.log(1 + (N - n + 0.5) / (n + 0.5)) }

const THRESHOLD = 0.4
/** Scores are floored for display so a shown score never rounds up past the threshold. */
const fmt = (c: number) => (Math.floor(c * 100) / 100).toFixed(2)

type Hit = { fact: Fact; conf: number; score: number }
type Retrieval = { terms: string[]; expanded: string[]; missing: string[]; hits: Hit[]; ms: number; abstain: boolean }

function retrieve(q: string): Retrieval {
  const t0 = performance.now()
  const raw = [...new Set(words(q).filter((w) => w.length > 1 && !STOP.has(w)))]
  const base = [...new Set(raw.map(stem))]
  const terms = new Map<string, { w: number; from: string }>()
  base.forEach((t) => terms.set(t, { w: 1, from: t }))
  const expandedWords: string[] = []
  raw.forEach((w) => (SYN[w] ?? SYN[stem(w)] ?? []).forEach((s) => {
    let added = false
    tok(s).forEach((st) => { if (!terms.has(st)) { terms.set(st, { w: 0.5, from: stem(w) }); added = true } })
    if (added) expandedWords.push(s)
  }))
  const definitional = /^\s*what(s| is| are)\b/i.test(q.replace(/[’']/g, ''))
  const k1 = 1.2, b = 0.75
  const hits = DOCS.map((d) => {
    let score = 0
    const covered = new Set<string>()
    terms.forEach(({ w, from }, t) => {
      const f = d.tf.get(t)
      if (!f) return
      score += w * idf(t) * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / AVGDL))
      covered.add(from)
    })
    // Confidence: saturating BM25, scaled by how much of the question the fact covers.
    const coverage = base.length ? covered.size / base.length : 0
    const boost = definitional && d.fact.tags.some((t) => t === 'how' || t === 'architecture') ? 1.15 : 1
    const conf = Math.min(1, (1 - Math.exp(-score / 2.2)) * coverage * coverage * boost)
    return { fact: d.fact, conf, score }
  }).filter((h) => h.score > 0).sort((a, b) => b.conf - a.conf).slice(0, 4)
  const abstain = !hits.length || hits[0].conf < THRESHOLD
  // Terms the corpus has never seen, directly or through a synonym: the honest reason to abstain.
  const missing = raw.filter((w) => ![...terms].some(([t, v]) => v.from === stem(w) && DF.has(t)))
  return { terms: raw, expanded: expandedWords, missing, hits, ms: performance.now() - t0, abstain }
}

/* ───────────────────────── Static content ───────────────────────── */

const SUGGESTIONS = [
  'What is Beever Atlas?',
  'Is he strong at mobile?',
  'What were the benchmark results?',
  'What did he do at Lalamove?',
  'How do I contact him?',
]
const SECTIONS: [string, string][] = [
  ['career', 'Career'], ['beever-ai', 'Beever AI'], ['stamplx', 'Stamplx'], ['mcgill', 'McGill'],
  ['works', 'Selected works'], ['graph', 'Knowledge graph'], ['history', 'Revision history'],
  ['talk', 'Talk'], ['references', 'References'],
]

/* ───────────────────────── Context ───────────────────────── */

type AskApi = { open: (q?: string) => void }
const Ctx = createContext<AskApi>({ open: () => {} })
// eslint-disable-next-line react-refresh/only-export-components
export const useAsk = () => useContext(Ctx)

function isTypingTarget(t: EventTarget | null) {
  const el = t as HTMLElement | null
  if (!el) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

export function AskProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; q: string; n: number }>({ open: false, q: '', n: 0 })
  const opener = useRef<HTMLElement | null>(null)
  const openRef = useRef(false)
  useEffect(() => { openRef.current = state.open }, [state.open])

  const open = useCallback((q?: string) => {
    setState((s) => {
      if (!s.open) opener.current = document.activeElement as HTMLElement | null
      return { open: true, q: q ?? '', n: s.n + 1 }
    })
  }, [])
  // Focus returns to the opener the moment the palette closes, not after the exit animation,
  // so a quick reopen can't have its input focus stolen by the outgoing panel.
  const restoreFocus = useCallback(() => {
    const el = opener.current
    if (el && el !== document.body && document.contains(el)) el.focus({ preventScroll: true })
  }, [])
  const close = useCallback(() => { setState((s) => ({ ...s, open: false })); restoreFocus() }, [restoreFocus])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (openRef.current) { close(); return }
        open()
        return
      }
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !isTypingTarget(e.target)) {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close])

  // Lock page scroll while the palette is up.
  useEffect(() => {
    if (!state.open) return
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    return () => { html.style.overflow = prev }
  }, [state.open])

  const api = useMemo(() => ({ open }), [open])

  return (
    <Ctx.Provider value={api}>
      {children}
      <AnimatePresence>
        {state.open && (
          <Palette key={state.n} initial={state.q} onClose={close} />
        )}
      </AnimatePresence>
    </Ctx.Provider>
  )
}

/* ───────────────────────── Palette ───────────────────────── */

type Row = { key: string; group: string; run: () => void }

const EASE = [0.16, 1, 0.3, 1] as const

function Palette({ initial, onClose }: { initial: string; onClose: () => void }) {
  const reduce = useReducedMotion()
  const [value, setValue] = useState(initial)
  const [query, setQuery] = useState(initial)
  const [active, setActive] = useState(0)
  const [, force] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (value === query) return
    const t = window.setTimeout(() => { setQuery(value); setActive(0) }, 120)
    return () => window.clearTimeout(t)
  }, [value, query])

  useLayoutEffect(() => { inputRef.current?.focus() }, [])

  const r = useMemo(() => (query.trim() ? retrieve(query) : null), [query])

  /** Close, then bring an article anchor into view and flash it. */
  const go = useCallback((id: string) => {
    onClose()
    window.setTimeout(() => {
      const el = document.getElementById(id)
      if (!el) return
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
      try { history.replaceState(null, '', `#${id}`) } catch { /* sandboxed */ }
      el.classList.remove('ask-flash')
      void el.offsetWidth
      el.classList.add('ask-flash')
      window.setTimeout(() => el.classList.remove('ask-flash'), 2200)
      const h = (el.matches('h1,h2,h3') ? el : el.querySelector('h2, h3, h1')) as HTMLElement | null
      window.setTimeout(() => h?.focus({ preventScroll: true }), 60)
    }, 40)
  }, [onClose, reduce])

  const ask = useCallback((q: string) => { setValue(q); setQuery(q); setActive(0); inputRef.current?.focus() }, [])
  const download = (href: string) => { const a = document.createElement('a'); a.href = href; a.download = ''; document.body.appendChild(a); a.click(); a.remove() }
  const isDark = () => {
    const t = document.documentElement.dataset.theme
    return t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches
  }

  const anchorOf = (f: Fact) => {
    const ents = f.entities.map((id) => entities.find((e) => e.id === id)).filter(Boolean)
    const e = ents.find((x) => x!.anchor && x!.anchor !== 'top' && !x!.missing) ?? ents[0]
    return e ? { id: e.anchor ?? 'top', name: e.anchor === 'top' ? 'Alan Yang (top of article)' : e.name } : { id: 'top', name: 'Top of article' }
  }

  // Build the navigable rows for the current mode.
  const rows: Row[] = []
  const alts = SUGGESTIONS.filter((s) => s.toLowerCase() !== query.trim().toLowerCase())
  if (!r) {
    SUGGESTIONS.forEach((s) => rows.push({ key: `s:${s}`, group: 'suggest', run: () => ask(s) }))
    SECTIONS.forEach(([id]) => rows.push({ key: `j:${id}`, group: 'jump', run: () => go(id) }))
    rows.push({ key: 'a:ai', group: 'action', run: () => { download(contact.resumeAI); onClose() } })
    rows.push({ key: 'a:sw', group: 'action', run: () => { download(contact.resumeSoftware); onClose() } })
    rows.push({ key: 'a:mail', group: 'action', run: () => { window.location.href = `mailto:${contact.email}`; onClose() } })
    rows.push({ key: 'a:theme', group: 'action', run: () => { window.dispatchEvent(new Event('atlas:toggle-theme')); window.setTimeout(() => force((n) => n + 1), 30) } })
  } else {
    r.hits.forEach((h) => rows.push({ key: `f:${h.fact.id}`, group: 'fact', run: () => go(anchorOf(h.fact).id) }))
    if (!r.abstain) {
      rows.push({ key: 'goto', group: 'goto', run: () => go(anchorOf(r.hits[0].fact).id) })
    } else {
      alts.slice(0, 2).forEach((s) => rows.push({ key: `s:${s}`, group: 'suggest', run: () => ask(s) }))
      rows.push({ key: 'talk', group: 'talk', run: () => go('talk') })
    }
  }
  const idx = (key: string) => rows.findIndex((x) => x.key === key)
  const safeActive = Math.min(active, rows.length - 1)

  useEffect(() => {
    const el = document.getElementById(`ask-row-${safeActive}`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [safeActive, query])

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); return }
    if (e.key === 'Tab') {
      const f = panelRef.current?.querySelectorAll<HTMLElement>('input, button, a[href], [tabindex="0"]')
      if (!f || !f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      return
    }
    if (e.target !== inputRef.current) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (Math.min(a, rows.length - 1) + 1) % rows.length) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (Math.min(a, rows.length - 1) - 1 + rows.length) % rows.length) }
    else if (e.key === 'Enter') {
      e.preventDefault()
      if (value !== query) { setQuery(value); setActive(0); return }
      rows[safeActive]?.run()
    }
  }

  const rowProps = (key: string) => {
    const i = idx(key)
    return {
      id: `ask-row-${i}`,
      role: 'option' as const,
      'aria-selected': i === safeActive,
      'data-active': i === safeActive || undefined,
      onMouseMove: () => { if (i !== safeActive) setActive(i) },
      onClick: () => rows[i].run(),
    }
  }

  const dark = isDark()
  const pending = value.trim() !== query.trim()

  return (
    <div className="ask-root" data-lenis-prevent>
      <motion.div
        className="ask-scrim"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.18 }}
        onMouseDown={onClose}
        aria-hidden
      />
      <motion.div
        ref={panelRef}
        className="ask-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Ask Atlas"
        onKeyDown={onKeyDown}
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.98, filter: 'blur(6px)' }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, filter: 'blur(0px)' }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.985, filter: 'blur(4px)' }}
        transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
      >
        <div className="ask-field">
          <IconSearch className="ask-field__icon" width={20} height={20} />
          <input
            ref={inputRef}
            className="ask-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Ask Atlas anything about Alan…"
            aria-label="Ask Atlas anything about Alan"
            role="combobox"
            aria-expanded="true"
            aria-controls="ask-list"
            aria-activedescendant={rows.length ? `ask-row-${safeActive}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
          />
          {pending && <span className="ask-field__busy" aria-hidden />}
          <button className="ask-esc" onClick={onClose} aria-label="Close Ask Atlas"><kbd>Esc</kbd></button>
        </div>

        <div className="ask-body" ref={bodyRef} id="ask-list" role="listbox" aria-label="Ask Atlas results">
          {!r ? (
            <EmptyState rowProps={rowProps} dark={dark} />
          ) : (
            <Results
              key={query}
              r={r}
              query={query}
              reduce={!!reduce}
              rowProps={rowProps}
              anchorOf={anchorOf}
              alts={alts.slice(0, 2)}
              go={go}
            />
          )}
        </div>

        <div className="ask-foot">
          <span className="ask-foot__note">
            Answers only from the <span className="tnum">{N}</span> facts compiled on this page.
          </span>
          <span className="ask-foot__keys" aria-hidden>
            <kbd><Chev up /></kbd><kbd><Chev /></kbd> move
            <kbd>Enter</kbd> open
          </span>
        </div>

        <p className="ask-sr" aria-live="polite">
          {r ? (r.abstain ? "Atlas has no source for that, so it won't guess." : `${r.hits.length} facts retrieved. ${r.hits[0].fact.text}`) : ''}
        </p>
      </motion.div>
    </div>
  )
}

function Chev({ up = false }: { up?: boolean }) {
  return (
    <svg width="10" height="10" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={up ? 'M5 12.5 10 7.5l5 5' : 'M5 7.5l5 5 5-5'} />
    </svg>
  )
}

type RowPropsFn = (key: string) => Record<string, unknown>

/* ───────────────────────── Empty state ───────────────────────── */

function EmptyState({ rowProps, dark }: { rowProps: RowPropsFn; dark: boolean }) {
  return (
    <>
      <div className="ask-group" role="group" aria-labelledby="ask-g-suggest">
        <h3 className="ask-group__title" id="ask-g-suggest">Suggested questions</h3>
        {SUGGESTIONS.map((s) => (
          <div key={s} className="ask-row" {...rowProps(`s:${s}`)}>
            <IconSearch className="ask-row__icon" width={16} height={16} />
            <span className="ask-row__label">{s}</span>
            <kbd className="ask-row__enter">Enter</kbd>
          </div>
        ))}
      </div>
      <div className="ask-group" role="group" aria-labelledby="ask-g-jump">
        <h3 className="ask-group__title" id="ask-g-jump">Jump to</h3>
        <div className="ask-jump">
          {SECTIONS.map(([id, label], i) => (
            <div key={id} className="ask-row ask-row--jump" {...rowProps(`j:${id}`)}>
              <span className="ask-row__num tnum" aria-hidden>{i + 1}</span>
              <span className="ask-row__label">{label}</span>
              <span className="ask-row__hash">#{id}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="ask-group" role="group" aria-labelledby="ask-g-act">
        <h3 className="ask-group__title" id="ask-g-act">Actions</h3>
        <div className="ask-row" {...rowProps('a:ai')}>
          <IconDoc className="ask-row__icon" width={16} height={16} />
          <span className="ask-row__label">Download AI résumé</span>
          <span className="ask-row__meta">AI Research Engineer · PDF</span>
        </div>
        <div className="ask-row" {...rowProps('a:sw')}>
          <IconDoc className="ask-row__icon" width={16} height={16} />
          <span className="ask-row__label">Download software résumé</span>
          <span className="ask-row__meta">Mobile &amp; Full-Stack · PDF</span>
        </div>
        <div className="ask-row" {...rowProps('a:mail')}>
          <IconMail className="ask-row__icon" width={16} height={16} />
          <span className="ask-row__label">Email Alan</span>
          <span className="ask-row__meta ask-mono">{contact.email}</span>
        </div>
        <div className="ask-row" {...rowProps('a:theme')}>
          {dark ? <IconSun className="ask-row__icon" width={16} height={16} /> : <IconMoon className="ask-row__icon" width={16} height={16} />}
          <span className="ask-row__label">Toggle appearance</span>
          <span className="ask-row__meta">Switch to {dark ? 'light' : 'dark'}</span>
        </div>
      </div>
    </>
  )
}

/* ───────────────────────── Results ───────────────────────── */

const ROW_H = 48
const weight = (c: number) => 0.5 + 2.5 * c
const alpha = (c: number) => 0.18 + 0.82 * c

function Results({ r, query, reduce, rowProps, anchorOf, alts, go }: {
  r: Retrieval
  query: string
  reduce: boolean
  rowProps: RowPropsFn
  anchorOf: (f: Fact) => { id: string; name: string }
  alts: string[]
  go: (id: string) => void
}) {
  const hits = r.hits
  const H = Math.max(hits.length, 1) * ROW_H
  const W = 100
  const oy = H / 2
  const top = hits[0]
  const answer = !r.abstain
    ? hits.filter((h, i) => i === 0 || (i === 1 && h.conf >= Math.max(THRESHOLD, top.conf * 0.8)))
    : []

  return (
    <>
      <div className="ask-group">
        <div className="ask-group__head">
          <h3 className="ask-group__title">Retrieval trace</h3>
          <span className="ask-group__meta ask-mono tnum">
            {hits.length} / {N} facts · {r.ms.toFixed(2)} ms
          </span>
        </div>

        <div className={`ask-trace${r.abstain ? ' ask-trace--weak' : ''}`}>
          <div className="ask-q">
            <span className="ask-q__label">Query</span>
            <span className="ask-q__text">{query.trim()}</span>
            {(r.terms.length > 0 || r.expanded.length > 0) && (
              <span className="ask-q__terms">
                {r.terms.map((t) => <span key={t} className={`ask-term${r.missing.includes(t) ? ' ask-term--miss' : ''}`} title={r.missing.includes(t) ? 'No fact mentions this term' : undefined}>{t}</span>)}
                {r.expanded.map((t) => <span key={t} className="ask-term ask-term--x">+{t}</span>)}
              </span>
            )}
          </div>

          <svg className="ask-lines" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden>
            <circle cx={3} cy={oy} r={3} className="ask-lines__origin" />
            {hits.length === 0 && (
              <motion.path
                d={`M3 ${oy} H ${W - 8}`}
                className="ask-lines__void"
                initial={reduce ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
              />
            )}
            {hits.map((h, i) => {
              const y = i * ROW_H + ROW_H / 2
              const d = `M3 ${oy} C ${W * 0.55} ${oy}, ${W * 0.45} ${y}, ${W - 4} ${y}`
              return (
                <motion.path
                  key={h.fact.id}
                  d={d}
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth={weight(h.conf)}
                  initial={reduce ? { pathLength: 1, opacity: alpha(h.conf) } : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: alpha(h.conf) }}
                  transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.04 + i * 0.06, ease: EASE }}
                />
              )
            })}
            {hits.map((h, i) => (
              <motion.circle
                key={`n${h.fact.id}`}
                cx={W - 4}
                cy={i * ROW_H + ROW_H / 2}
                r={i === 0 && !r.abstain ? 4 : 2.5}
                className={i === 0 && !r.abstain ? 'ask-lines__hit' : 'ask-lines__node'}
                style={{ opacity: i === 0 && !r.abstain ? 1 : alpha(h.conf) }}
                initial={reduce ? false : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : 0.3 + i * 0.06, ease: EASE }}
              />
            ))}
          </svg>

          <div className="ask-facts">
            {hits.length === 0 && (
              <div className="ask-nomatch">No fact shares a single term with this question.</div>
            )}
            {hits.map((h, i) => (
              <div
                key={h.fact.id}
                className={`ask-row ask-fact${i === 0 && !r.abstain ? ' ask-fact--top' : ''}`}
                style={{ ['--c' as string]: h.conf, ['--sw' as string]: `${weight(h.conf)}px`, ['--a' as string]: alpha(h.conf) }}
                title={h.fact.text}
                aria-label={`Fact ${h.fact.id}, match ${fmt(h.conf)}: ${h.fact.text}`}
                {...rowProps(`f:${h.fact.id}`)}
              >
                <span className="ask-fact__id ask-mono">{h.fact.id}</span>
                <span className="ask-fact__text">{h.fact.text}</span>
                <span className="ask-fact__refs ask-mono tnum">
                  {h.fact.refs.length ? h.fact.refs.map((n) => `[${n}]`).join('') : '[—]'}
                </span>
                <span className="ask-fact__score ask-mono tnum">{fmt(h.conf)}</span>
                <span className="ask-fact__bar" aria-hidden><span /></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {!r.abstain ? (
        <>
          <div className="ask-group ask-answer">
            <div className="ask-group__head">
              <h3 className="ask-group__title">Answer</h3>
              <span className="ask-group__meta">
                match <span className="ask-mono tnum">{fmt(top.conf)}</span>
                <span className="ask-dim"> · from {answer.length === 1 ? '1 fact' : `${answer.length} facts`}</span>
              </span>
            </div>
            <p className="ask-answer__text">
              <BlurWords reduce={reduce} parts={answer.map((h) => ({ text: h.fact.text, refs: h.fact.refs }))} go={go} />
            </p>
          </div>
          <div className="ask-group ask-group--tight">
            <div className="ask-row" {...rowProps('goto')}>
              <IconArrow className="ask-row__icon" width={16} height={16} />
              <span className="ask-row__label">Go to section: <strong>{anchorOf(top.fact).name}</strong></span>
              <span className="ask-row__hash">#{anchorOf(top.fact).id}</span>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="ask-group ask-abstain">
            <p className="ask-abstain__text">
              <AbstainGlyph />
              <span>Atlas has no source for that, so it won’t guess.</span>
            </p>
            <p className="ask-abstain__why">
              {r.missing.length > 0 && <>No fact mentions {r.missing.map((m, i) => <span key={m}>{i ? ', ' : ''}<q>{m}</q></span>)}. </>}
              {hits.length
                ? <>Best match <span className="ask-mono tnum">{fmt(top.conf)}</span> is below the answer threshold of <span className="ask-mono tnum">{THRESHOLD.toFixed(2)}</span>.</>
                : r.missing.length ? null : <>None of the <span className="tnum">{N}</span> facts on this page match it.</>}
            </p>
          </div>
          <div className="ask-group" role="group" aria-labelledby="ask-g-try">
            <h3 className="ask-group__title" id="ask-g-try">Ask something Atlas has sources for</h3>
            {alts.map((s) => (
              <div key={s} className="ask-row" {...rowProps(`s:${s}`)}>
                <IconSearch className="ask-row__icon" width={16} height={16} />
                <span className="ask-row__label">{s}</span>
                <kbd className="ask-row__enter">Enter</kbd>
              </div>
            ))}
            <div className="ask-row ask-row--talk" {...rowProps('talk')}>
              <IconArrow className="ask-row__icon" width={16} height={16} />
              <span className="ask-row__label">Talk to Alan</span>
              <span className="ask-row__meta">Ask him directly</span>
            </div>
          </div>
        </>
      )}
    </>
  )
}

function AbstainGlyph() {
  return (
    <svg className="ask-abstain__glyph" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M5 15 15 5" />
    </svg>
  )
}

/** Compose the answer as word groups that blur in, with live superscript citations. */
function BlurWords({ parts, reduce, go }: { parts: { text: string; refs: number[] }[]; reduce: boolean; go: (id: string) => void }) {
  let g = 0
  return (
    <>
      {parts.map((p, pi) => {
        const w = p.text.split(' ')
        const groups: string[] = []
        for (let i = 0; i < w.length; i += 3) groups.push(w.slice(i, i + 3).join(' '))
        return (
          <span key={pi}>
            {groups.map((t, i) => {
              const delay = 0.18 + g++ * 0.028
              return (
                <motion.span
                  key={i}
                  className="ask-wg"
                  initial={reduce ? false : { opacity: 0, filter: 'blur(5px)', y: 2 }}
                  animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                  transition={{ duration: reduce ? 0 : 0.42, delay: reduce ? 0 : delay, ease: EASE }}
                >
                  {t}{i < groups.length - 1 ? ' ' : ''}
                </motion.span>
              )
            })}
            <motion.sup
              className="ask-cite"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.3, delay: reduce ? 0 : 0.18 + g * 0.028 }}
            >
              {p.refs.length ? p.refs.map((n) => {
                const ref = refs.find((x) => x.id === n)
                return (
                  <a
                    key={n}
                    href={`#ref-${n}`}
                    aria-label={ref ? `Source ${n}: ${ref.publisher}, ${ref.title}` : `Source ${n}`}
                    title={ref ? `${ref.publisher}: ${ref.title}` : undefined}
                    onClick={(e) => { e.preventDefault(); go(`ref-${n}`) }}
                  >[{n}]</a>
                )
              }) : <span className="ask-cn">[citation needed]</span>}
            </motion.sup>
            {pi < parts.length - 1 ? ' ' : ''}
          </span>
        )
      })}
    </>
  )
}
