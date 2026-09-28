/**
 * Ask Atlas retrieval core, shared by the ⌘K palette (AskAtlas) and the hero demo (AskDemo).
 * BM25 over the atomic facts in content.ts. Every fact is indexed in all three languages plus its
 * curated tags and entity names, so an English or a Chinese question reaches the same fact.
 * CJK text is tokenized into character bigrams (unigrams for single-character runs).
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { entities, facts, type Fact } from '../data/content'
import { tr, type L, type Lang } from '../i18n/lang'

const LANGS: Lang[] = ['en', 'zh-Hant', 'zh-Hans']

/* ───────────── Tokenization ───────────── */

const STOP = new Set((
  'a an the is are was were be been being of to in on at for from by with and or but not no do does did doing done has have had ' +
  'what whats which who whom whose when where why how i im me my you your he hes him his she her it its they them their this that ' +
  'these those there here about any anything tell show give can could would should will shall may might much many some more most ' +
  'very really just also so than then as if into over out up down alan yang alans get got strong good great know please like ' +
  'project projects make made background describe summary summarise summarize explain fit open currently now'
).split(' '))

/** CJK filler: question words and particles that carry no retrieval signal. */
const CJK_STOP = new Set((
  '什麼 什么 甚麼 怎麼 怎么 怎樣 怎样 如何 哪些 是否 有沒 有没 沒有 没有 可以 請問 请问 一下 多少 他的 他在 他是 正在 目前 現在 现在 ' +
  '是不 不是 能否 會不 会不 擅長 擅长 能力 厲害 厉害 好嗎 好吗 哪裡 哪里 甚么 的 是 嗎 吗 他 她 在 有 了 呢 麼 么 和 與 与 或 也 都 很 嘛 啊 呀 做 為 为 對 对'
).split(' '))

/** English synonym expansion. Expanded terms count at half weight. */
const SYN: Record<string, string[]> = {
  mobile: ['react native', 'android', 'ios', 'swift', 'kotlin', 'expo'],
  app: ['mobile', 'android', 'ios'],
  ai: ['llm', 'agent', 'memory', 'rag'],
  ml: ['llm', 'fine', 'tuning'],
  contact: ['email', 'phone', 'hire', 'reach'],
  hire: ['contact', 'email'],
  email: ['contact'],
  benchmark: ['eval', 'accuracy'],
  eval: ['benchmark', 'accuracy'],
  result: ['accuracy', 'benchmark'],
  study: ['education', 'degree'],
  studied: ['education', 'degree'],
  education: ['degree', 'school'],
  school: ['education', 'degree'],
  job: ['role', 'current'],
  fast: ['performance', 'latency'],
  speed: ['performance', 'latency'],
  live: ['toronto'],
  based: ['toronto'],
  build: ['lead', 'founder', 'atlas', 'stamplx'],
  building: ['lead', 'founder', 'atlas', 'stamplx'],
  remote: ['relocation', 'location'],
  wfh: ['remote'],
  relocate: ['relocation'],
  visa: ['authorization', 'sponsorship'],
  sponsor: ['sponsorship', 'visa'],
  permit: ['authorization', 'visa'],
  salary: ['compensation'],
  pay: ['compensation', 'salary'],
  rate: ['compensation'],
  available: ['availability', 'start'],
  start: ['availability'],
  senior: ['seniority'],
  year: ['experience', 'since'],
  title: ['role', 'position'],
  position: ['role', 'title'],
  located: ['location', 'based'],
  where: ['location', 'based'],
  city: ['location', 'toronto'],
  country: ['location'],
  rn: ['react native'],
  llms: ['llm'],
  genai: ['llm'],
  production: ['deployed', 'production'],
  prod: ['production', 'deployed'],
  deployed: ['production'],
  seniority: ['senior'],
  level: ['senior', 'seniority'],
  notice: ['availability', 'start'],
  immigration: ['visa', 'authorization'],
  compensation: ['salary'],
}

/**
 * Chinese → English concept bridge (Traditional and Simplified). A matched key counts as a full
 * query term; its English targets count at full weight because they are translations, not guesses.
 */
const ZH_SYN: [string[], string[]][] = [
  [['手機應用開發', '手机应用开发', '移動開發', '移动开发', '行動開發', '行动开发', '流動應用開發', '手機應用', '手机应用', '手機開發', '手机开发', '應用開發', '应用开发', '手機', '手机', '移動', '移动', '行動', '流動', '流动', '應用程式', '应用程序'], ['mobile', 'react native', 'android', 'ios']],
  [['安卓'], ['android']],
  [['為什麼要聘請', '为什么要聘请', '為什麼要請', '为什么要请', '為何聘請', '为何聘请', '聘請他', '聘请他', '請他', '请他', '優勢', '优势', '強項', '强项'], ['why', 'hire', 'strengths']],
  [['最難', '最难', '難題', '难题', '挑戰', '挑战', '困難', '困难'], ['hardest', 'challenge', 'problem']],
  [['最大的影響', '最大的影响', '影響', '影响', '成就', '最自豪', '驕傲', '骄傲'], ['impact', 'achievement', 'proudest']],
  [['工作方式', '怎樣工作', '怎样工作', '工作流程'], ['workflow', 'process']],
  [['蓋印', '盖印', '蓋章', '盖章', '集印', '印花'], ['stamp', 'stamplx']],
  [['外掛', '插件'], ['plugin']],
  [['蘋果', '苹果'], ['ios', 'swift']],
  [['聯絡', '联络', '聯繫', '联系', '聯系', '電郵', '电邮', '郵件', '邮件', '郵箱', '邮箱', '電話', '电话', '招聘', '聘請', '聘请', '僱用', '雇用'], ['contact', 'email', 'phone', 'hire']],
  [['基準測試', '基准测试', '評測結果', '评测结果', '基準', '基准', '評測', '评测', '測評', '测评', '跑分', '評估', '评估'], ['benchmark', 'eval']],
  [['成績', '成绩', '結果', '结果', '準確', '准确', '分數', '分数'], ['accuracy', 'result', 'benchmark']],
  [['遠端', '远端', '遠程', '远程', '遙距', '遥距', '居家', '在家'], ['remote']],
  [['搬遷', '搬迁', '移居', '調動', '调动'], ['relocation', 'relocate']],
  [['職位', '职位', '職稱', '职称', '崗位', '岗位', '角色', '頭銜', '头衔', '職務', '职务'], ['role', 'position', 'title']],
  [['經驗', '经验', '年資', '年资', '幾年', '几年', '多少年', '資歷', '资历', '年經驗', '年经验'], ['experience', 'years']],
  [['簽證', '签证', '工簽', '工签', '工作許可', '工作许可', '擔保', '担保', '身份'], ['visa', 'authorization', 'sponsorship']],
  [['薪水', '薪酬', '薪資', '薪资', '工資', '工资', '待遇', '年薪', '月薪', '人工', '報酬', '报酬'], ['salary', 'compensation']],
  [['入職', '入职', '到職', '到职', '上班', '開始工作', '开始工作', '何時', '何时'], ['availability', 'start']],
  [['打造', '構建', '构建', '建造', '開發', '开发', '產品', '产品', '在做'], ['build', 'lead', 'founder', 'atlas', 'stamplx']],
  [['住在', '位於', '位于', '所在', '哪個城市', '哪个城市', '多倫多', '多伦多'], ['location', 'based', 'toronto']],
  [['學歷', '学历', '教育', '學位', '学位', '大學', '大学', '畢業', '毕业', '碩士', '硕士'], ['education', 'degree', 'school']],
  [['安全', '權限', '权限', '洩漏', '泄漏', '泄露'], ['security', 'acl', 'permission']],
  [['記憶', '记忆'], ['memory']],
  [['開源', '开源'], ['open source', 'github']],
  [['星標', '星标', '星數', '星数', '關注', '关注'], ['stars']],
  [['新聞', '新闻', '報道', '报道', '媒體', '媒体'], ['press', 'news']],
  [['研究', '論文', '论文'], ['research']],
  [['創辦', '创办', '創業', '创业', '創始人', '创始人', '創辦人', '联合创始人'], ['founder', 'startup']],
  [['動畫', '动画', '手勢', '手势', '性能', '效能', '延遲', '延迟', '流暢', '流畅'], ['performance', 'animation', 'gesture', 'latency']],
  [['測試', '测试'], ['testing']],
  [['架構', '架构', '原理', '運作', '运作'], ['architecture', 'how']],
  [['工作', '任職', '任职', '公司'], ['job', 'role', 'work']],
  [['在哪裡', '在哪里', '在哪兒', '在哪儿', '哪個國家', '哪个国家', '所在地', '所在城市', '地點', '地点', '位置', '居住'], ['location', 'based', 'toronto']],
  [['資深', '资深', '高級', '高级', '級別', '级别', '職級', '职级', '年資深淺'], ['senior', 'seniority']],
  [['工程師', '工程师', '開發者', '开发者', '開發人員', '开发人员'], ['engineer']],
  [['生產環境', '生产环境', '生產', '生产', '上線', '上线', '部署', '落地', '實際應用', '实际应用'], ['production', 'deployed']],
  [['大模型', '大語言模型', '大语言模型', '語言模型', '语言模型'], ['llm']],
  [['通知期', '離職通知', '离职通知', '預告期', '预告期', '到崗', '到岗', '入職時間', '入职时间'], ['notice', 'availability', 'start']],
]

/** CJK keys too broad to decide coverage on their own. */
const SOFT = new Set(['工作', '任職', '任职', '公司', '工程師', '工程师', '開發者', '开发者', '開發人員', '开发人员', 'engineer'])
/** Qualifiers: "experience"/"years" narrow a more specific topic ("React Native experience") rather than name one. */
const QUAL = new Set(['experience', 'year', '經驗', '经验', '年資', '年资', '幾年', '几年', '多少年', '年經驗', '年经验'])

const CJK = /[㐀-鿿豈-﫿]/
const isCjk = (s: string) => CJK.test(s)

function stem(w: string) {
  if (isCjk(w)) return w
  if (w === 'based') return w
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) w = w.slice(0, -1)
  // stemming-lite: located / location → locat, deployed → deploy, production → product
  if (w.length > 6 && w.endsWith('ion')) return w.slice(0, -3)
  if (w.length > 5 && w.endsWith('ed') && !w.endsWith('eed')) return w.slice(0, -2)
  return w
}

/** Split into latin words and CJK runs. */
function pieces(s: string): { latin: string[]; cjk: string[] } {
  const latin: string[] = []
  const cjk: string[] = []
  s.toLowerCase().replace(/[’']/g, '').replace(/[㐀-鿿豈-﫿]+|[a-z0-9]+/g, (m) => {
    ;(isCjk(m) ? cjk : latin).push(m)
    return m
  })
  return { latin, cjk }
}

function bigrams(run: string): string[] {
  const chars = [...run]
  if (chars.length === 1) return chars
  const out: string[] = []
  for (let i = 0; i < chars.length - 1; i++) out.push(chars[i] + chars[i + 1])
  return out
}

/** Index-side tokens: stemmed latin words + CJK bigrams. */
function tok(s: string): string[] {
  const { latin, cjk } = pieces(s)
  return [...latin.map(stem), ...cjk.flatMap(bigrams)]
}

/* ───────────── Index ───────────── */

type Doc = { fact: Fact; tf: Map<string, number>; len: number }
const variants = (v: L) => [...new Set(LANGS.map((l) => tr(v, l)))]

const DOCS: Doc[] = facts.map((f) => {
  const names = f.entities.flatMap((id) => { const e = entities.find((x) => x.id === id); return e ? variants(e.name) : [] }).join(' ')
  const text = variants(f.text).join(' ')
  // Tags and entity names are the curated signal, so they count twice.
  const tags = f.tags.join(' ')
  const toks = [...tok(text), ...tok(tags), ...tok(tags), ...tok(names), ...tok(names)]
  const tf = new Map<string, number>()
  toks.forEach((t) => tf.set(t, (tf.get(t) ?? 0) + 1))
  return { fact: f, tf, len: toks.length }
})
export const N = DOCS.length
const AVGDL = DOCS.reduce((s, d) => s + d.len, 0) / N
const DF = new Map<string, number>()
DOCS.forEach((d) => d.tf.forEach((_, t) => DF.set(t, (DF.get(t) ?? 0) + 1)))
const idf = (t: string) => { const n = DF.get(t) ?? 0; return Math.log(1 + (N - n + 0.5) / (n + 0.5)) }

export const THRESHOLD = 0.4
/** Scores are floored for display so a shown score never rounds up past the threshold. */
export const fmt = (c: number) => (Math.floor(c * 100) / 100).toFixed(2)

/** The fact that routes questions Atlas must not answer (visa, salary, availability) to Alan. */
export const ROUTE_FACT = 'f23'

export type Hit = { fact: Fact; conf: number; score: number }
export type Retrieval = {
  /** query terms as the visitor typed them (latin words, CJK keys/bigrams) */
  terms: string[]
  /** synonym expansions actually added */
  expanded: string[]
  /** terms the corpus has never seen, directly or through a synonym */
  missing: string[]
  hits: Hit[]
  ms: number
  abstain: boolean
  /** the top hit is the "ask Alan directly" route: an honest non-answer with a source for why */
  routed: boolean
}

export function retrieve(q: string): Retrieval {
  const t0 = performance.now()
  const { latin, cjk } = pieces(q)
  const rawLatin = [...new Set(latin.filter((w) => w.length > 1 && !STOP.has(w)))]

  // term -> weight and the query unit it came from (for coverage)
  const terms = new Map<string, { w: number; from: Set<string> }>()
  const set = (t: string, w: number, from: string) => {
    const p = terms.get(t)
    if (!p) terms.set(t, { w, from: new Set([from]) })
    else { p.w = Math.max(p.w, w); p.from.add(from) }
  }
  const units: string[] = [] // query units that count toward coverage
  const shown: string[] = []
  const expanded: string[] = []

  rawLatin.forEach((w) => { const s = stem(w); units.push(s); shown.push(w); set(s, 1, s) })
  rawLatin.forEach((w) => (SYN[w] ?? SYN[stem(w)] ?? []).forEach((s) => {
    let added = false
    tok(s).forEach((st) => { if (!terms.has(st)) added = true; set(st, 0.5, stem(w)) })
    if (added) expanded.push(s)
  }))

  // CJK: consume synonym keys (longest first), then bigram the rest.
  const cjkUnknown: string[] = []
  cjk.forEach((run) => {
    let rest = run
    const keys = ZH_SYN.flatMap(([ks, en]) => ks.map((k) => [k, en] as const)).sort((a, b) => b[0].length - a[0].length)
    keys.forEach(([k, en]) => {
      if (!rest.includes(k)) return
      rest = rest.split(k).join(' ')
      units.push(k); shown.push(k)
      set(k, 1, k)
      bigrams(k).forEach((b) => set(b, 1, k))
      en.forEach((s) => tok(s).forEach((st) => set(st, 1, k)))
      expanded.push(...en.filter((s) => !expanded.includes(s)))
    })
    rest.split(' ').filter(Boolean).forEach((seg) => {
      if (CJK_STOP.has(seg)) return
      bigrams(seg).forEach((b) => {
        if (CJK_STOP.has(b) || [...b].every((c) => CJK_STOP.has(c))) return
        if (DF.has(b)) { if (!terms.has(b)) { units.push(b); shown.push(b); set(b, 1, b) } }
        else cjkUnknown.push(b)
      })
    })
  })

  const definitional = /^\s*what(s| is| are)\b/i.test(q.replace(/[’']/g, '')) || /是(甚麼|什麼|什么|啥)/.test(q)
  const k1 = 1.2, b = 0.75
  // Broad keys ("work") only count toward coverage when nothing more specific was asked.
  const specific = units.filter((u) => !SOFT.has(u) && !QUAL.has(u))
  const qual = units.filter((u) => QUAL.has(u))
  const base = [...new Set(specific.length ? specific : qual.length ? qual : units)]
  const hits = DOCS.map((d) => {
    let score = 0
    const covered = new Set<string>()
    terms.forEach(({ w, from }, t) => {
      const f = d.tf.get(t)
      if (!f) return
      score += w * idf(t) * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.len / AVGDL))
      from.forEach((u) => covered.add(u))
    })
    // Confidence: saturating BM25, scaled by how much of the question the fact covers.
    const coverage = base.length ? base.filter((u) => covered.has(u)).length / base.length : 0
    const boost = definitional && d.fact.tags.some((t) => t === 'how' || t === 'architecture') ? 1.15 : 1
    const conf = Math.min(1, (1 - Math.exp(-score / 2.2)) * coverage * coverage * boost)
    return { fact: d.fact, conf, score }
  }).filter((h) => h.score > 0).sort((a, b) => b.conf - a.conf || b.score - a.score)
    .filter((h, i) => i === 0 || h.conf >= 0.02).slice(0, 4)

  const abstain = !hits.length || hits[0].conf < THRESHOLD
  const missingLatin = rawLatin.filter((w) => ![...terms].some(([t, v]) => v.from.has(stem(w)) && DF.has(t)))
  // Unknown CJK bigrams only explain an abstention; they don't dilute a question that did match.
  const missing = [...missingLatin, ...(hits.length ? [] : [...new Set(cjkUnknown)].slice(0, 3))]
  const routed = !abstain && hits[0].fact.id === ROUTE_FACT
  return { terms: shown.length ? shown : rawLatin, expanded, missing, hits, ms: performance.now() - t0, abstain, routed }
}

/** Hits that compose the answer: the top fact, plus a runner-up that is nearly as strong. */
export function answerHits(r: Retrieval): Hit[] {
  if (r.abstain || r.routed) return r.abstain ? [] : [r.hits[0]]
  const top = r.hits[0]
  return r.hits.filter((h, i) => i === 0 || (i === 1 && h.fact.id !== ROUTE_FACT && h.conf >= Math.max(THRESHOLD, top.conf * 0.8)))
}

/** Where a fact lives in the article. */
export function anchorOf(f: Fact): { id: string; name: L } | null {
  const ents = f.entities.map((id) => entities.find((e) => e.id === id)).filter((e): e is NonNullable<typeof e> => !!e)
  const e = ents.find((x) => x.anchor && x.anchor !== 'top' && !x.missing)
  return e ? { id: e.anchor!, name: e.name } : null
}

/** Bring an article anchor into view and flash it. */
export function goToAnchor(id: string, reduce: boolean) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: id.startsWith('ref-') ? 'center' : 'start' })
  try { history.replaceState(null, '', `${location.search}#${id}`) } catch { /* sandboxed */ }
  el.classList.remove('ask-flash')
  void el.offsetWidth
  el.classList.add('ask-flash')
  window.setTimeout(() => el.classList.remove('ask-flash'), 2200)
  const h = (el.matches('h1,h2,h3') ? el : el.querySelector('h2, h3, h1')) as HTMLElement | null
  window.setTimeout(() => (h ?? el).focus?.({ preventScroll: true }), 60)
}

/** Split text into small groups for a blur-in compose: 3 words in latin text, 5 characters in CJK. */
export function wordGroups(text: string): string[] {
  if (isCjk(text)) {
    const out: string[] = []
    const chars = [...text]
    for (let i = 0; i < chars.length; i += 5) out.push(chars.slice(i, i + 5).join(''))
    return out
  }
  const w = text.split(' ')
  const groups: string[] = []
  for (let i = 0; i < w.length; i += 3) groups.push(w.slice(i, i + 3).join(' ') + (i + 3 < w.length ? ' ' : ''))
  return groups
}

/* ───────────── "Show retrieval details" preference (hero + palette) ───────────── */

const DETAILS_KEY = 'atlas-ask-details'
const DETAILS_EVT = 'atlas:ask-details'

/** Whether the engineer view (fact ids, scores, query tokens, BM25) is on. Off by default, remembered. */
export function useRetrievalDetails(): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(() => {
    try { return localStorage.getItem(DETAILS_KEY) === '1' } catch { return false }
  })
  useEffect(() => {
    const f = (e: Event) => setOn(!!(e as CustomEvent<boolean>).detail)
    window.addEventListener(DETAILS_EVT, f)
    return () => window.removeEventListener(DETAILS_EVT, f)
  }, [])
  const set = useCallback((v: boolean) => {
    try { localStorage.setItem(DETAILS_KEY, v ? '1' : '0') } catch { /* storage blocked */ }
    window.dispatchEvent(new CustomEvent(DETAILS_EVT, { detail: v }))
  }, [])
  return [on, set]
}

/* ───────────── Cross-component event (brief v3): 'atlas:retrieve' ───────────── */

export type RetrieveDetail = {
  query: string
  factIds: string[]
  entityIds: string[]
  scores: number[]
  abstained: boolean
  source: 'demo' | 'palette'
  /** extra, optional: which engine produced the ids. Listeners may ignore it. */
  mode?: 'retrieval' | 'ai'
}

/** Tell the star map (and anyone else) what Ask Atlas just retrieved or cited. */
export function dispatchRetrieve(query: string, factIds: string[], scores: number[], abstained: boolean, source: RetrieveDetail['source'], mode: RetrieveDetail['mode'] = 'retrieval') {
  const entityIds = [...new Set(factIds.flatMap((id) => facts.find((f) => f.id === id)?.entities ?? []))]
  const detail: RetrieveDetail = { query, factIds, entityIds, scores, abstained, source, mode }
  window.dispatchEvent(new CustomEvent<RetrieveDetail>('atlas:retrieve', { detail }))
}

export const dispatchRetrieval = (query: string, r: Retrieval, source: RetrieveDetail['source']) =>
  dispatchRetrieve(query, r.hits.map((h) => h.fact.id), r.hits.map((h) => h.conf), r.abstain, source)

/* ───────────── AI answers (Cloudflare Workers AI, see /worker) ───────────── */

/** Base URL of the Ask Atlas Worker. Unset → the AI option is hidden and everything works as before. */
export const ATLAS_API: string = ((import.meta.env.VITE_ATLAS_API_URL as string | undefined) ?? '').trim().replace(/\/+$/, '')
export const AI_ENABLED = ATLAS_API.length > 0
const AI_TIMEOUT = 15000

export type AiAnswer = { answer: string; factIds: string[]; abstained: boolean }
export type AiState =
  | { status: 'idle' }
  | { status: 'loading'; q: string }
  | { status: 'done'; q: string; res: AiAnswer }
  | { status: 'error'; q: string; kind: 'rate' | 'timeout' | 'error' | 'declined' }

const aiCache = new Map<string, AiAnswer>()

/** Ask the Worker. Resolves with a validated answer, or rejects with 'rate' | 'timeout' | 'error'. */
export async function askAI(question: string, lang: Lang, signal?: AbortSignal): Promise<AiAnswer> {
  const q = question.trim().slice(0, 300)
  const key = `${lang}\u0000${q.toLowerCase()}`
  const hit = aiCache.get(key)
  if (hit) return hit
  const ctl = new AbortController()
  let timedOut = false
  const tm = window.setTimeout(() => { timedOut = true; ctl.abort() }, AI_TIMEOUT)
  const onAbort = () => ctl.abort()
  signal?.addEventListener('abort', onAbort)
  try {
    const res = await fetch(`${ATLAS_API}/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q, lang }),
      signal: ctl.signal,
    })
    if (res.status === 429) throw 'rate'
    if (res.status === 504) throw 'timeout'
    if (!res.ok) throw 'error'
    const body = (await res.json()) as Partial<AiAnswer>
    // Trust but verify: keep only ids this page knows, and treat an uncited claim as an abstention.
    const ids = Array.isArray(body.factIds) ? body.factIds.filter((id): id is string => typeof id === 'string' && facts.some((f) => f.id === id)) : []
    if (typeof body.answer !== 'string' || !body.answer.trim()) throw 'error'
    const out: AiAnswer = { answer: body.answer.trim(), factIds: ids, abstained: body.abstained === true || ids.length === 0 }
    aiCache.set(key, out)
    return out
  } catch (e) {
    if (e === 'rate' || e === 'timeout' || e === 'error') throw e
    if (timedOut) throw 'timeout'
    if (signal?.aborted) throw 'aborted'
    throw 'error'
  } finally {
    window.clearTimeout(tm)
    signal?.removeEventListener('abort', onAbort)
  }
}

/**
 * One in-flight AI answer at a time. `run` cancels the previous request; `reset` returns to idle.
 * Every answer is also broadcast as an 'atlas:retrieve' event with the fact ids it cited.
 */
export function useAtlasAI(source: RetrieveDetail['source']) {
  const [state, setState] = useState<AiState>({ status: 'idle' })
  const ctl = useRef<AbortController | null>(null)
  const reset = useCallback(() => { ctl.current?.abort(); ctl.current = null; setState({ status: 'idle' }) }, [])
  const run = useCallback((q: string, lang: Lang) => {
    ctl.current?.abort()
    const c = new AbortController()
    ctl.current = c
    setState({ status: 'loading', q })
    askAI(q, lang, c.signal).then((res) => {
      if (c.signal.aborted) return
      // The model declined but it was not a routed question (visa, salary…): the instant retrieval
      // answer is still grounded, so show that rather than a blank refusal.
      if (res.abstained && !res.factIds.includes('f23')) { setState({ status: 'error', q, kind: 'declined' }); return }
      setState({ status: 'done', q, res })
      dispatchRetrieve(q, res.factIds, res.factIds.map(() => 1), res.abstained, source, 'ai')
    }, (kind) => {
      if (c.signal.aborted || kind === 'aborted') return
      setState({ status: 'error', q, kind: kind === 'rate' || kind === 'timeout' ? kind : 'error' })
    })
  }, [source])
  useEffect(() => () => ctl.current?.abort(), [])
  return { state, run, reset }
}

/** The article refs behind a set of cited facts, in first-cited order; facts with no ref are reported separately. */
export function refsForFacts(ids: string[]): { refs: number[]; uncited: string[] } {
  const out: number[] = []
  const uncited: string[] = []
  ids.forEach((id) => {
    const f = facts.find((x) => x.id === id)
    if (!f) return
    if (!f.refs.length) uncited.push(id)
    f.refs.forEach((n) => { if (!out.includes(n)) out.push(n) })
  })
  return { refs: out, uncited }
}
