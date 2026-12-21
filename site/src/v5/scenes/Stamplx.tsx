import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useCopy } from '../copy'
import { Facts, Links, Zh } from '../bits'
import { Head, Obj, Scene } from './Scene'
import { QR, QR_SIZE } from './qr'

type Shop = 'tea' | 'cafe' | 'coffee' | 'hair' | 'bakery'
const SHOPS: { id: Shop; icon: string; of: number; has: number }[] = [
  { id: 'tea', icon: 'i-tea', of: 8, has: 7 },
  { id: 'cafe', icon: 'i-plate', of: 10, has: 6 },
  { id: 'coffee', icon: 'i-coffee', of: 8, has: 3 },
  { id: 'hair', icon: 'i-scissors', of: 6, has: 4 },
  { id: 'bakery', icon: 'i-bread', of: 10, has: 4 },
]
const Glyph = ({ id, className = '' }: { id: string; className?: string }) => <svg className={className} viewBox="0 0 64 64" aria-hidden><use href={`v5/stamplx.svg#${id}`} /></svg>
export const Qr = () => <svg className="qr" viewBox={`-2 -2 ${QR_SIZE + 4} ${QR_SIZE + 4}`} aria-hidden><rect x="-2" y="-2" width={QR_SIZE + 4} height={QR_SIZE + 4} fill="#fff" /><path d={QR} fill="#0b2e18" /></svg>
const STALL = { before: 550, after: 43 }

export function Stamplx() {
  const c = useCopy()
  const s = c.stamplx
  const [mode, setMode] = useState<'before' | 'after'>('before')
  const [open, setOpen] = useState<Shop | null>(null)
  const [extra, setExtra] = useState<Partial<Record<Shop, number>>>({})
  const [scan, setScan] = useState(false)
  const [fresh, setFresh] = useState<string | null>(null)
  const ms = useRef<HTMLElement>(null)
  const busy = useRef(0)
  const timers = useRef<number[]>([])
  useEffect(() => { const t = timers.current; return () => { t.forEach(clearTimeout); cancelAnimationFrame(busy.current) } }, [])
  const later = (f: () => void, t: number) => { timers.current.push(window.setTimeout(f, t)) }

  /** The phone does nothing for as long as the first (or the fixed) version did, then the card opens. */
  const tap = (id: Shop | null) => {
    if (busy.current) return
    const wait = STALL[mode], t0 = performance.now()
    const run = () => {
      const t = performance.now() - t0
      if (ms.current) ms.current.textContent = String(Math.min(wait, Math.round(t)))
      if (t < wait) busy.current = requestAnimationFrame(run)
      else { busy.current = 0; setOpen(id); setFresh(null) }
    }
    busy.current = requestAnimationFrame(run)
  }
  const count = (x: (typeof SHOPS)[number]) => Math.min(x.of, x.has + (extra[x.id] ?? 0))
  const doScan = () => {
    if (!open || scan) return
    const id = open
    setScan(true)
    later(() => { setScan(false) }, 1150)
    later(() => { setExtra((e) => ({ ...e, [id]: (e[id] ?? 0) + 1 })); setFresh(id) }, 1420)
  }
  const cur = SHOPS.find((x) => x.id === open)
  const full = !!cur && count(cur) === cur.of
  const stars = 34 + Object.values(extra).reduce((a, b) => a + (b ?? 0), 0)

  return (
    <Scene id="stamplx">
      <Head id="stamplx" line={s.line} role={s.role} />
      <div className="stx">
        <div className="stx__feel">
          <h3>{s.feelH}</h3>
          <p><Zh>{s.feelP}</Zh></p>
          <p className="stx__ms" aria-hidden><b ref={ms}>{STALL[mode]}</b> ms</p>
          <div className="seg" role="group" aria-label={s.feelH}>
            {(['before', 'after'] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); if (ms.current) ms.current.textContent = String(STALL[m]) }}>{s[m]} <span>{STALL[m]} ms</span></button>
            ))}
          </div>
          <a className="stand" href="https://demo.stamplx.com" target="_blank" rel="noreferrer"><Qr /><span>demo.stamplx.com</span></a>
        </div>

        <div className="phone" data-core>
          <Obj img="phoneblank" />
          <div className="ui">
            <div className="ui__bar" aria-hidden><span>9:41</span><i /><svg viewBox="0 0 60 14"><path d="M0 9h3v5H0zM5 6h3v8H5zM10 3h3v11h-3zM15 0h3v14h-3z" /><path d="M24 5a10 10 0 0 1 14 0l-2 2a7 7 0 0 0-10 0zM28 9a5 5 0 0 1 6 0l-3 4z" /><rect x="43" y="1" width="15" height="12" rx="3" /></svg></div>
            <div className="ui__top"><p className="ui__h">{s.wallet}</p><p className="ui__star"><Glyph id="g-coin" /><b key={stars}>{stars}</b></p></div>
            <p className="ui__sub"><b>5 {s.cards}</b><span>{s.tap}</span></p>
            <ul className={`deck${open ? ' has-open' : ''}`}>
              {SHOPS.map((x, i) => {
                const n = count(x), shop = s.shops[x.id], is = open === x.id
                const below = open ? SHOPS.filter((y) => y.id !== open).findIndex((y) => y.id === x.id) : 0
                return (
                  <li key={x.id} className={`wcard wcard--${x.id}${is ? ' is-open' : ''}`} style={{ '--i': i, '--b': below, zIndex: i + 1 } as CSSProperties}>
                    <button type="button" onClick={() => tap(is ? null : x.id)} aria-expanded={is}>
                      <span className="wcard__head"><span className="wcard__ic"><Glyph id={x.icon} /></span><span className="wcard__n"><b>{shop.n}</b><small>{shop.k}</small></span><span className="wcard__c"><b>{n}</b>/{x.of}</span></span>
                      <span className={`wcard__band of-${x.of}`}>
                        {Array.from({ length: x.of }, (_, k) => (
                          <span key={k} className={`ws${k < n ? ' is-on' : ''}${fresh === x.id && k === n - 1 ? ' is-new' : ''}`}>{k < n ? <Glyph id={k === x.of - 1 ? 'i-gift' : x.icon} /> : k === x.of - 1 ? <em>{s.gift}</em> : null}</span>
                        ))}
                      </span>
                      <span className="wcard__foot"><Glyph id="i-gift" /><span>{x.of} · <b>{shop.g}</b></span><span>{s.toGo(x.of - n)}</span></span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className={`ui__tabs${open ? ' is-off' : ''}`} aria-hidden>
              <svg viewBox="0 0 24 24"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" /></svg><svg className="is-cur" viewBox="0 0 24 24"><path d="M4 7h15a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h11v3M16 13h1.5" /></svg>
              <b><svg viewBox="0 0 24 24"><path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4M8 12h8" /></svg></b>
              <svg viewBox="0 0 24 24"><path d="M4 9h16v4H4zM6 13v7h12v-7M12 9v11M12 9C9 9 7 7.6 7.6 5.6 8.3 3.6 11 4.4 12 9zM12 9c3 0 5-1.4 4.4-3.4C15.700 3.600 13 4.400 12 9z" /></svg><svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20c.6-4 3.600-5.500 7.500-5.500s6.900 1.500 7.500 5.500" /></svg>
            </div>
            <div className={`ui__act${open && !scan ? ' is-in' : ''}`} aria-live="polite">
              {full ? <p className="ui__full">{open === 'tea' ? s.full : `${s.shops[open!].g}!`}</p> : <button type="button" className="ui__scan" onClick={doScan} disabled={!open || scan} tabIndex={open ? 0 : -1}>{s.scan}</button>}
              <button type="button" className="ui__back" onClick={() => { if (full && cur) setExtra((e) => ({ ...e, [cur.id]: 0 })); tap(null) }} tabIndex={open ? 0 : -1}>{full ? s.again : s.back}</button>
            </div>
            <div className={`ui__cam${scan ? ' is-in' : ''}`} aria-hidden><Qr /><i /></div>
          </div>
        </div>

        <div className="stx__side">
          <Facts items={s.facts} />
          <p><Zh>{s.more}</Zh></p>
          <Links items={s.links} />
          <p className="fine">{s.demo}</p>
        </div>
      </div>
    </Scene>
  )
}
