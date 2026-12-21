import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useCopy } from '../copy'
import { Facts, Links, Zh } from '../bits'
import { Head, Obj, Scene } from './Scene'

/**
 * Written by the tuned Phi-3.5-mini, exactly as published in the repository's eval files
 * (50k_3_shots_post_real.csv, 50k_3shots_rag_post_real.csv), all judged human by GPT-4o.
 */
const POSTS = [
  'I am going through my tax return right now realized how much money i saved on HST/GST by moving here.I feel like such an idiot that didn’t do more research before coming over haha.#TaxBreakCanada',
  'I don t know how i feel bout squid game season two yet.i guess im gonna watch them both together then decide what my feelings really is lol.I hope they keep up that quality though xD#squidgameseasontwo',
  'I think that there is no better way than having some coffee while enjoying beautiful sunrise over St Lawrence River on my balcony.and listening music by Leonard Cohen!! :)#MontrealCoffeeCulture',
  'Did anyone see me walking down my street today dressed like Lady Gaga?? Oh yes they did!! And now im going shopping tomorrow lol xD XxX#Halloweencostumeshopfest',
]
const STEPS = [4, 10, 20, 32, 34]

export function BotOrNot() {
  const c = useCopy()
  const b = c.botornot
  const [at, setAt] = useState(0)
  const [caught, setCaught] = useState(0)
  const [last, setLast] = useState<'person' | 'bot' | null>(null)
  const bot = useRef<HTMLDivElement>(null)
  const over = at >= POSTS.length

  // the robot keeps an eye on you
  useEffect(() => {
    const el = bot.current!
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.28), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260)
      el.style.setProperty('--mx', String((dx / d) * k)); el.style.setProperty('--my', String((dy / d) * k))
    }
    window.addEventListener('pointermove', move, { passive: true }); return () => window.removeEventListener('pointermove', move)
  }, [])

  const answer = (v: 'person' | 'bot') => { setLast(v); if (v === 'bot') setCaught((n) => n + 1); setAt((n) => n + 1) }
  const again = () => { setAt(0); setCaught(0); setLast(null) }

  return (
    <Scene id="botornot">
      <Head id="botornot" line={b.line} role={b.role} />
      <div className="bon" data-core>
        <div className={`bot${over ? ' is-over' : ''}${last ? ` is-${last}` : ''}`} ref={bot} key={`bot-${over}`}>
          <div className="bot__in" key={at}>
            <Obj img={over ? 'robotphi' : 'robothuman'}>
              <span className="eyes" aria-hidden><i style={{ '--ex': -1.2, '--ey': -5.53 } as CSSProperties} /><i style={{ '--ex': 1.2, '--ey': -5.53 } as CSSProperties} /></span>
            </Obj>
          </div>
        </div>
        <div className="game">
          {!over ? (
            <>
              <div className="pile">
                {POSTS.map((p, i) => (
                  <blockquote key={i} className={i < at ? `is-gone is-gone--${last}` : i === at ? 'is-top' : ''} style={{ '--k': i - at } as CSSProperties} aria-hidden={i !== at}><p>{p}</p></blockquote>
                ))}
              </div>
              <div className="game__ask">
                <p><b>{b.ask}</b> <span>{b.count(at + 1)}</span></p>
                <div><button type="button" className="big" onClick={() => answer('person')}>{b.person}</button><button type="button" className="big big--ink" onClick={() => answer('bot')}>{b.bot}</button></div>
              </div>
            </>
          ) : (
            <div className="reveal" role="status">
              <h3>{b.endH}</h3>
              <p>{b.end(caught)}</p>
              <button type="button" className="btn btn--ink" onClick={again}>{b.again}</button>
            </div>
          )}
        </div>
      </div>
      <figure className="climb">
        <figcaption><h3>{b.chartH}</h3></figcaption>
        <ol>
          {STEPS.map((v, i) => <li key={v} style={{ '--v': v } as CSSProperties}><span className="climb__bar"><b>{v}%</b><i /></span><span className="climb__t">{b.steps[i]}</span></li>)}
          <li className="climb__human" aria-label={b.human}><span>{b.human}</span></li>
        </ol>
      </figure>
      <div className="foot2"><Facts items={b.facts} /><div className="foot2__r"><p><Zh>{b.more}</Zh></p><Links items={b.links} /></div></div>
    </Scene>
  )
}
