import { useEffect, useRef, useState } from 'react'
import { useCopy, type ProjectId } from './copy'
import { resetCard, useCard, useDocked, useHome } from './store'
import { CardBack, ResumeMenu } from './Card'
import { EMAIL } from './bits'
import { LangSwitch } from './Table'

/** The card, once it has left the table: it sits in the corner, collects stamps, and opens as the menu. */
export function Dock() {
  const c = useCopy()
  const { stamps, last, at } = useCard()
  const docked = useDocked()
  const home = useHome()
  const dialog = useRef<HTMLDialogElement>(null)
  const [fresh, setFresh] = useState<ProjectId | null>(null)
  const seen = useRef(at)
  const [rest, setRest] = useState(false)
  // it arrives in full, then settles half under the edge
  useEffect(() => {
    if (!docked) { setRest(false); return }
    const t = window.setTimeout(() => setRest(true), 1700)
    return () => window.clearTimeout(t)
  }, [docked])

  // a new stamp: play the thunk once
  useEffect(() => {
    if (!last || at === seen.current) return
    seen.current = at
    setFresh(last)
    const t = window.setTimeout(() => setFresh(null), 1500)
    return () => window.clearTimeout(t)
  }, [last, at])

  const open = () => dialog.current?.showModal()
  const close = () => dialog.current?.close()
  return (
    <>
      <div className={`dock${docked ? ' is-in' : ''}${fresh ? ' is-thunk' : ''}${rest ? ' is-rest' : ''}${home ? ' is-home' : ''}`}>
        <button type="button" className="dock__btn" onClick={open} aria-haspopup="dialog" aria-label={c.menu.openFull(stamps.length)} tabIndex={docked && !home ? 0 : -1}>
          <span className="dock__card" aria-hidden><span className="dock__scale" inert><CardBack stamps={stamps} fresh={fresh} /></span></span>
          <span className="dock__label">{c.menu.open}</span>
        </button>
      </div>
      <p className="sr" aria-live="polite">{fresh ? `${c.names[fresh]}, ${c.menu.stamped}. ${stamps.length}/6` : ''}</p>

      <dialog ref={dialog} className="menu" aria-label={c.menu.h} onClick={(e) => { if (e.target === e.currentTarget) close() }}>
        <div className="menu__in">
          <div className="menu__card"><CardBack stamps={stamps} onPick={close} /></div>
          <nav className="menu__nav" aria-label={c.menu.open}>
            <ul>
              <li><a href="#atlas" onClick={close}>{c.menu.projects}</a></li>
              <li><a href="#more" onClick={close}>{c.menu.more}</a></li>
              <li><a href="#where" onClick={close}>{c.menu.where}</a></li>
              <li><a href="#ask" onClick={close}>{c.menu.ask}</a></li>
              <li><a href="#contact" onClick={close}>{c.menu.contact}</a></li>
            </ul>
            <div className="menu__act">
              <a className="btn btn--ink" href={`mailto:${EMAIL}`}>{c.card.email}</a>
              <ResumeMenu up />
            </div>
            <div className="menu__foot">
              <LangSwitch />
              {stamps.length > 0 && <button type="button" className="textbtn" onClick={resetCard}>{c.menu.reset}</button>}
            </div>
          </nav>
          <button type="button" className="menu__x" onClick={close} aria-label={c.menu.close}><svg viewBox="0 0 16 16" aria-hidden><path d="m3 3 10 10M13 3 3 13" stroke="currentColor" strokeWidth="2" /></svg></button>
        </div>
      </dialog>
    </>
  )
}
