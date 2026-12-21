import { useEffect, useRef, useState, type FormEvent } from 'react'
import { entities, facts, refs } from '../data/content'
import { useLang } from '../i18n/lang'
import { AI_ENABLED, answerHits, retrieve, useAtlasAI, type Retrieval } from '../ask/core'
import { useCopy } from './copy'
import { Arrow, EMAIL, Zh } from './bits'

type Shown = { kind: 'ai' | 'instant' | 'none' | 'routed'; text: string; factIds: string[]; note?: string }

/** Public links behind a set of facts. A fact with no published reference names the project it comes from. */
function Sources({ ids, label }: { ids: string[]; label: string }) {
  const { t } = useLang()
  const used = ids.map((id) => facts.find((f) => f.id === id)).filter((f): f is NonNullable<typeof f> => !!f)
  const list = [...new Set(used.flatMap((f) => f.refs))].map((n) => refs.find((r) => r.id === n)).filter((r): r is NonNullable<typeof r> => !!r).slice(0, 4)
  const names = list.length ? [] : [...new Set(used.flatMap((f) => f.entities))].map((e) => entities.find((x) => x.id === e)).filter((e): e is NonNullable<typeof e> => !!e && e.id !== 'alan').slice(0, 3)
  if (!list.length && !names.length) return null
  return (
    <div className="slip__src">
      <span>{label}</span>
      <ul className="links">
        {list.map((r) => <li key={r.id}>{r.url ? <a href={r.url} target="_blank" rel="noreferrer" title={r.title}>{r.publisher}<Arrow /></a> : <span title={r.title}>{r.publisher}</span>}</li>)}
        {names.map((e) => <li key={e.id}><span>{t(e.name)}</span></li>)}
      </ul>
    </div>
  )
}

export function Ask() {
  const a = useCopy().ask
  const card = useCopy().card
  const { lang, t } = useLang()
  const [value, setValue] = useState('')
  const [q, setQ] = useState<string | null>(null)
  const [r, setR] = useState<Retrieval | null>(null)
  const [ring, setRing] = useState(0)
  const ai = useAtlasAI()
  const input = useRef<HTMLInputElement>(null)
  const out = useRef<HTMLDivElement>(null)

  // Cmd/Ctrl+K from anywhere on the page
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return
      e.preventDefault()
      document.querySelector<HTMLDialogElement>('dialog[open]')?.close()
      document.getElementById('ask')?.scrollIntoView({ block: 'center' })
      window.setTimeout(() => input.current?.focus({ preventScroll: true }), 500)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // an answer in the old language goes away with that language
  useEffect(() => { setQ(null); setR(null); setValue(''); ai.reset() }, [lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const ask = (text: string) => {
    const question = text.trim()
    if (!question) { input.current?.focus(); return }
    const res = retrieve(question)
    setValue(question); setQ(question); setR(res); setRing((n) => n + 1)
    if (AI_ENABLED && !res.routed) ai.run(question, lang)
    else ai.reset()
    window.setTimeout(() => out.current?.scrollIntoView({ block: 'nearest' }), 90)
  }
  const submit = (e: FormEvent) => { e.preventDefault(); ask(value) }

  let shown: Shown | null = null
  let loading = false
  if (q && r) {
    const hits = answerHits(r)
    const instant: Shown = r.routed
      ? { kind: 'routed', text: a.routed, factIds: [] }
      : hits.length
        ? { kind: 'instant', text: hits.map((h) => t(h.fact.text)).join(' '), factIds: hits.map((h) => h.fact.id) }
        : { kind: 'none', text: a.none, factIds: [] }
    const s = ai.state
    if (s.status === 'done' && s.q === q) {
      shown = !s.res.abstained
        ? { kind: 'ai', text: s.res.answer, factIds: s.res.factIds }
        : s.res.factIds.includes('f23')
          ? { kind: 'routed', text: a.routed, factIds: [] }
          : instant.kind === 'instant' ? { ...instant, note: a.declined } : { kind: 'none', text: a.none, factIds: [] }
    } else if (s.status === 'error' && s.q === q) {
      shown = instant.kind === 'instant' ? { ...instant, note: s.kind === 'declined' ? a.declined : a.busy } : instant
    } else if (s.status === 'loading' && s.q === q) loading = true
    else shown = instant
  }
  const label = shown?.kind === 'ai' ? a.ai : shown?.kind === 'instant' ? (shown.note ?? a.instant) : null

  return (
    <section id="ask" className="plain ask" aria-labelledby="h-ask">
      <div className="ask__in">
        <header>
          <h2 id="h-ask" tabIndex={-1}><Zh>{a.h}</Zh></h2>
          <p><Zh>{a.p}</Zh></p>
        </header>
        <form onSubmit={submit} role="search">
          <label className="sr" htmlFor="ask-q">{a.field}</label>
          <input id="ask-q" ref={input} type="text" value={value} onChange={(e) => setValue(e.target.value)} placeholder={a.placeholder} maxLength={300} enterKeyHint="send" autoComplete="off" />
          <button type="submit" className="btn btn--ink">{a.go}</button>
          <button type="submit" className="bell" key={ring} data-rung={ring > 0} tabIndex={-1} aria-hidden>
            <img src="v5/bell.webp" alt="" width={560} height={319} loading="lazy" /><img src="v5/bell-down.webp" alt="" width={560} height={319} loading="lazy" />
          </button>
        </form>
        <ul className="ask__chips">
          {a.chips.map((chip) => <li key={chip}><button type="button" aria-pressed={q === chip} onClick={() => ask(chip)}>{chip}</button></li>)}
        </ul>
        <div className="ask__out" ref={out} aria-live="polite" aria-busy={loading}>
          {loading && <div className="slip slip--wait"><p>{a.thinking}</p><i /><i /><i /></div>}
          {shown && (
            <div className="slip" key={`${q}|${shown.kind}`}>
              <p className="slip__q">{q}</p>
              <p className={`slip__a${shown.text.length > 240 ? ' slip__a--long' : ''}`}><Zh>{shown.text}</Zh></p>
              {(shown.kind === 'none' || shown.kind === 'routed') && <p><a className="btn btn--ink" href={`mailto:${EMAIL}`}>{card.email}</a></p>}
              {label && <p className="slip__by">{label}</p>}
              <Sources ids={shown.factIds} label={a.sources} />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
