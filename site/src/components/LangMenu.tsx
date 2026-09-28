import { useEffect, useRef, useState } from 'react'
import { LANGS, useLang } from '../i18n/lang'
import { useC } from '../v4/copy'

/** Wikipedia-style language button: the 文A glyph plus "3 languages". */
function IconLang() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M2.5 4.5h7M6 3v1.5M8.2 4.5c-.6 2.9-2.5 5.2-5.2 6.6M4.6 7.4c1 1.4 2.4 2.6 3.9 3.3" />
      <path d="m10.5 17 3.2-8 3.3 8M11.6 14.3h4.2" />
    </svg>
  )
}

export function LangMenu({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLang()
  const c = useC()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [open])
  const current = LANGS.find((l) => l.id === lang)!
  return (
    <div className={`menu langmenu${compact ? ' langmenu--compact' : ''}`} ref={ref} onBlur={(e) => { if (!ref.current?.contains(e.relatedTarget as Node)) setOpen(false) }}>
      <button className="tool" aria-expanded={open} aria-controls="lang-pop" onClick={() => setOpen((o) => !o)} aria-label={`${c.ui.languages}: ${current.label}`}>
        <IconLang />
        <span className="tool__label">{compact ? current.short : c.ui.languages}</span>
      </button>
      {open && (
        <div className="menu__pop" id="lang-pop">
          {LANGS.map((l) => (
            <button
              key={l.id}
              className={`menu__item${l.id === lang ? ' is-current' : ''}`}
              lang={l.id}
              aria-current={l.id === lang || undefined}
              onClick={() => { setLang(l.id); setOpen(false) }}
            >
              {l.label} <span>{l.short}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
