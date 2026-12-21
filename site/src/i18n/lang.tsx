import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Lang = 'en' | 'zh-Hant' | 'zh-Hans'
export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'zh-Hant', label: '繁體中文', short: '繁' },
  { id: 'zh-Hans', label: '简体中文', short: '简' },
]

/** A localizable string. Plain strings are language-neutral (names, numbers, URLs). */
export type L = string | ({ en: string } & Partial<Record<Exclude<Lang, 'en'>, string>>)

export function tr(v: L, lang: Lang): string {
  if (typeof v === 'string') return v
  return v[lang] ?? v.en
}

/** The language to show, settled by the small script in index.html before the first paint. */
function wanted(): Lang {
  const l = typeof document === 'undefined' ? 'en' : document.documentElement.dataset.lang
  return LANGS.some((x) => x.id === l) ? (l as Lang) : 'en'
}
/** The built page arrives with English in it (see vite.config.ts). */
const arrived = () => (typeof document === 'undefined' ? null : document.querySelector('#root[data-en]'))

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (v: L) => string }
const LangCtx = createContext<Ctx>({ lang: 'en', setLang: () => {}, t: (v) => tr(v, 'en') })

/**
 * A built page is picked up in English and changed to the wanted language in place, so the table and the card are
 * on screen from the start and only the words wait (index.css hides them). `prepare` fetches what a language needs.
 */
export function LangProvider({ children, prepare }: { children: ReactNode; prepare: (l: Lang) => Promise<void> }) {
  const [lang, setLangState] = useState<Lang>(() => (arrived() ? 'en' : wanted()))
  const [settled, setSettled] = useState(() => !arrived() || wanted() === 'en')
  useEffect(() => {
    if (settled) return
    let on = true
    const go = () => { if (on) { setLangState(wanted()); setSettled(true) } }
    const t = window.setTimeout(go, 1500)
    void prepare(wanted()).catch(() => undefined).then(go)
    return () => { on = false; window.clearTimeout(t) }
  }, [settled, prepare])
  useEffect(() => {
    if (!settled) return
    document.documentElement.lang = lang
    document.documentElement.dataset.lang = lang
    arrived()?.removeAttribute('data-en')
  }, [lang, settled])
  const value = useMemo<Ctx>(() => ({
    lang,
    setLang: (l) => {
      setLangState(l)
      try {
        localStorage.setItem('atlas-lang', l)
        const u = new URL(location.href)
        if (l === 'en') u.searchParams.delete('lang'); else u.searchParams.set('lang', l)
        history.replaceState(null, '', u)
      } catch { /* sandboxed */ }
    },
    t: (v) => tr(v, lang),
  }), [lang])
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}

export const useLang = () => useContext(LangCtx)
