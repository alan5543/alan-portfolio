import { useEffect } from 'react'
import { LangProvider } from './i18n/lang'
import { loadZh } from './v5/bits'
import { useCopy } from './v5/copy'
import { Table } from './v5/Table'
import { Dock } from './v5/Dock'
import { Atlas } from './v5/scenes/Atlas'
import { Stamplx } from './v5/scenes/Stamplx'
import { EduMate } from './v5/scenes/EduMate'
import { BotOrNot } from './v5/scenes/BotOrNot'
import { Lalamove } from './v5/scenes/Lalamove'
import { Solos } from './v5/scenes/Solos'
import { More } from './v5/More'
import { Where } from './v5/Where'
import { Ask } from './v5/Ask'
import { End } from './v5/End'
import './v5/v5.css'
import './v5/scenes.css'
import './v5/rest.css'

/** Once the first screen is done, fetch the pictures further down, so a fast scroll never meets an empty place. */
function useWarmPictures() {
  useEffect(() => {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return
    let t = 0
    const warm = () => { t = window.setTimeout(() => document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]').forEach((i) => { i.loading = 'eager' }), 800) }
    if (document.readyState === 'complete') warm()
    else window.addEventListener('load', warm, { once: true })
    return () => { window.removeEventListener('load', warm); window.clearTimeout(t) }
  }, [])
}

function Page() {
  const c = useCopy()
  useEffect(() => { document.title = c.meta.title }, [c])
  useWarmPictures()
  return (
    <>
      <a className="skip" href="#atlas">{c.skip}</a>
      <main><Table /><Atlas /><Stamplx /><EduMate /><BotOrNot /><Lalamove /><Solos /><More /><Where /><Ask /><End /></main>
      <Dock />
    </>
  )
}

export default function App() {
  return <LangProvider prepare={loadZh}><Page /></LangProvider>
}
