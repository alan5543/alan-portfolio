import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { entities, refs } from '../data/content'
import { IconExternal } from './icons'

type Target = { kind: 'entity'; id: string } | { kind: 'ref'; id: number }
type Api = { showEntity: (id: string, el: HTMLElement) => void; showRef: (id: number, el: HTMLElement) => void; hide: () => void }

const Ctx = createContext<Api>({ showEntity: () => {}, showRef: () => {}, hide: () => {} })
export const usePreview = () => useContext(Ctx)

const W = 320

export function PreviewLayer({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<Target | null>(null)
  const [pos, setPos] = useState({ x: 0, y: 0, above: false })
  const showT = useRef<number>(0)
  const hideT = useRef<number>(0)
  const reduce = useReducedMotion()
  const finePointer = useRef(true)

  useEffect(() => {
    finePointer.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const onScroll = () => setTarget(null)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const place = (el: HTMLElement) => {
    const r = el.getBoundingClientRect()
    const x = Math.min(Math.max(12, r.left + r.width / 2 - W / 2), window.innerWidth - W - 12)
    const H = 330
    const above = r.bottom + H > window.innerHeight && r.top - H > 72
    const y = above ? r.top - 10 : Math.min(r.bottom + 10, window.innerHeight - H - 8)
    setPos({ x, y: Math.max(72, y), above })
  }

  const open = useCallback((t: Target, el: HTMLElement) => {
    if (!finePointer.current && !el.matches(':focus-visible')) return
    window.clearTimeout(hideT.current)
    window.clearTimeout(showT.current)
    showT.current = window.setTimeout(() => { place(el); setTarget(t) }, 260)
  }, [])

  const api: Api = useMemo(() => ({
    showEntity: (id, el) => open({ kind: 'entity', id }, el),
    showRef: (id, el) => open({ kind: 'ref', id }, el),
    hide: () => {
      window.clearTimeout(showT.current)
      hideT.current = window.setTimeout(() => setTarget(null), 180)
    },
  }), [open])

  const keep = () => window.clearTimeout(hideT.current)

  return (
    <Ctx.Provider value={api}>
      {children}
      <AnimatePresence>
        {target && (
          <motion.div
            key={`${target.kind}-${target.id}`}
            className="preview"
            role="tooltip"
            style={{ left: pos.x, top: pos.y, width: W, translateY: pos.above ? '-100%' : 0 }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: pos.above ? 6 : -6, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onMouseEnter={keep}
            onMouseLeave={api.hide}
          >
            {target.kind === 'entity' ? <EntityCard id={target.id} /> : <RefCard id={target.id} />}
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  )
}

function EntityCard({ id }: { id: string }) {
  const e = entities.find((x) => x.id === id)
  if (!e) return null
  return (
    <div className="preview__entity">
      {e.image && !e.missing && <img src={e.image} alt="" loading="lazy" className="preview__img" />}
      <div className="preview__text">
        <div className="preview__title">{e.name}</div>
        {e.missing && <div className="preview__missing">Atlas knows about this page but has not compiled it yet.</div>}
        <p>{e.summary}</p>
        {e.stat && <div className="preview__stat"><span className="hl is-on">{e.stat}</span></div>}
      </div>
    </div>
  )
}

function RefCard({ id }: { id: number }) {
  const r = refs.find((x) => x.id === id)
  if (!r) return null
  return (
    <div className="preview__ref">
      <div className="preview__refhead"><span className="mono">[{r.id}]</span> {r.publisher}</div>
      <div className="preview__title preview__title--sm">{r.title}</div>
      {r.note && <p>{r.note}</p>}
      <div className="preview__meta">
        {r.date && <span>{r.date}</span>}
        {r.url && <a href={r.url} target="_blank" rel="noreferrer">Open source <IconExternal /></a>}
        {!r.url && <span className="preview__private">Unpublished; available on request</span>}
      </div>
    </div>
  )
}
