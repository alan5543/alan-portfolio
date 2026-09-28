import { useEffect, useId, useRef, useState } from 'react'
import { contact } from '../data/content'
import { useC } from '../v4/copy'
import { IconDoc } from './icons'

/** One résumé control with a two-item disclosure: AI Engineer / Software (Mobile & Full-Stack). */
export function ResumeMenu({ variant = 'tool' }: { variant?: 'tool' | 'btn' }) {
  const c = useC()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [open])
  return (
    <div className="menu" ref={ref} onBlur={(e) => { if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false) }}>
      <button className={variant === 'btn' ? 'btn' : 'tool'} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <IconDoc /> <span className="tool__label">{c.ui.resume}</span>
        <span className="menu__caret" aria-hidden />
      </button>
      {open && (
        <div className={`menu__pop${variant === 'btn' ? ' menu__pop--left' : ''}`} id={id}>
          <a href={contact.resumeAI} download>{c.ui.resumeAI} <span>{c.ui.pdf}</span></a>
          <a href={contact.resumeSoftware} download>{c.ui.resumeSoftware} <span>{c.ui.pdf}</span></a>
        </div>
      )}
    </div>
  )
}
