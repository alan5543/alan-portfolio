import { useEffect, useState } from 'react'
import { useC } from './copy'

/** Phone-only bottom tab bar, like a native app: four destinations, the current section lit. */
const TABS = [
  { id: 'works', key: 'work' as const, d: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { id: 'experience', key: 'experience' as const, d: 'M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7M4 8.5A1.5 1.5 0 0 1 5.5 7h13A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5zM4 12.5h16' },
  { id: 'ask', key: 'ask' as const, d: 'M12 3.5l1.8 4.7 4.7 1.8-4.7 1.8L12 16.5l-1.8-4.7L5.5 10l4.7-1.8zM18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z' },
  { id: 'contact', key: 'contact' as const, d: 'M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5zM4.5 6.5l7.5 6 7.5-6' },
]

export function MobileTabs() {
  const c = useC()
  const [active, setActive] = useState<string>('')
  useEffect(() => {
    const els = TABS.map((t) => document.getElementById(t.id)).filter((e): e is HTMLElement => !!e)
    const seen = new Map<string, number>()
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0))
      let best = ''
      let score = 0
      seen.forEach((v, k) => { if (v > score) { score = v; best = k } })
      setActive(score > 0 ? best : '')
    }, { threshold: [0, 0.15, 0.3, 0.5, 0.75], rootMargin: '-35% 0px -45% 0px' })
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [])
  return (
    <nav className="tabs" aria-label={c.nav.menu}>
      {TABS.map((t) => (
        <a key={t.id} href={`#${t.id}`} className={`tabs__item${active === t.id ? ' is-on' : ''}`} aria-current={active === t.id ? 'true' : undefined}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={t.d} /></svg>
          <span>{c.nav[t.key]}</span>
        </a>
      ))}
    </nav>
  )
}
