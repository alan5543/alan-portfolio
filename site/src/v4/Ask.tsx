import { useEffect, useRef, useState, type FormEvent } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { entities, facts, refs } from '../data/content'
import { useLang } from '../i18n/lang'
import { IconArrow, IconExternal } from '../components/icons'
import { AI_ENABLED, answerHits, dispatchRetrieval, retrieve, useAtlasAI, type Retrieval } from '../figures/askCore'
import { useBx } from './bx'
import { useC } from './copy'

type Shown = { kind: 'ai' | 'instant' | 'none' | 'routed'; text: string; factIds: string[]; note?: string }

/** The sources behind a set of facts, as links where a public URL exists. */
function Sources({ ids, label }: { ids: string[]; label: string }) {
  const { t } = useLang()
  const seen = new Set<number>()
  const list = ids.flatMap((id) => facts.find((f) => f.id === id)?.refs ?? []).filter((n) => !seen.has(n) && seen.add(n))
  const items = list.map((n) => refs.find((r) => r.id === n)).filter((r): r is NonNullable<typeof r> => !!r).slice(0, 4)
  if (!items.length) {
    // facts without a published reference still show where on the site they come from
    const names = [...new Set(ids.flatMap((id) => facts.find((f) => f.id === id)?.entities ?? []))]
      .map((e) => entities.find((x) => x.id === e)).filter((e): e is NonNullable<typeof e> => !!e && e.id !== 'alan').slice(0, 3)
    if (!names.length) return null
    return (
      <div className="ask__sources">
        <span>{label}</span>
        <ul>{names.map((e) => <li key={e.id}><span>{t(e.name)}</span></li>)}</ul>
      </div>
    )
  }
  return (
    <div className="ask__sources">
      <span>{label}</span>
      <ul>
        {items.map((r) => (
          <li key={r.id}>
            {r.url
              ? <a href={r.url} target="_blank" rel="noreferrer" title={r.title}>{r.publisher} <IconExternal width={12} height={12} /></a>
              : <span title={r.title}>{r.publisher}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Ask() {
  const c = useC()
  const { lang, t } = useLang()
  const reduce = useReducedMotion()
  const bx = useBx()
  const [value, setValue] = useState('')
  const [q, setQ] = useState<string | null>(null)
  const [r, setR] = useState<Retrieval | null>(null)
  const ai = useAtlasAI('palette')
  const input = useRef<HTMLInputElement>(null)
  const out = useRef<HTMLDivElement>(null)

  // ⌘K / Ctrl+K anywhere: jump here and focus the question field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        document.getElementById('ask')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
        window.setTimeout(() => input.current?.focus({ preventScroll: true }), reduce ? 0 : 450)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [reduce])

  // A new language invalidates the shown answer.
  useEffect(() => { setQ(null); setR(null); ai.reset() }, [lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const ask = (text: string) => {
    const question = text.trim()
    if (!question) return
    setValue(question)
    const res = retrieve(question)
    setQ(question)
    setR(res)
    dispatchRetrieval(question, res, 'palette')
    if (AI_ENABLED && !res.routed) ai.run(question, lang)
    else ai.reset()
    // bring the answer into view on short screens
    window.setTimeout(() => out.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }), 80)
  }
  const submit = (e: FormEvent) => { e.preventDefault(); ask(value) }

  let shown: Shown | null = null
  let loading = false
  if (q && r) {
    const hits = answerHits(r)
    const instant: Shown = r.routed
      ? { kind: 'routed', text: c.ask.routed, factIds: [] }
      : hits.length
        ? { kind: 'instant', text: hits.map((h) => t(h.fact.text)).join(' '), factIds: hits.map((h) => h.fact.id) }
        : { kind: 'none', text: c.ask.none, factIds: [] }
    const s = ai.state
    if (s.status === 'done' && s.q === q) {
      shown = s.res.abstained
        ? (s.res.factIds.includes('f23')
          ? { kind: 'routed', text: c.ask.routed, factIds: [] }
          : instant.kind === 'instant' ? { ...instant, note: c.ask.declined } : { kind: 'none', text: c.ask.none, factIds: [] })
        : { kind: 'ai', text: s.res.answer, factIds: s.res.factIds }
    } else if (s.status === 'error' && s.q === q) {
      shown = instant.kind === 'instant' ? { ...instant, note: s.kind === 'declined' ? c.ask.declined : c.ask.busy } : instant
    } else if (s.status === 'loading' && s.q === q) {
      // wait for the grounded AI answer instead of flashing the keyword match first
      shown = { kind: 'ai', text: '', factIds: [] }
      loading = true
    } else {
      shown = instant
    }
  }

  const label = shown?.kind === 'ai' ? c.ask.ai : shown?.kind === 'instant' ? c.ask.instant : null

  return (
    <section id="ask" className="section ask" aria-labelledby="h-ask">
      <header className="section__head">
        <h2 id="h-ask" tabIndex={-1}>{bx(c.ask.h)}</h2>
        <p>{bx(c.ask.sub)}</p>
      </header>

      <div className="ask__panel">
        <form className="ask__form" onSubmit={submit} role="search">
          <input
            ref={input}
            className="ask__input"
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={c.ask.placeholder}
            aria-label={c.ask.placeholder}
            maxLength={300}
            enterKeyHint="send"
          />
          <button className="btn btn--primary ask__go" type="submit">{c.ask.button} <IconArrow width={16} height={16} /></button>
        </form>

        <ul className="ask__chips">
          {c.ask.chips.map((chip) => (
            <li key={chip}><button type="button" className={q === chip ? 'is-on' : ''} onClick={() => ask(chip)}>{chip}</button></li>
          ))}
        </ul>

        <div className="ask__out" ref={out} aria-live="polite" aria-busy={loading}>
          {shown && (
              <motion.div
                key={`${q}|${shown.kind}|${loading ? 'wait' : 'done'}`}
                className={`ask__answer ask__answer--${shown.kind}`}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="ask__q">{q}</p>
                {label && <p className="ask__label"><span className={`ask__dot${loading ? ' is-busy' : ''}`} aria-hidden />{loading ? c.ask.thinking : label}</p>}
                {loading
                  ? <div className="ask__skeleton" aria-hidden><i /><i /><i /></div>
                  : <p className="ask__text">{bx(shown.text)}</p>}
                {shown.note && <p className="ask__note">{shown.note}</p>}
                <Sources ids={shown.factIds} label={c.ask.sources} />
              </motion.div>
          )}
        </div>
      </div>
    </section>
  )
}
