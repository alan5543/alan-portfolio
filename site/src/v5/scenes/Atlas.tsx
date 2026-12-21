import { useEffect, useRef, useState } from 'react'
import { useCopy } from '../copy'
import { Facts, Links, Zh } from '../bits'
import { Head, Obj, Scene } from './Scene'

function Chat({ on }: { on: number[] }) {
  const a = useCopy().atlas
  return (
    <>
      <p className="pg__top"><b>{a.channel}</b><span>{a.sample}</span></p>
      <ol className="chat">
        {a.chat.map((m, i) => (
          <li key={i} className={on.includes(i + 1) ? 'is-on' : ''}>
            <span className="chat__no">{i + 1}</span>
            <p className="chat__who"><b>{m.who}</b> <time>{m.at}</time></p>
            <p><span className="hl">{m.text}</span></p>
          </li>
        ))}
      </ol>
    </>
  )
}

function Refs({ refs, on, pick }: { refs: number[]; on: number[]; pick: (n: number) => void }) {
  return <span className="refs">{refs.map((n) => <button key={n} type="button" className="ref" aria-pressed={on.includes(n)} aria-label={`[${n}]`} onClick={() => pick(n)} onPointerEnter={(e) => e.pointerType === 'mouse' && pick(n)}>{n}</button>)}</span>
}

export function Atlas() {
  const c = useCopy()
  const a = c.atlas
  const [spread, setSpread] = useState(0)
  const [ref, setRef] = useState(1)
  const [touched, setTouched] = useState(false)
  const [q, setQ] = useState<number | null>(null)
  const [turning, setTurning] = useState(false)
  const book = useRef<HTMLDivElement>(null)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  // until someone takes over, walk through the citations so the link between the pages is visible
  useEffect(() => {
    if (touched || spread !== 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let t = 0
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(t)
      if (e.isIntersecting) t = window.setInterval(() => setRef((n) => (n % 4) + 1), 1900)
    }, { threshold: 0.4 })
    io.observe(book.current!)
    return () => { io.disconnect(); window.clearInterval(t) }
  }, [touched, spread])

  const pick = (n: number) => { setTouched(true); setRef(n) }
  const turn = (i: number) => {
    setTouched(true); setSpread(i); if (i === 1 && q === null) setQ(0)
    // while a page is in the air the ones around it stay visible
    setTurning(true); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setTurning(false), 1050)
  }
  const cur = (i: number) => ({ className: `page${spread === i ? ' is-cur' : ''}`, inert: spread !== i })
  const ans = q === null ? null : a.qa[q]

  const wiki = (
    <>
      <h3>{a.wikiTitle}</h3>
      <div className="wiki">{a.wiki.map((s) => <p key={s.text} className={s.refs.includes(ref) ? 'is-on' : ''}>{s.text} <Refs refs={s.refs} on={[ref]} pick={pick} /></p>)}</div>
      <p className="pg__hint">{a.hint}</p>
    </>
  )
  const askL = (
    <>
      <h3>{a.askH}</h3>
      <div className="asks">{a.qa.map((x, i) => <button key={x.q} type="button" className="askq" aria-pressed={q === i} onClick={() => setQ(i)}>{x.q}</button>)}</div>
    </>
  )
  const askR = ans && (
    <div className="ans" key={q} aria-live="polite">
      <p className={`ans__tag${ans.ok ? '' : ' ans__tag--no'}`}>{ans.ok ? a.answered : a.declined}</p>
      <p className="ans__a">{ans.a}</p>
      <ol className="ans__src">{ans.refs.map((n) => <li key={n}><span className="ref ref--s">{n}</span><p><b>{a.chat[n - 1].who}</b> {a.chat[n - 1].text}</p></li>)}</ol>
    </div>
  )
  const scoreL = (<><h3>{a.scoreH}</h3><p className="pg__p">{a.scoreP}</p></>)
  const scoreR = (
    <div className="bars">
      {a.scoreRows.map((r) => (
        <figure key={r.k}>
          <figcaption>{r.k}</figcaption>
          <div className="bar bar--a"><i style={{ width: `${r.a}%` }} /><b>{r.a}%</b><span>{a.scoreA}</span></div>
          <div className="bar bar--b"><i style={{ width: `${r.b}%` }} /><b>{r.b}%</b><span>{a.scoreB}</span></div>
        </figure>
      ))}
    </div>
  )

  return (
    <Scene id="atlas">
      <Head id="atlas" line={a.line} role={a.role} />
      <div className="bookwrap" data-core ref={book}>
        <div className="tabs" role="tablist" aria-label={c.names.atlas}>
          {a.tabs.map((t, i) => <button key={t} type="button" role="tab" id={`tab-${i}`} aria-selected={spread === i} aria-controls="atlas-book" onClick={() => turn(i)}>{t}</button>)}
        </div>
        <div className={`book is-${spread}${turning ? ' is-turning' : ''}`} id="atlas-book" role="tabpanel" aria-labelledby={`tab-${spread}`}>
          <Obj img="openbook" />
          <div {...cur(0)} data-side="l"><Chat on={spread === 0 ? [ref] : []} /></div>
          <div {...cur(2)} data-side="r">{scoreR}</div>
          <div className="leaf leaf--1"><div {...cur(0)} data-side="r">{wiki}</div><div {...cur(1)} data-side="l" data-back>{askL}</div></div>
          <div className="leaf leaf--2"><div {...cur(1)} data-side="r">{askR}</div><div {...cur(2)} data-side="l" data-back>{scoreL}</div></div>
        </div>
      </div>
      <div className="foot2">
        <Facts items={a.facts} />
        <div className="foot2__r"><p><Zh>{a.more}</Zh></p><Links items={a.links} /></div>
      </div>
    </Scene>
  )
}
