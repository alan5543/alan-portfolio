import { lazy, Suspense, useEffect, useRef, type ReactNode } from 'react'
import { IconClose, IconExternal } from '../components/icons'
import { useBx } from './bx'
import { useC, type CaseId } from './copy'
import { DriverPhone, EduArch, LatencyTimeline } from './visuals'
import { LiteVideo, VIDEOS, WatchOnYouTube } from './Video'

const AtlasPipeline = lazy(() => import('../figures/AtlasPipeline').then((m) => ({ default: m.AtlasPipeline })))
const WalletDeck = lazy(() => import('../figures/WalletDeck').then((m) => ({ default: m.WalletDeck })))
const BeeverBenchChart = lazy(() => import('../figures/BeeverBenchChart').then((m) => ({ default: m.BeeverBenchChart })))
const BotOrNotChart = lazy(() => import('../figures/BotOrNotChart').then((m) => ({ default: m.BotOrNotChart })))

function Demo({ id }: { id: CaseId }): ReactNode {
  const wait = <div className="case__wait" aria-busy="true" />
  if (id === 'atlas') return <Suspense fallback={wait}><BeeverBenchChart /><AtlasPipeline /></Suspense>
  if (id === 'stamplx') return <Suspense fallback={wait}><WalletDeck /></Suspense>
  if (id === 'botornot') return <Suspense fallback={wait}><BotOrNotChart /></Suspense>
  if (id === 'lalamove') return <div className="case__phone"><DriverPhone /></div>
  return <><LatencyTimeline /><EduArch /></>
}

/** A case study in a native modal dialog: focus is trapped, Esc and the backdrop close it, the page behind stops scrolling. */
export function CaseDialog({ id, onClose }: { id: CaseId | null; onClose: () => void }) {
  const c = useC()
  const bx = useBx()
  const ref = useRef<HTMLDialogElement>(null)
  const cs = c.cases.find((x) => x.id === id) ?? null

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (cs && !d.open) {
      d.showModal()
      d.focus()
      document.documentElement.classList.add('is-locked')
      window.dispatchEvent(new Event('v4:lock'))
      d.querySelector<HTMLElement>('.case__scroll')?.scrollTo(0, 0)
    }
    if (!cs && d.open) d.close()
  }, [cs])

  // phones: the case study is a bottom sheet; drag its header down to dismiss
  const drag = useRef<{ y: number; t: number; dy: number } | null>(null)
  const isSheet = () => window.matchMedia('(max-width: 760px)').matches
  const dismiss = () => {
    const d = ref.current
    if (!d) return
    if (!isSheet() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { d.close(); return }
    d.style.transform = ''
    d.classList.add('is-closing')
    window.setTimeout(() => d.close(), 260)
  }
  const onDown = (e: React.PointerEvent) => {
    if (!isSheet() || (e.target as HTMLElement).closest('button')) return
    drag.current = { y: e.clientY, t: performance.now(), dy: 0 }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent) => {
    const g = drag.current
    const d = ref.current
    if (!g || !d) return
    g.dy = Math.max(0, e.clientY - g.y)
    d.style.transition = 'none'
    d.style.transform = `translateY(${g.dy}px)`
  }
  const onUp = () => {
    const g = drag.current
    const d = ref.current
    drag.current = null
    if (!g || !d) return
    const v = g.dy / Math.max(1, performance.now() - g.t)
    d.style.transition = ''
    if (g.dy > 110 || v > 0.7) dismiss()
    else d.style.transform = ''
  }

  const closed = () => {
    ref.current?.classList.remove('is-closing')
    if (ref.current) ref.current.style.transform = ''
    document.documentElement.classList.remove('is-locked')
    window.dispatchEvent(new Event('v4:unlock'))
    onClose()
  }

  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      className={`case${cs ? ` case--${cs.lane}` : ''}`}
      aria-labelledby="case-title"
      onClose={closed}
      onClick={(e) => { if (e.target === e.currentTarget) dismiss() }}
    >
      {cs && (
        <div className="case__scroll" data-lenis-prevent>
          <header className="case__head" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            <span className="case__grab" aria-hidden />
            <div>
              <p className="case__role">{cs.role}</p>
              <h2 className="case__title" id="case-title">{cs.title}</h2>
            </div>
            <button type="button" className="case__close" onClick={dismiss} aria-label={c.caseUi.close}>
              <IconClose width={20} height={20} />
            </button>
          </header>

          <p className="case__summary">{bx(cs.summary)}</p>

          <h3 className="sr-only">{c.caseUi.results}</h3>
          <ul className="case__results">
            {cs.results.map(([v, l]) => <li key={v}><b className="tnum">{v}</b><span>{bx(l)}</span></li>)}
          </ul>

          {VIDEOS[cs.id] && (
            <>
              <h3 className="case__h">{c.caseUi.video}</h3>
              <LiteVideo vid={VIDEOS[cs.id]} />
              <WatchOnYouTube id={VIDEOS[cs.id].id} />
            </>
          )}

          <h3 className="case__h">{c.caseUi.built}</h3>
          <ul className="case__built">
            {cs.built.map((b) => <li key={b}>{bx(b)}</li>)}
          </ul>
          {cs.note && <p className="case__note">{bx(cs.note)}</p>}

          <div className="case__demo">
            <Demo id={cs.id} />
          </div>

          <h3 className="case__h">{c.caseUi.stack}</h3>
          <ul className="chips">
            {cs.stack.map((s) => <li key={s}>{s}</li>)}
          </ul>

          {cs.links.length > 0 && (
            <div className="case__links">
              {cs.links.map((l) => (
                <a key={l.href} className="btn" href={l.href} target="_blank" rel="noreferrer">{l.label} <IconExternal width={14} height={14} /></a>
              ))}
            </div>
          )}
        </div>
      )}
    </dialog>
  )
}
