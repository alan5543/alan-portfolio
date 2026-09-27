import { useEffect, useRef, useState } from 'react'
import { contact } from '../data/content'
import { AtlasMark, IconDoc, IconMoon, IconSearch, IconSun } from './icons'
import { useAsk } from '../figures/AskAtlas'

type Theme = 'light' | 'dark'

function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('atlas-theme') as Theme | null
      if (saved) return saved
    } catch { /* storage blocked */ }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  useEffect(() => {
    const flip = () => setTheme((t) => { const n = t === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('atlas-theme', n) } catch { /* blocked */ } return n })
    window.addEventListener('atlas:toggle-theme', flip)
    return () => window.removeEventListener('atlas:toggle-theme', flip)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', theme === 'dark' ? '#101418' : '#ffffff'))
  }, [theme])
  const toggle = () => setTheme((t) => {
    const next = t === 'dark' ? 'light' : 'dark'
    try { localStorage.setItem('atlas-theme', next) } catch { /* storage blocked */ }
    return next
  })
  return [theme, toggle]
}

export function Header() {
  const [theme, toggle] = useTheme()
  const ask = useAsk()
  const [menu, setMenu] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [menu])

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <a className="brand" href="#top" aria-label="Alan Yang: back to top">
          <AtlasMark />
          <span className="brand__word">
            <span className="brand__name">Alan Yang</span>
            <span className="brand__tag">Atlas · the living wiki</span>
          </span>
        </a>

        <button className="search" onClick={() => ask.open()} aria-label="Ask Atlas about Alan">
          <IconSearch />
          <span className="search__ph">Ask Atlas about Alan…</span>
          <kbd className="search__kbd">{isMac ? '⌘' : 'Ctrl'} K</kbd>
        </button>

        <nav className="topbar__actions" aria-label="Page tools">
          <div className="menu" ref={menuRef} onBlur={(e) => { if (!menuRef.current?.contains(e.relatedTarget as Node)) setMenu(false) }}>
            <button className="tool" aria-expanded={menu} aria-controls="resume-pop" onClick={() => setMenu((m) => !m)}>
              <IconDoc /> <span className="tool__label">Résumé</span>
            </button>
            {menu && (
              <div className="menu__pop" id="resume-pop">
                <a href={contact.resumeAI} download>AI Research Engineer <span>PDF</span></a>
                <a href={contact.resumeSoftware} download>Software Engineer, Mobile &amp; Full-Stack <span>PDF</span></a>
              </div>
            )}
          </div>
          <button className="tool tool--icon tool--theme" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light appearance' : 'Switch to dark appearance'}>
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>
          <a className="tool tool--solid" href="#talk"><span className="tool__long">Talk to Alan</span><span className="tool__short">Talk</span></a>
        </nav>
      </div>
    </header>
  )
}
