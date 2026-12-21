import { useEffect, useRef, useState } from 'react'
import { contact } from '../data/content'
import { PROJECTS, useCopy } from './copy'
import { setHome, useCard } from './store'
import { CardBack, ResumeMenu } from './Card'
import { Arrow, EMAIL, Zh } from './bits'
import { Obj } from './scenes/Scene'

/** Back at the blue table: the card is put down next to a coffee. */
export function End() {
  const c = useCopy()
  const e = c.end
  const { stamps } = useCard()
  const [copied, setCopied] = useState(false)
  const card = useRef<HTMLDivElement>(null)
  const left = PROJECTS.length - stamps.length

  // the card in the corner goes home when this one is on screen
  useEffect(() => {
    const io = new IntersectionObserver(([x]) => setHome(x.isIntersecting), { threshold: 0.25 })
    io.observe(card.current!)
    return () => { io.disconnect(); setHome(false) }
  }, [])
  useEffect(() => { if (!copied) return; const t = window.setTimeout(() => setCopied(false), 2200); return () => window.clearTimeout(t) }, [copied])

  return (
    <section id="contact" className="end" aria-labelledby="h-end">
      <div className="end__in">
        <div className="end__say">
          <h2 id="h-end" tabIndex={-1}><Zh>{left ? e.hOpen : e.hFull}</Zh></h2>
          <p className="end__p"><Zh>{left ? e.pOpen(left) : e.pFull}</Zh></p>
          <p><Zh>{e.p2}</Zh></p>
          <a className="end__mail" href={`mailto:${EMAIL}?subject=${encodeURIComponent(e.subject)}`}>{EMAIL}</a>
          <div className="end__act">
            <button type="button" className="btn btn--white" onClick={() => { navigator.clipboard?.writeText(EMAIL).then(() => setCopied(true), () => undefined) }}>{copied ? e.copied : e.copy}</button>
            <ResumeMenu up />
          </div>
          <ul className="links">
            <li><a href={contact.linkedin} target="_blank" rel="noreferrer">{e.linkedin}<Arrow /></a></li>
            <li><a href={contact.github} target="_blank" rel="noreferrer">{e.github}<Arrow /></a></li>
          </ul>
        </div>
        <div className="end__table">
          <div className="end__card" ref={card}><CardBack stamps={stamps} /></div>
          <div className="end__cup" aria-hidden><Obj img="coffee" /></div>
        </div>
      </div>
      <footer><p><Zh>{e.foot}</Zh></p></footer>
    </section>
  )
}
