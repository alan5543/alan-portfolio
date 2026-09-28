import { lazy, Suspense } from 'react'
import { ResumeMenu } from '../components/ResumeMenu'
import { IconArrow } from '../components/icons'
import { useBx } from './bx'
import { useC } from './copy'

/** The memory star map: decorative WebGL sky, loaded after first paint. */
const StarMap = lazy(() => import('../figures/StarMap'))

/**
 * First viewport: who Alan is, in one read. Name, role, one sentence, two actions.
 * The right half is open sky for the star map (`.hero__demo` is the anchor StarMap measures).
 */
export function Intro() {
  const c = useC()
  const bx = useBx()
  return (
    <section id="top" className="hero intro" aria-labelledby="h-name">
      <div className="hero__grid intro__grid">
        <div className="hero__text intro__text">
          <img className="intro__photo" src="img/alan-240.webp" srcSet="img/alan-240.webp 240w, img/alan.webp 720w" sizes="88px" width={88} height={101} alt="Alan Yang" fetchPriority="high" />
          <h1 id="h-name" className="page-title intro__name">Alan Yang</h1>
          <p className="intro__role">{c.hero.role}</p>
          <p className="intro__tagline">{bx(c.hero.tagline)}</p>
          <div className="intro__cta">
            <a className="btn btn--primary" href="#contact">{c.hero.contact} <IconArrow width={16} height={16} /></a>
            <ResumeMenu variant="btn" />
          </div>
          <ul className="intro__meta">
            <li><span className="intro__live" aria-hidden /><span>{bx(c.hero.now)}</span></li>
            <li>{c.hero.place}</li>
          </ul>
        </div>
        <div className="hero__demo intro__sky" aria-hidden />
      </div>
      <Suspense fallback={null}><StarMap /></Suspense>
    </section>
  )
}
