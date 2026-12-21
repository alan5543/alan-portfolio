import { useCallback, useEffect, useRef, useState } from 'react'
import { useCopy } from '../copy'
import { Facts, Links, Zh } from '../bits'
import { Head, Obj, Scene } from './Scene'

type Phase = 'idle' | 'listening' | 'speaking' | 'done'
const BARS = [22, 46, 74, 40, 96, 62, 100, 72, 88, 54, 92, 66, 48, 80, 58, 30, 44, 20]
/** start and length of each stage, in the two ways of running them (order only, not measured times) */
const PIPE = { turn: [[0, 30], [31, 31], [63, 37]], over: [[0, 30], [22, 31], [30, 37]] } as const

export function EduMate() {
  const c = useCopy()
  const e = c.edumate
  const [phase, setPhase] = useState<Phase>('idle')
  const [i, setI] = useState(0)
  const [n, setN] = useState(0) // characters shown of the question, then of the answer
  const [held, setHeld] = useState(false)
  const [pipe, setPipe] = useState<'turn' | 'over'>('over')
  const [run, setRun] = useState(0)
  const downAt = useRef(0)
  const turn = e.turns[i]
  const latin = i === 2

  const start = useCallback(() => {
    if (phase === 'listening' || phase === 'speaking') return
    downAt.current = performance.now()
    if (phase === 'done') setI((v) => (v + 1) % e.turns.length)
    setN(0); setHeld(true); setPhase('listening')
  }, [phase, e.turns.length])
  const stop = useCallback(() => setHeld(false), [])

  // the question appears while the button is down; a short press still hears the whole question
  useEffect(() => {
    if (phase !== 'listening') return
    if (n < turn.q.length) { const t = window.setTimeout(() => setN(n + 1), latin ? 42 : 110); return () => window.clearTimeout(t) }
    if (held) return
    const t = window.setTimeout(() => { setN(0); setPhase('speaking'); setRun((r) => r + 1) }, 260)
    return () => window.clearTimeout(t)
  }, [phase, n, held, turn.q.length, latin])
  useEffect(() => {
    if (phase !== 'speaking') return
    const t = window.setTimeout(() => (n < turn.a.length ? setN(n + 1) : setPhase('done')), latin ? 30 : 78)
    return () => window.clearTimeout(t)
  }, [phase, n, turn.a.length, latin])
  useEffect(() => {
    if (!held) return
    window.addEventListener('pointerup', stop); window.addEventListener('pointercancel', stop); window.addEventListener('blur', stop)
    return () => { window.removeEventListener('pointerup', stop); window.removeEventListener('pointercancel', stop); window.removeEventListener('blur', stop) }
  }, [held, stop])

  const q = phase === 'idle' ? '' : phase === 'listening' ? turn.q.slice(0, n) : turn.q
  const a = phase === 'speaking' ? turn.a.slice(0, n) : phase === 'done' ? turn.a : ''
  const live = phase === 'listening' || phase === 'speaking'
  const say = phase === 'listening' ? (held && n >= turn.q.length ? e.release : e.holding) : phase === 'speaking' ? turn.lang : e.hold

  return (
    <Scene id="edumate">
      <Head id="edumate" line={e.line} role={e.role} sub={e.sub} />
      <div className="edu" data-core>
        <div className={`dev is-${phase}${held ? ' is-held' : ''}`}>
          <Obj img="deviceup" className="dev__up" />
          <Obj img="devicedown" className="dev__down" />
          <div className="dev__scr" aria-hidden>
            <p key={say}>{say}</p>
            <div className={`wave${live ? ' is-live' : ''}`}>{BARS.map((h, k) => <i key={k} style={{ height: `${h}%`, animationDelay: `${(k * 137) % 700}ms` }} />)}</div>
          </div>
          <button type="button" className="dev__btn" aria-label={e.hold}
            onPointerDown={(ev) => { ev.preventDefault(); start() }} onContextMenu={(ev) => ev.preventDefault()}
            onKeyDown={(ev) => { if ((ev.key === ' ' || ev.key === 'Enter') && !ev.repeat) { ev.preventDefault(); start() } }}
            onKeyUp={(ev) => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); stop() } }}
            onClick={(ev) => { if (ev.detail === 0) { start(); stop() } }} />
        </div>
        <div className="edu__r">
          <div className="talk" aria-live="polite">
            {phase === 'idle'
              ? <p className="talk__hint">{e.hold}<svg viewBox="0 0 60 24" aria-hidden><path d="M58 12H4m0 0 10-9M4 12l10 9" fill="none" stroke="currentColor" strokeWidth="3" /></svg></p>
              : <>
                <p className="talk__q">{q}<i className={phase === 'listening' ? 'caret' : ''} /></p>
                <p className="talk__a">{a}</p>
                {phase === 'done' && turn.gloss && <p className="talk__g">{turn.gloss}</p>}
              </>}
          </div>
          <div className="pipe">
            <div className="pipe__top">
              <div><h3>{e.pipeH}</h3><p>{e.pipeP}</p></div>
              <div className="seg seg--ink" role="group" aria-label={e.pipeH}>
                {(['turn', 'over'] as const).map((k) => <button key={k} type="button" aria-pressed={pipe === k} onClick={() => { setPipe(k); setRun((r) => r + 1) }}>{k === 'turn' ? e.pipeTurn : e.pipeOver}</button>)}
              </div>
            </div>
            <div className="lanes" key={run} data-run={run > 0}>
              {e.stages.map((s, k) => (
                <div key={s} className={`lane lane--${k}`}>
                  <p><b>{s}</b> {e.models[k]}</p>
                  <span><i style={{ left: `${PIPE[pipe][k][0]}%`, width: `${PIPE[pipe][k][1]}%` }} /></span>
                </div>
              ))}
              <em style={{ left: `${PIPE[pipe][2][0]}%` }} />
            </div>
            <p className="fine">{e.pipeNote}</p>
          </div>
        </div>
      </div>
      <div className="foot2">
        <Facts items={e.facts} />
        <div className="foot2__r"><p><Zh>{e.more}</Zh></p><Links items={e.links} /><p className="fine">{e.drawn}</p></div>
      </div>
    </Scene>
  )
}
