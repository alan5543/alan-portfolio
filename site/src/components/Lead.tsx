import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { COMPILED_AT, contact, refs } from '../data/content'
import { Cite, Hatnote, W } from './wiki'
import { Infobox } from './Infobox'
import { IconGithub } from './icons'

/** Raw sources that the page "compiles" from. Each lands on one citation. */
const CHIPS = [
  { host: 'linkedin.com/in/alanyang514', line: 'AI Research Engineer · Toronto', cite: 20, sent: 0 },
  { host: 'github.com/Beever-AI/beever-atlas', line: '448 stars · 573 of 677 commits by alan5543', cite: 1, sent: 1 },
  { host: 'prnewswire.com · 8 May 2026', line: 'Votee AI and Beever AI open-source Beever Atlas', cite: 2, sent: 1 },
  { host: 'stamplx.com', line: 'Paperless loyalty for Hong Kong shops', cite: 8, sent: 2 },
  { host: 'devMark · wallet deck, Release build', line: 'gesture stalls 550 ms → 43 ms', cite: 9, sent: 2 },
  { host: 'play.google.com · Lalamove Driver', line: '20+ markets · Android', cite: 12, sent: 3 },
  { host: 'mcgill.ca · Computer Science', line: 'M.Sc. · GPA 3.92 / 4.0', cite: 17, sent: 3 },
]
const STAGES = ['Ingest sources', 'Extract facts', 'Resolve entities', 'Compile article', 'Attach citations']
const SENTS = 4

type Phase = 'idle' | 'running' | 'done'

function shouldAnimate() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try { if (sessionStorage.getItem('atlas-compiled')) return false } catch { /* ignore */ }
  return true
}

export function Lead() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [ready, setReady] = useState<boolean[]>(() => Array(SENTS).fill(false))
  const [landed, setLanded] = useState<number>(0)
  const [stage, setStage] = useState(0)
  const [showBox, setShowBox] = useState(false)
  const rootRef = useRef<HTMLElement>(null)
  const timers = useRef<number[]>([])
  const anims = useRef<Animation[]>([])
  const t0 = useRef(0)
  const [elapsed, setElapsed] = useState<string>('')
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const recompile = () => {
    timers.current = []
    anims.current = []
    setReady(Array(SENTS).fill(false)); setLanded(0); setStage(0); setShowBox(false); setElapsed('')
    rootRef.current?.scrollIntoView({ block: 'start' })
    requestAnimationFrame(() => setPhase('running'))
  }

  const finish = (instant = false) => {
    timers.current.forEach(clearTimeout)
    anims.current.forEach((a) => a.cancel())
    setReady(Array(SENTS).fill(true))
    setLanded(CHIPS.length)
    setStage(STAGES.length)
    setShowBox(true)
    setPhase('done')
    if (!instant && t0.current) setElapsed(((performance.now() - t0.current) / 1000).toFixed(1))
    try { sessionStorage.setItem('atlas-compiled', '1') } catch { /* ignore */ }
  }

  useLayoutEffect(() => {
    if (!shouldAnimate()) { finish(true); return }
    setPhase('running')
  }, [])

  useEffect(() => {
    if (phase !== 'running') return
    const root = rootRef.current!
    const narrow = window.matchMedia('(max-width: 900px)').matches
    t0.current = performance.now()
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
    const START = 650
    const STEP = 330

    at(0, () => setStage(0))
    at(START - 200, () => setStage(1))
    CHIPS.forEach((c, i) => {
      at(START + i * STEP, () => {
        if (i === 2) setStage(2)
        if (i === 4) setStage(3)
        const chip = root.querySelector<HTMLElement>(`[data-chip="${i}"]`)
        const target = root.querySelector<HTMLElement>(`.lead__p [data-cite="${c.cite}"]`)
        if (!target) return
        const land = () => {
          setLanded((n) => n + 1)
          target.classList.remove('pop'); void target.offsetWidth; target.classList.add('pop')
          const lastOfSentence = !CHIPS.some((d, j) => j > i && d.sent === c.sent)
          if (lastOfSentence) setReady((r) => r.map((v, k) => (k === c.sent ? true : v)))
        }
        // Narrow screens: no flying feed, the citations land in place.
        if (narrow || !chip) { land(); return }
        const a = chip.getBoundingClientRect()
        const b = target.getBoundingClientRect()
        const dx = b.left + b.width / 2 - (a.left + a.width / 2)
        const dy = b.top + b.height / 2 - (a.top + a.height / 2)
        const anim = chip.animate(
          [
            { transform: 'translate(0,0) scale(1)', opacity: 1, filter: 'blur(0px)' },
            { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 18}px) scale(.62)`, opacity: 1, offset: 0.55 },
            { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: 0, filter: 'blur(2px)' },
          ],
          { duration: 620, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' },
        )
        anims.current.push(anim)
        anim.onfinish = land
      })
    })
    const end = START + (CHIPS.length - 1) * STEP + 700
    at(end - 120, () => { setStage(4); setShowBox(true) })
    at(end + 260, () => finish())
    return () => { timers.current.forEach(clearTimeout) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const s = (i: number) => `sent${ready[i] ? ' is-ready' : ''}`
  const hl = (i: number) => (ready[i] ? 'hl is-on' : 'hl')
  const running = phase === 'running'

  return (
    <section id="top" ref={rootRef} className={`lead lead--${phase}`}>
      <div className="pagetabs" role="navigation" aria-label="Page views">
        <div className="pagetabs__group">
          <a className="pagetab is-current" href="#top" aria-current="page">Article</a>
          <a className="pagetab" href="#talk">Talk</a>
        </div>
        <div className="pagetabs__group">
          <a className="pagetab is-current" href="#top" aria-current="true">Read</a>
          <a className="pagetab" href={contact.github} target="_blank" rel="noreferrer">View source</a>
          <a className="pagetab" href="#history">View history</a>
          <a className="pagetab pagetab--hide-sm" href="#graph">Graph</a>
        </div>
      </div>

      <div className="titlebar">
        <h1 className="page-title" tabIndex={-1}>Alan Yang</h1>
        <div className={`compile ${running ? 'is-running' : 'is-done'}`} aria-live="polite">
          <span className="compile__dot" aria-hidden />
          {running ? (
            <>
              <span className="compile__stage mono">
                <span className="tnum">0{Math.min(stage + 1, 5)}</span> {STAGES[Math.min(stage, 4)]}
              </span>
              <span className="compile__count mono tnum">{landed}/{CHIPS.length} sources</span>
              <button className="compile__skip" onClick={() => { finish(true); rootRef.current?.querySelector<HTMLElement>('.page-title')?.focus({ preventScroll: true }) }}>Skip</button>
            </>
          ) : (
            <>
              <span className="compile__stage">
                Compiled from {refs.length} sources{elapsed ? ` in ${elapsed}s` : ''} · {COMPILED_AT}
              </span>
              {!reduceMotion && <button className="compile__skip" onClick={recompile}>Recompile</button>}
            </>
          )}
        </div>
      </div>
      <div className="subtitle">From Atlas, the living wiki</div>

      <Hatnote>
        This article is compiled by Atlas from its sources, and every claim links to one. For a printable summary, see the{' '}
        <a href={contact.resumeAI} download>AI research résumé</a> or the <a href={contact.resumeSoftware} download>software résumé</a>.
      </Hatnote>

      <div className="lead__grid">
        <div className="lead__text">
          <p className="lead__p">
            <span className={`${s(0)} sent--first`}>
              <b>Alan Yang</b> is a <W id="toronto">Toronto</W>-based AI research engineer and mobile engineer.<Cite ids={[20]} />
            </span>{' '}
            <span className={s(1)}>
              He is the lead engineer of <W id="atlas">Beever Atlas</W>, an open-source <span className={hl(1)}>agent memory platform</span> that turns team chats into a cited, self-updating wiki, with <span className={hl(1)}>448 GitHub stars</span><Cite ids={[1]} /> and an open-source launch announced through PR Newswire and syndicated to Yahoo Finance.<Cite ids={[2]} />
            </span>{' '}
            <span className={s(2)}>
              He co-founded <W id="stamplx">Stamplx</W>, a paperless loyalty platform for Hong Kong small businesses, where he is <span className={hl(2)}>CTO and sole engineer</span>,<Cite ids={[8]} /> and tuned its Apple Wallet–style card deck from <span className={hl(2)}>550 ms of gesture stalls to 43 ms</span>.<Cite ids={[9]} />
            </span>{' '}
            <span className={s(3)}>
              Before that he shipped Android at <W id="lalamove">Lalamove</W> across 20+ markets<Cite ids={[12]} /> and earned an M.Sc. in Computer Science at <W id="mcgill">McGill</W> with a 3.92 GPA.<Cite ids={[17]} />
            </span>
          </p>
          <p className={`lead__p2 ${ready[3] ? 'is-ready' : ''}`}>
            His work sits where two lanes meet: memory, retrieval and evaluation for AI agents, and mobile interfaces tuned frame by frame.
            At <W id="beever-ai">Beever AI</W> he builds how agents remember; at Stamplx he builds what a customer holds in their hand.
            His McGill research on small language models, <W id="botornot">BotOrNot</W>, was presented at Mila.<Cite ids={[10]} />
          </p>
          <div className={`lead__cta ${ready[3] ? 'is-ready' : ''}`}>
            <a className="btn btn--primary" href="#talk">Talk to Alan</a>
            <a className="btn" href={contact.github} target="_blank" rel="noreferrer"><IconGithub /> github.com/alan5543</a>
            <span className="lead__cta-hint">or press <kbd>/</kbd> to ask Atlas anything about him</span>
          </div>
        </div>

        <div className="lead__side">
          <div className={`feed ${running && !showBox ? 'is-on' : ''}`} aria-hidden>{/* chips fly into citations (wide screens only) */}
            <div className="feed__list">
              {CHIPS.map((c, i) => (
                <div key={i} className="chip" data-chip={i} style={{ animationDelay: `${120 + (CHIPS.length - i) * 70}ms` }}>
                  <span className="chip__host mono">{c.host}</span>
                  <span className="chip__line">{c.line}</span>
                </div>
              ))}
            </div>
          </div>
          <div className={`lead__box ${showBox ? 'is-on' : ''}`}>
            <Infobox />
          </div>
        </div>
      </div>
    </section>
  )
}
