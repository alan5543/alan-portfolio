import { useEffect } from 'react'
import Lenis from 'lenis'
import { Header } from './components/Header'
import { Toc } from './components/Toc'
import { Lead } from './components/Lead'
import { Article } from './components/Article'
import { PreviewLayer } from './components/PreviewLayer'
import { AskProvider } from './figures/AskAtlas'
import './styles/site.css'

function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(pointer: fine)').matches) return
    const lenis = new Lenis({ lerp: 0.12, anchors: true })
    let raf = 0
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); lenis.destroy() }
  }, [])
}

export default function App() {
  useSmoothScroll()
  return (
    <PreviewLayer>
      <AskProvider>
        <a className="skip" href="#content">Skip to article</a>
        <Header />
        <div className="page">
          <aside className="page__toc"><Toc /></aside>
          <main id="content" className="article">
            <Lead />
            <Article />
          </main>
        </div>
      </AskProvider>
    </PreviewLayer>
  )
}
