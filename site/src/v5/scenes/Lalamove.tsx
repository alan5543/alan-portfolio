import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useCopy } from '../copy'
import { Ink, Links, Zh } from '../bits'
import { Head, Obj, Scene } from './Scene'

export function Lalamove() {
  const c = useCopy()
  const l = c.lalamove
  const [now, setNow] = useState(0)
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const items = [...list.current!.children] as HTMLElement[]
    const on = () => {
      const line = window.innerHeight * 0.62
      setNow(items.reduce((n, el, i) => (el.getBoundingClientRect().top < line ? i : n), 0))
    }
    on(); window.addEventListener('scroll', on, { passive: true }); window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])
  const at = (x: number, y: number, r: number) => ({ '--x': x, '--y': y, '--r': `${r}deg` }) as CSSProperties

  return (
    <Scene id="lalamove">
      <Head id="lalamove" line={l.line} role={l.role} />
      <div className="way" data-core>
        <div>
        <ol className="stops" ref={list} aria-label={l.track} style={{ '--go': now / (l.stops.length - 1) } as CSSProperties}>
          {l.stops.map((s, i) => <li key={s.h} className={`${i <= now ? 'is-past' : ''}${i === now ? ' is-now' : ''}`}><h3>{s.h}</h3><p><Zh>{s.p}</Zh></p></li>)}
        </ol>
        <Links items={l.links} />
        </div>
        <div className="box" aria-hidden>
          <div className="box__pin">
            <div className="box__in" style={{ '--n': now } as CSSProperties}>
              <div className="box__in is-hit" key={now} style={{ position: 'static', transform: 'none' }}>
                <Obj img="parcelor" />
                <div className={`tag tag--cov${now >= 1 ? ' is-on' : ''}`} style={at(6.2, 3.4, 12)}><b>85%</b><span>{l.covered}</span></div>
                <div className={`tag tag--cam${now >= 2 ? ' is-on' : ''}`} style={at(-4.6, -5, -5)}><svg viewBox="0 0 24 24"><path d="M2 8V4a2 2 0 0 1 2-2h4M16 2h4a2 2 0 0 1 2 2v4M22 16v4a2 2 0 0 1-2 2h-4M8 22H4a2 2 0 0 1-2-2v-4M7 12.500l3.500 3.500L17 9" fill="none" stroke="currentColor" strokeWidth="2.600" /></svg><span>Sticker<br />Camera</span></div>
                <div className={`tag tag--done${now >= 3 ? ' is-on' : ''}`} style={at(0.9, -3.5, -2)}><Ink id="lalamove" /></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Scene>
  )
}
