import { useEffect, useRef, useState } from 'react'
import { IconClose } from '../components/icons'
import { useC } from './copy'

/** Product demo videos on YouTube, keyed by case-study or project id. */
export const VIDEOS: Record<string, { id: string; title: string }> = {
  stamplx: { id: 'PDkltN-d9CY', title: 'What is Stamplx?' },
  uask: { id: 'bel31lMmFdE', title: 'McGill UAsk Demonstration' },
  travel: { id: 'trWZnNzofPs', title: 'Travel Planning Just Got Easier!' },
  grocery: { id: '23S-vV6ZRFo', title: 'GroceryShare: trace and split groceries with an AI agent' },
}

const embed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`

function PlayIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
      <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" />
    </svg>
  )
}

/**
 * A lightweight YouTube player: only the thumbnail loads with the page;
 * YouTube's player (and its cookies) load when the visitor presses play.
 */
export function LiteVideo({ vid, autoplay = false }: { vid: { id: string; title: string }; autoplay?: boolean }) {
  const c = useC()
  const [on, setOn] = useState(autoplay)
  return (
    <div className="video">
      {on ? (
        <iframe
          src={embed(vid.id)}
          title={vid.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className="video__poster" onClick={() => setOn(true)} aria-label={`${c.caseUi.play}: ${vid.title}`}>
          <img src={`https://i.ytimg.com/vi/${vid.id}/maxresdefault.jpg`} alt="" width={1280} height={720} />
          <span className="video__play"><PlayIcon /></span>
          <span className="video__title">{vid.title}</span>
        </button>
      )}
    </div>
  )
}

/** YouTube sometimes asks embedded viewers to sign in; the app or site always plays. */
function WatchOnYouTube({ id }: { id: string }) {
  const c = useC()
  return (
    <a className="video__yt" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" fill="currentColor" /></svg>
      {c.caseUi.youtube}
    </a>
  )
}
export { WatchOnYouTube }

/** A small modal that plays one demo video (used by "More projects"). */
export function VideoDialog({ vid, onClose }: { vid: { id: string; title: string } | null; onClose: () => void }) {
  const c = useC()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (vid && !d.open) {
      d.showModal()
      d.focus()
      document.documentElement.classList.add('is-locked')
      window.dispatchEvent(new Event('v4:lock'))
    }
    if (!vid && d.open) d.close()
  }, [vid])
  const closed = () => {
    document.documentElement.classList.remove('is-locked')
    window.dispatchEvent(new Event('v4:unlock'))
    onClose()
  }
  return (
    <dialog ref={ref} tabIndex={-1} className="vdlg" aria-label={vid?.title} onClose={closed} onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close() }}>
      {vid && (
        <>
          <div className="vdlg__head">
            <p>{vid.title}</p>
            <button type="button" className="case__close" onClick={() => ref.current?.close()} aria-label={c.caseUi.close}><IconClose width={20} height={20} /></button>
          </div>
          <LiteVideo vid={vid} autoplay />
          <WatchOnYouTube id={vid.id} />
        </>
      )}
    </dialog>
  )
}
