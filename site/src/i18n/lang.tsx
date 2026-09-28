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

function detect(): Lang {
  try {
    const q = new URLSearchParams(location.search).get('lang')
    if (q === 'en' || q === 'zh-Hant' || q === 'zh-Hans') return q
    const saved = localStorage.getItem('atlas-lang') as Lang | null
    if (saved === 'en' || saved === 'zh-Hant' || saved === 'zh-Hans') return saved
  } catch { /* storage blocked */ }
  const nav = (navigator.languages?.[0] ?? navigator.language ?? 'en').toLowerCase()
  if (nav.startsWith('zh')) return /(tw|hk|mo|hant)/.test(nav) ? 'zh-Hant' : 'zh-Hans'
  return 'en'
}

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (v: L) => string }
const LangCtx = createContext<Ctx>({ lang: 'en', setLang: () => {}, t: (v) => tr(v, 'en') })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detect)
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dataset.lang = lang
    // The Chinese serif headings are ~260 kB of @font-face rules: load them only for Chinese readers.
    if (lang === 'zh-Hant') void import('@fontsource/noto-serif-tc/600.css')
    if (lang === 'zh-Hans') void import('@fontsource/noto-serif-sc/600.css')
  }, [lang])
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

/** Lane emphasis: ?lane=mobile puts the mobile work first; default is AI first. */
export type Lane = 'ai' | 'mobile'
export function useLane(): Lane {
  const [lane] = useState<Lane>(() => {
    try { return new URLSearchParams(location.search).get('lane') === 'mobile' ? 'mobile' : 'ai' } catch { return 'ai' }
  })
  return lane
}
