import { useEffect, useId, useRef, useState } from 'react'
import { PROJECTS, useCopy, type ProjectId } from './copy'
import { EMAIL, Ink, RESUME_AI, RESUME_SW, Zh, keep } from './bits'

/** One button, two PDFs. */
export function ResumeMenu({ up = false }: { up?: boolean }) {
  const c = useCopy()
  const [open, setOpen] = useState(false)
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus() } }
    window.addEventListener('pointerdown', away); window.addEventListener('keydown', esc)
    return () => { window.removeEventListener('pointerdown', away); window.removeEventListener('keydown', esc) }
  }, [open])
  return (
    <div className={`resume${up ? ' resume--up' : ''}`} ref={box}>
      <button type="button" className="btn btn--line" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        {c.card.resume}<svg viewBox="0 0 12 12" aria-hidden><path d="m2.5 4.5 3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
      </button>
      <ul id={id} hidden={!open}>
        <li><a href={RESUME_AI} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>{c.card.resumeAI}</a></li>
        <li><a href={RESUME_SW} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>{c.card.resumeSW}</a></li>
      </ul>
    </div>
  )
}

export function CardFront({ onTurn, inert }: { onTurn: () => void; inert: boolean }) {
  const c = useCopy()
  return (
    <div className="face face--front" inert={inert}>
      <div className="front__text">
        <h1>{c.card.first} <br />{c.card.last}</h1>
        <div className="front__say">
          <p className="front__role">{c.card.role}</p>
          <p className="front__line"><Zh>{c.card.line}</Zh></p>
          <p className="front__now">{keep(c.card.now)}</p>
        </div>
        <div className="front__act">
          <a className="btn btn--ink" href={`mailto:${EMAIL}`}>{c.card.email}</a>
          <ResumeMenu />
        </div>
      </div>
      <div className="front__face">
        <img src="v5/alan.webp" alt={c.card.portrait} width={640} height={671} fetchPriority="high" />
        <button type="button" className="turn" onClick={onTurn} aria-label={c.card.turn} title={c.card.turn}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M18.6 2.6v4.6H14M5.4 21.4v-4.6H10" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </button>
      </div>
    </div>
  )
}

/** The back: eight places. The first is stamped for saying hello, the last is the coffee. */
export function CardBack({ stamps, hello = true, fresh = null, onPick, inert = false }: {
  stamps: ProjectId[]; hello?: boolean; fresh?: ProjectId | null; onPick?: (id: ProjectId) => void; inert?: boolean
}) {
  const c = useCopy()
  const full = stamps.length === PROJECTS.length
  return (
    <div className="face face--back" inert={inert}>
      <div className="back__top">
        <p className="back__h">{c.card.backTitle}</p>
        <p className="back__n" aria-hidden><b>{stamps.length}</b>/6</p>
      </div>
      <ol className="slots">
        <li className={`slot slot--hello${hello ? ' is-on' : ''}`}>{hello && <Ink id="hello" />}<span className="sr">{c.card.hello}</span></li>
        {PROJECTS.map((id) => {
          const on = stamps.includes(id)
          const body = <><span className="slot__n">{c.names[id]}</span>{on && <Ink id={id} />}{on && <span className="sr">, {c.menu.stamped}</span>}</>
          return (
            <li key={id} className={`slot${on ? ' is-on' : ''}${fresh === id ? ' is-fresh' : ''}`}>
              {onPick ? <a href={`#${id}`} onClick={() => onPick(id)}>{body}</a> : body}
            </li>
          )
        })}
        <li className={`slot slot--gift${full ? ' is-on' : ''}`}><span className="slot__n">{c.card.coffee}</span>{full && <Ink id="coffee" />}</li>
      </ol>
      <p className="back__rule"><Zh>{c.card.rule}</Zh></p>
    </div>
  )
}
