import { useEffect } from 'react'
import Lenis from 'lenis'
import { LangProvider } from './i18n/lang'
import { useC } from './v4/copy'
import { Nav } from './v4/Nav'
import { Intro } from './v4/Intro'
import { Work } from './v4/Work'
import { Experience } from './v4/Experience'
import { Ask } from './v4/Ask'
import { Contact } from './v4/Contact'
import { MobileTabs } from './v4/MobileTabs'
import './v4/v4.css'

function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    // anchor jumps honour each target's CSS scroll-margin, so they land on the heading
    const lenis = new Lenis({ lerp: 0.12, anchors: true })
    let raf = 0
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    // a case study is open: the page behind it must not scroll
    const stop = () => lenis.stop()
    const start = () => lenis.start()
    window.addEventListener('v4:lock', stop)
    window.addEventListener('v4:unlock', start)
    return () => {
      cancelAnimationFrame(raf); lenis.destroy()
      window.removeEventListener('v4:lock', stop); window.removeEventListener('v4:unlock', start)
    }
  }, [])
}

/** Safety net: if anything scrolls the page sideways (e.g. focusing an element near the edge), snap back. */
function useNoSideScroll() {
  useEffect(() => {
    const fix = () => { if (window.scrollX !== 0) window.scrollTo(0, window.scrollY) }
    window.addEventListener('scroll', fix, { passive: true })
    window.addEventListener('resize', fix)
    return () => { window.removeEventListener('scroll', fix); window.removeEventListener('resize', fix) }
  }, [])
}

function Shell() {
  useNoSideScroll()
  const c = useC()
  useEffect(() => { document.title = c.meta.title }, [c])
  return (
    <>
      <a className="skip" href="#works">{c.nav.skip}</a>
      <Nav />
      <main id="content" className="page">
        <Intro />
        <Work />
        <Experience />
        <Ask />
        <Contact />
      </main>
      <MobileTabs />
      <footer className="foot">
        <p>© 2026 Alan Yang · {c.footer}</p>
      </footer>
    </>
  )
}

export default function App() {
  useSmoothScroll()
  return (
    <LangProvider>
      <Shell />
    </LangProvider>
  )
}
