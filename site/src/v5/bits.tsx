import { Fragment, useEffect, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { contact } from '../data/content'
import { useLang, type Lang } from '../i18n/lang'
import { useCopy, type Link, type ProjectId } from './copy'

/** Ink colour of every stamp, used on the card and wherever a project needs its own colour on white. */
export const INK: Record<ProjectId | 'hello' | 'coffee', string> = {
  hello: '#d92f23', atlas: '#0c5763', stamplx: '#146234', edumate: '#e0401f', botornot: '#1b55e2', lalamove: '#cf4d06', solos: '#23262d', coffee: '#7d421d',
}

/** A rubber-stamp impression: the artwork is an alpha mask, the ink is a CSS colour. */
export function Ink({ id, className = '' }: { id: ProjectId | 'hello' | 'coffee'; className?: string }) {
  // set here and not through a CSS variable: a url() in a variable would be looked up next to the stylesheet
  const src = `url(v5/stamps/${id}.webp)`
  return <span aria-hidden className={`ink ${className}`} style={{ '--ink-c': INK[id], WebkitMaskImage: src, maskImage: src } as CSSProperties} />
}

export const EMAIL = contact.email
export const RESUME_AI = contact.resumeAI
export const RESUME_SW = contact.resumeSoftware

type Splitter = { parse: (s: string) => string[] }
const splitters: Partial<Record<Lang, Splitter>> = {}
const LOAD = { 'zh-Hant': () => import('./zh/hant'), 'zh-Hans': () => import('./zh/hans') }
const waiting = new Set<() => void>()
/** Fetches the word splitter of one kind of Chinese. Until it is here, lines break the way the browser breaks them. */
export async function loadZh(lang: Lang) {
  if (lang === 'en' || splitters[lang]) return
  // the Chinese display font can start now too; nothing waits for it
  void document.fonts?.load(`20px 'Alan Hei ${lang === 'zh-Hant' ? 'HK' : 'SC'}'`, '我').catch(() => undefined)
  splitters[lang] = (await LOAD[lang]()).parser
  waiting.forEach((f) => f())
}
const onSplitter = (f: () => void) => { waiting.add(f); return () => { waiting.delete(f) } }

/** Names the word splitter does not know; they must not break across two lines. */
const WHOLE = ['蒙特利尔', '滿地可', '多倫多', '多伦多', '麥基爾', '麦吉尔', '瀏覽器', '浏览器', '程式碼']

/** Chinese text breaks between words, not inside them. */
export function Zh({ children }: { children: string }) {
  const { lang } = useLang()
  const splitter = useSyncExternalStore(onSplitter, () => splitters[lang], () => undefined)
  useEffect(() => { void loadZh(lang).catch(() => undefined) }, [lang])
  if (!splitter) return <>{children}</>
  // the parser may cut inside a number or a Latin word: glue those back together
  const words = splitter.parse(children).reduce<string[]>((out, w) => {
    const last = out[out.length - 1]
    if (last && /[\w.,→~–-]$/.test(last) && /^[\w.,%→–-]/.test(w)) out[out.length - 1] = last + w
    else out.push(w)
    return out
  }, [])
  const inside = new Set<number>()
  for (const name of WHOLE) for (let at = children.indexOf(name); at >= 0; at = children.indexOf(name, at + 1)) for (let k = 1; k < name.length; k++) inside.add(at + k)
  const start = (i: number) => words.slice(0, i).join('').length
  return <span className="zh">{words.map((w, i) => <Fragment key={i}>{i > 0 && !inside.has(start(i)) && <wbr />}{w}</Fragment>)}</span>
}

/** Hyphenated words (Co-founder) stay on one line. */
export const keep = (s: string) => s.split(/(\S*[A-Za-z]-[A-Za-z]\S*)/).map((w, i) => (i % 2 ? <span key={i} className="nb">{w}</span> : w))

export function Arrow() {
  return <svg className="arrow" viewBox="0 0 12 12" aria-hidden><path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>
}

export function Links({ items, children }: { items: Link[]; children?: ReactNode }) {
  const c = useCopy()
  if (!items.length && !children) return null
  return (
    <ul className="links">
      {items.map((l) => (
        <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer">{l.label}<Arrow /><span className="sr">, {c.newTab}</span></a></li>
      ))}
      {children}
    </ul>
  )
}

export function Facts({ items }: { items: { n: string; t: string }[] }) {
  return <dl className="facts">{items.map((f) => <div key={f.t}><dt>{f.n}</dt><dd><Zh>{f.t}</Zh></dd></div>)}</dl>
}
