import { useEffect, useRef, useState, type ReactNode } from 'react'
import { entities, refs } from '../data/content'
import { usePreview } from './PreviewLayer'

/** Superscript citation(s): [1][2]. Hovering previews the source; clicking jumps to References. */
export function Cite({ ids }: { ids: number[] }) {
  const preview = usePreview()
  return (
    <sup className="cite">
      {ids.map((id) => {
        const r = refs.find((x) => x.id === id)
        return (
          <a
            key={id}
            href={`#ref-${id}`}
            data-cite={id}
            aria-label={r ? `Source ${id}: ${r.publisher}, ${r.title}` : `Source ${id}`}
            onMouseEnter={(e) => preview.showRef(id, e.currentTarget)}
            onMouseLeave={() => preview.hide()}
            onFocus={(e) => preview.showRef(id, e.currentTarget)}
            onBlur={() => preview.hide()}
          >
            [{id}]
          </a>
        )
      })}
    </sup>
  )
}

/** Internal wiki link to an entity. Missing entities render as honest red links. */
export function W({ id, children }: { id: string; children?: ReactNode }) {
  const e = entities.find((x) => x.id === id)
  const preview = usePreview()
  if (!e) return <>{children}</>
  const label = children ?? e.name
  const href = e.missing ? undefined : `#${e.anchor ?? 'top'}`
  return (
    <a
      className={e.missing ? 'wikilink redlink' : 'wikilink'}
      href={href}
      aria-disabled={e.missing || undefined}
      tabIndex={0}
      title={e.missing ? `${e.name} (page does not exist yet)` : undefined}
      onMouseEnter={(ev) => preview.showEntity(e.id, ev.currentTarget)}
      onMouseLeave={() => preview.hide()}
      onFocus={(ev) => preview.showEntity(e.id, ev.currentTarget)}
      onBlur={() => preview.hide()}
      onClick={(ev) => { if (e.missing) ev.preventDefault() }}
    >
      {label}
      {e.missing && <span className="sr-only"> (page not yet written)</span>}
    </a>
  )
}

/** Fluorescent highlighter stroke, drawn once when the claim scrolls into view. */
export function Mark({ children, delay = 0, instant = false }: { children: ReactNode; delay?: number; instant?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const [on, setOn] = useState(instant)
  useEffect(() => {
    if (instant) { setOn(true); return }
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        window.setTimeout(() => setOn(true), delay)
        io.disconnect()
      }
    }, { rootMargin: '0px 0px -12% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [delay, instant])
  return <mark ref={ref} className={on ? 'hl is-on' : 'hl'}>{children}</mark>
}

/** Wikipedia "thumb" figure: framed, numbered, captioned. */
export function Figure({ id, n, caption, children, wide = false }: { id?: string; n: number; caption: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <figure id={id} className={wide ? 'thumb thumb--wide' : 'thumb'}>
      <div className="thumb__body">{children}</div>
      <figcaption><span className="thumb__n">Figure {n}.</span> {caption}</figcaption>
    </figure>
  )
}

/** Wikipedia hatnote: the italic note above a section. */
export function Hatnote({ children }: { children: ReactNode }) {
  return <div className="hatnote" role="note">{children}</div>
}
