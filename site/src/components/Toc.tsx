import { useEffect, useRef, useState } from 'react'
import { IconList, IconClose } from './icons'

export type TocItem = { id: string; label: string; n: string; depth: 1 | 2 }

export const TOC: TocItem[] = [
  { id: 'top', label: '(Top)', n: '', depth: 1 },
  { id: 'career', label: 'Career', n: '1', depth: 1 },
  { id: 'beever-ai', label: 'Beever AI', n: '1.1', depth: 2 },
  { id: 'stamplx', label: 'Stamplx', n: '1.2', depth: 2 },
  { id: 'mcgill', label: 'McGill University', n: '1.3', depth: 2 },
  { id: 'lalamove', label: 'Lalamove', n: '1.4', depth: 2 },
  { id: 'solos', label: 'Solos', n: '1.5', depth: 2 },
  { id: 'works', label: 'Selected works', n: '2', depth: 1 },
  { id: 'education', label: 'Education', n: '3', depth: 1 },
  { id: 'graph', label: 'Knowledge graph', n: '4', depth: 1 },
  { id: 'history', label: 'Revision history', n: '5', depth: 1 },
  { id: 'talk', label: 'Talk', n: '6', depth: 1 },
  { id: 'references', label: 'References', n: '7', depth: 1 },
]

function useActive() {
  const [active, setActive] = useState('top')
  useEffect(() => {
    const els = TOC.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[]
    const onScroll = () => {
      const y = window.scrollY + window.innerHeight * 0.28
      let cur = 'top'
      for (const el of els) if (el.offsetTop <= y) cur = el.id
      setActive(cur)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return active
}

export function Toc() {
  const active = useActive()
  const [open, setOpen] = useState(false)
  const fabRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const close = (restore = true) => { setOpen(false); if (restore) fabRef.current?.focus() }
  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close() }
      if (e.key === 'Tab' && panelRef.current) {
        const f = [...panelRef.current.querySelectorAll<HTMLElement>('a[href], button')]
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <>
      <nav className="toc" aria-label="Contents">
        <div className="toc__head">Contents</div>
        <ol>
          {TOC.map((t) => (
            <li key={t.id} className={`toc__item d${t.depth}${active === t.id ? ' is-active' : ''}`}>
              <a href={`#${t.id}`} aria-current={active === t.id ? 'location' : undefined}>
                {t.n && <span className="toc__n tnum">{t.n}</span>}
                <span>{t.label}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <button ref={fabRef} className="toc-fab" onClick={() => setOpen(true)} aria-label="Open contents" aria-expanded={open}>
        <IconList />
      </button>
      {open && (
        <div className="toc-sheet" onClick={() => close()}>
          <div ref={panelRef} className="toc-sheet__panel" role="dialog" aria-modal="true" aria-label="Contents" onClick={(e) => e.stopPropagation()}>
            <div className="toc-sheet__bar">
              <span>Contents</span>
              <button ref={closeRef} className="tool tool--icon" onClick={() => close()} aria-label="Close contents"><IconClose /></button>
            </div>
            <ol>
              {TOC.map((t) => (
                <li key={t.id} className={`toc__item d${t.depth}${active === t.id ? ' is-active' : ''}`}>
                  <a href={`#${t.id}`} onClick={() => { close(false); window.setTimeout(() => document.getElementById(t.id)?.querySelector<HTMLElement>('h2, h3, h1')?.focus({ preventScroll: true }), 50) }}>
                    {t.n && <span className="toc__n tnum">{t.n}</span>}
                    <span>{t.label}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </>
  )
}
