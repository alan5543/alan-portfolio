import { useEffect, useRef, useState } from 'react'
import { works } from '../data/content'
import { useLang } from '../i18n/lang'
import { IconArrow, IconExternal } from '../components/icons'
import { useBx } from './bx'
import { useC, type Case, type CaseId } from './copy'
import { CardVisual } from './visuals'
import { CaseDialog } from './CaseDialog'
import { VIDEOS, VideoDialog } from './Video'

function Card({ cs, featured, onOpen, openLabel }: { cs: Case; featured: boolean; onOpen: () => void; openLabel: string }) {
  const bx = useBx()
  const id = `case-${cs.id}`
  return (
    <article className={`card card--${cs.lane}${featured ? ' card--featured' : ''}`} aria-labelledby={id}>
      <div className="card__visual"><CardVisual id={cs.id} /></div>
      <div className="card__body">
        <h3 className="card__title" id={id}>
          <button type="button" className="card__open" onClick={onOpen} aria-haspopup="dialog">{cs.title}</button>
        </h3>
        <p className="card__role">{cs.role}</p>
        <p className="card__line">{bx(cs.line)}</p>
        <ul className="card__stats">
          {cs.stats.map(([v, l]) => <li key={v}><b className="tnum">{v}</b><span>{bx(l)}</span></li>)}
        </ul>
        <span className="card__cta" aria-hidden>{openLabel} <IconArrow width={15} height={15} /></span>
      </div>
    </article>
  )
}

export function Work() {
  const c = useC()
  const { t } = useLang()
  const bx = useBx()
  const [open, setOpen] = useState<CaseId | null>(null)
  const [video, setVideo] = useState<string | null>(null)
  const more = works.filter((w) => w.id !== 'edumate')
  // on phones the cards become a swipeable rail; the dots follow the card in view
  const rail = useRef<HTMLDivElement>(null)
  const [slide, setSlide] = useState(0)
  useEffect(() => {
    const el = rail.current
    if (!el) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const cards = [...el.children] as HTMLElement[]
        const mid = el.scrollLeft + el.clientWidth / 2
        let best = 0
        cards.forEach((card, i) => { if (Math.abs(card.offsetLeft + card.offsetWidth / 2 - mid) < Math.abs(cards[best].offsetLeft + cards[best].offsetWidth / 2 - mid)) best = i })
        setSlide(best)
      })
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => { el.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])
  return (
    <section id="works" className="section" aria-labelledby="h-work">
      <header className="section__head">
        <h2 id="h-work" tabIndex={-1}>{bx(c.work.h)}</h2>
        <p>{bx(c.work.sub)}</p>
      </header>

      <div className="bento" ref={rail}>
        {c.cases.map((cs, i) => (
          <Card key={cs.id} cs={cs} featured={i === 0} openLabel={c.work.open} onOpen={() => setOpen(cs.id)} />
        ))}
      </div>
      <div className="rail-dots" aria-hidden>
        {c.cases.map((cs, i) => <i key={cs.id} className={i === slide ? 'is-on' : ''} />)}
      </div>

      <h3 className="more__h">{c.work.moreH}</h3>
      <ul className="more">
        {more.map((w) => (
          <li key={w.id} className="more__item">
            <span className="more__year tnum">{w.year}</span>
            <div className="more__main">
              <p className="more__name">
                {w.url
                  ? <a href={w.url} target="_blank" rel="noreferrer">{w.name} <IconExternal width={13} height={13} /></a>
                  : <span>{w.name}</span>}
                <span className="more__role">{t(w.role)}</span>
                {VIDEOS[w.id] && (
                  <button type="button" className="more__demo" onClick={() => setVideo(w.id)} aria-haspopup="dialog">
                    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" /></svg>
                    {c.work.demo}
                  </button>
                )}
              </p>
              <p className="more__blurb">{bx(t(w.blurb))}</p>
            </div>
          </li>
        ))}
      </ul>

      <CaseDialog id={open} onClose={() => setOpen(null)} />
      <VideoDialog vid={video ? VIDEOS[video] : null} onClose={() => setVideo(null)} />
    </section>
  )
}
