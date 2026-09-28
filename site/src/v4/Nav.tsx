import { useEffect, useState } from 'react'
import { IconMoon, IconSun } from '../components/icons'
import { LangMenu } from '../components/LangMenu'
import { ResumeMenu } from '../components/ResumeMenu'
import { useC } from './copy'

type Theme = 'light' | 'dark'

function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('atlas-theme') as Theme | null
      if (saved === 'light' || saved === 'dark') return saved
    } catch { /* storage blocked */ }
    return 'dark'
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', theme === 'dark' ? '#0a0e14' : '#ffffff'))
  }, [theme])
  const toggle = () => setTheme((t) => {
    const next = t === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('atlas-theme', next) } catch { /* storage blocked */ }
    return next
  })
  return [theme, toggle]
}

/** The bar gains a surface once the page scrolls under it, and hides while reading down on small screens. */
function useScrollState() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const root = document.documentElement
    const mq = window.matchMedia('(max-width: 760px)')
    let last = window.scrollY
    let raf = 0
    const update = () => {
      raf = 0
      const y = window.scrollY
      setScrolled(y > 8)
      const dy = y - last
      if (Math.abs(dy) < 8) return
      const focusIn = !!document.activeElement?.closest('.nav')
      root.classList.toggle('nav-hidden', mq.matches && dy > 0 && y > 320 && !focusIn)
      last = y
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); root.classList.remove('nav-hidden') }
  }, [])
  return scrolled
}

export function Nav() {
  const c = useC()
  const [theme, toggle] = useTheme()
  const scrolled = useScrollState()
  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
      <div className="nav__inner">
        <a className="nav__brand" href="#top" aria-label="Alan Yang">
          <img className="nav__mono" src="favicon.svg" width={34} height={34} alt="" aria-hidden />
          <span className="nav__name">Alan Yang</span>
        </a>
        <nav className="nav__links" aria-label="Sections">
          <a href="#works">{c.nav.work}</a>
          <a href="#experience">{c.nav.experience}</a>
          <a href="#ask">{c.nav.ask}</a>
          <a href="#contact">{c.nav.contact}</a>
        </nav>
        <div className="nav__tools">
          <LangMenu compact />
          <button className="tool tool--icon" onClick={toggle} aria-label={theme === 'dark' ? c.ui.toLight : c.ui.toDark}>
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>
          <ResumeMenu />
        </div>
      </div>
    </header>
  )
}
