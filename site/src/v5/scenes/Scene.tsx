import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { useCopy, type ProjectId } from '../copy'
import { stamp } from '../store'
import { Zh } from '../bits'
import layers from '../table.json'

type Box = { w: number; h: number; x: number; y: number }
const L = layers as unknown as Record<string, { o: Box; s?: Box }>
export const layerOf = (img: string) => L[img]
const box = (b: Box) => ({ '--w': b.w, '--h': b.h, '--ox': b.x, '--oy': b.y }) as CSSProperties

/** A rendered object, drawn in centimetres (--u is the size of one). Its children sit on the same grid. */
export function Obj({ img, className = '', children, eager = false, shadow = true, alt = '' }: { img: string; className?: string; children?: ReactNode; eager?: boolean; shadow?: boolean; alt?: string }) {
  const l = L[img]
  const lazy = eager ? 'eager' : 'lazy'
  return (
    <span className={`obj ${className}`}>
      {shadow && l.s && <img className="lay lay--s" src={`v5/table/${img}-shadow.webp`} alt="" loading={lazy} decoding="async" style={box(l.s)} />}
      <img className="lay lay--o" src={`v5/table/${img}.webp`} alt={alt} loading={lazy} decoding="async" style={box(l.o)} />
      {children}
    </span>
  )
}

/** One project, one colour, one stamp. The stamp comes after a visitor has really stopped here. */
export function Scene({ id, children, className = '' }: { id: ProjectId; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!
    let t = 0
    const io = new IntersectionObserver(([e]) => {
      window.clearTimeout(t)
      if (e.isIntersecting) t = window.setTimeout(() => stamp(id), 1600)
    }, { rootMargin: '-42% 0px -42% 0px' })
    // the middle of the project has to be on screen, not only its edge
    io.observe(el.querySelector('[data-core]') ?? el)
    return () => { io.disconnect(); window.clearTimeout(t) }
  }, [id])
  return <section id={id} ref={ref} className={`scene scene--${id} ${className}`} aria-labelledby={`h-${id}`}>{children}</section>
}

export function Head({ id, line, role, sub }: { id: ProjectId; line: string; role: string; sub?: string }) {
  const c = useCopy()
  return (
    <header className="head">
      <h2 id={`h-${id}`} tabIndex={-1}>{c.names[id]}{sub && <small>{sub}</small>}</h2>
      <div className="head__say">
        <p className="head__line"><Zh>{line}</Zh></p>
        <p className="head__role">{role}</p>
      </div>
    </header>
  )
}
