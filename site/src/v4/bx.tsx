import { Fragment, useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { useLang, type Lang } from '../i18n/lang'

/**
 * Chinese line breaking with BudouX: phrases are kept whole and lines break only between them
 * (`word-break: keep-all` plus <wbr> at phrase boundaries). The model loads only for Chinese readers.
 */
type P = { parse(s: string): string[] }
const parsers: Partial<Record<Lang, P>> = {}
const listeners = new Set<() => void>()
let version = 0
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }
const snapshot = () => version

function load(lang: Lang) {
  if (lang === 'en' || parsers[lang]) return
  const mod = lang === 'zh-Hant' ? import('./bx/hant') : import('./bx/hans')
  mod.then((m) => { parsers[lang] = m.parser; version++; listeners.forEach((fn) => fn()) })
}

const LATIN_END = /[A-Za-z0-9.+#%)\]]$/
const LATIN_START = /^[A-Za-z0-9(\[]/

/** Returns a function that turns a Chinese string into phrase-wrapped text; English passes through. */
export function useBx(): (text: string) => ReactNode {
  const { lang } = useLang()
  useSyncExternalStore(subscribe, snapshot, snapshot)
  useEffect(() => { load(lang) }, [lang])
  const p = parsers[lang]
  return (text: string) => {
    if (lang === 'en' || !p || !text) return text
    const segs = p.parse(text)
    return (
      <span className="bx">
        {segs.map((seg, i) => {
          // never break inside Latin words or numbers (BudouX may split "LLM" as "LL|M")
          const joinLatin = i > 0 && LATIN_END.test(segs[i - 1]) && LATIN_START.test(seg)
          // a lone character is usually half of a word the model split (智|能|體): keep it with its neighbour
          const joinShort = i > 0 && (segs[i - 1].trim().length === 1 || seg.trim().length === 1) && !/^[，。、；：！？）」』]/.test(seg)
          return <Fragment key={i}>{i > 0 && !joinLatin && !joinShort && <wbr />}{seg}</Fragment>
        })}
      </span>
    )
  }
}
