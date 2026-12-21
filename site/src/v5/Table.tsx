import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { LANGS, useLang } from '../i18n/lang'
import { useCopy, type ProjectId } from './copy'
import { setDocked, useCard } from './store'
import { CardBack, CardFront } from './Card'
import { Zh } from './bits'
import layers from './table.json'

type Box = { w: number; h: number; x: number; y: number }
const L = layers as unknown as Record<string, { o: Box; s: Box }>
const box = (b: Box) => ({ '--w': b.w, '--h': b.h, '--ox': b.x, '--oy': b.y }) as CSSProperties

/** The things on the table. Each one is a project, and a link to it. */
const THINGS: { img: string; to: ProjectId | null; lift: number }[] = [
  { img: 'book', to: 'atlas', lift: 0.35 },
  { img: 'parcel', to: 'lalamove', lift: 0.7 },
  { img: 'glasses', to: 'solos', lift: 0.5 },
  { img: 'phone', to: 'stamplx', lift: 0.2 },
  { img: 'device', to: 'edumate', lift: 0.3 },
  { img: 'robot', to: 'botornot', lift: 0.6 },
  { img: 'stamp', to: null, lift: 0.8 },
]

export function Thing({ img, eyes = false }: { img: string; eyes?: boolean }) {
  return (
    <>
      <img className="lay lay--s" src={`v5/table/${img}-shadow.webp`} alt="" style={box(L[img].s)} />
      <img className="lay lay--o" src={`v5/table/${img}.webp`} alt="" style={box(L[img].o)} />
      {eyes && <span className="eyes" aria-hidden><i style={{ '--ex': -2.23, '--ey': -5.2 } as CSSProperties} /><i style={{ '--ex': 0.12, '--ey': -5.65 } as CSSProperties} /></span>}
    </>
  )
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function LangSwitch() {
  const { lang, setLang } = useLang()
  const c = useCopy()
  return (
    <div className="langs" role="group" aria-label={c.lang}>
      {LANGS.map((l) => <button key={l.id} type="button" lang={l.id} aria-pressed={lang === l.id} aria-label={l.id === 'en' ? 'EN, English' : l.label} onClick={() => setLang(l.id)}>{l.short}</button>)}
    </div>
  )
}

export function Table() {
  const c = useCopy()
  const { stamps } = useCard()
  const wrap = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [turned, setTurned] = useState(false)   // by hand
  const [flipped, setFlipped] = useState(false) // by scrolling
  const [hello, setHello] = useState(false)

  useEffect(() => {
    const w = wrap.current!, s = stage.current!
    const still = reduced()
    const set = (k: string, v: number | string) => s.style.setProperty(k, String(v))
    let dist = 1, raf = 0, mx = 0, my = 0, tx = 0, ty = 0
    const measure = () => {
      dist = Math.max(1, w.offsetHeight - s.offsetHeight)
      // where the corner card will sit, relative to the middle of the stage
      const dock = document.querySelector<HTMLElement>('.dock__card'); const card = s.querySelector<HTMLElement>('.card3')
      if (dock && card) {
        const cs = getComputedStyle(dock); const dw = parseFloat(cs.width), dh = parseFloat(cs.height)
        const g = getComputedStyle(dock.closest('.dock')!); const right = parseFloat(g.right), bottom = parseFloat(g.bottom)
        set('--dx', `${s.offsetWidth / 2 - right - dw / 2}px`); set('--dy', `${s.offsetHeight / 2 - bottom - dh / 2}px`); set('--ds', dw / card.offsetWidth)
      }
    }
    const scroll = () => {
      const p = clamp((window.scrollY - w.offsetTop) / dist)
      if (still) { setDocked(window.scrollY > w.offsetTop + s.offsetHeight * 0.6); return }
      const flip = io(seg(p, 0.04, 0.36)), dock = io(seg(p, 0.5, 0.8))
      set('--flip', flip); set('--lift', Math.sin(flip * Math.PI)); set('--out', io(seg(p, 0.03, 0.5))); set('--dock', dock); set('--say', seg(p, 0.56, 0.84))
      setFlipped(flip > 0.5); if (flip > 0.96) setHello(true); if (p > 0.03) setTurned(false)
      s.dataset.gone = String(p >= 0.8)
      setDocked(p >= 0.8)
    }
    const tick = () => {
      mx += (tx - mx) * 0.12; my += (ty - my) * 0.12
      set('--mx', mx.toFixed(4)); set('--my', my.toFixed(4))
      raf = Math.abs(tx - mx) + Math.abs(ty - my) > 0.002 ? requestAnimationFrame(tick) : 0
    }
    const move = (e: PointerEvent) => {
      if (still || e.pointerType === 'touch') return
      tx = clamp(e.clientX / window.innerWidth) * 2 - 1; ty = clamp(e.clientY / window.innerHeight) * 2 - 1
      if (!raf) raf = requestAnimationFrame(tick)
    }
    measure(); scroll()
    const ro = new ResizeObserver(() => { measure(); scroll() }); ro.observe(s)
    window.addEventListener('scroll', scroll, { passive: true }); window.addEventListener('pointermove', move, { passive: true })
    return () => { ro.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('scroll', scroll); window.removeEventListener('pointermove', move) }
  }, [])

  const back = turned || flipped
  const turn = () => { setTurned((v) => !v); window.setTimeout(() => setHello(true), 620) }
  return (
    <section className="table" ref={wrap} aria-label="Alan Yang">
      <div className="table__stage" ref={stage}>
        <LangSwitch />
        <div className={`card3${turned ? ' is-turned' : ''}`}>
          <div className="card3__shadow" aria-hidden />
          <div className="card3__in">
            <CardFront onTurn={turn} inert={back} />
            <CardBack stamps={stamps} hello={hello} inert={!back} />
          </div>
          {turned && !flipped && <button type="button" className="card3__hit" aria-label={c.card.turn} onClick={turn} />}
        </div>
        <div className="things">
          {THINGS.map((t, i) => {
            const st = { '--i': i, '--lift-z': t.lift } as CSSProperties
            const inner = <span className="thing__in"><Thing img={t.img} eyes={t.img === 'robot'} /></span>
            return t.to
              ? <a key={t.img} href={`#${t.to}`} className={`thing thing--${t.img}`} style={st}>{inner}<span className="thing__tag">{c.names[t.to]}</span></a>
              : <span key={t.img} className={`thing thing--${t.img}`} style={st} aria-hidden>{inner}</span>
          })}
        </div>
        <div className="table__say">
          <h2><Zh>{c.intro.h}</Zh></h2>
          <p><Zh>{c.intro.p}</Zh></p>
        </div>
      </div>
    </section>
  )
}
