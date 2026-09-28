import { type MutableRefObject, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useReducedMotion } from 'motion/react'
import { useLang, type Lang } from '../i18n/lang'
import './AtlasPipeline.css'

/* ───────────── Illustrative workspace ───────────── */
type Src = 'm1' | 'm2' | 'm3'
type Msg = { id: Src; channel: string; author: string }
const MESSAGES: Msg[] = [
  { id: 'm1', channel: '#launch', author: 'maya' },
  { id: 'm2', channel: '#eng', author: 'sam' },
  { id: 'm3', channel: '#eng', author: 'maya' },
]

type Fact = { id: string; src: Src; unconfirmed?: boolean; vx: number; vy: number }
const FACTS: Fact[] = [
  { id: 'f1', src: 'm1', vx: 22, vy: 30 },
  { id: 'f2', src: 'm2', vx: 70, vy: 26 },
  { id: 'f3', src: 'm2', vx: 78, vy: 62 },
  { id: 'f4', src: 'm3', unconfirmed: true, vx: 30, vy: 74 },
]

type EntType = 'product' | 'event' | 'database' | 'person' | 'handle'
type Ent = { id: string; name: string; type: EntType; src: Src[] }
const ENTS: Ent[] = [
  { id: 'atlas', name: 'Atlas', type: 'product', src: ['m1', 'm2'] },
  { id: 'ttw', name: 'Toronto Tech Week', type: 'event', src: ['m1'] },
  { id: 'neo4j', name: 'Neo4j', type: 'database', src: ['m2'] },
  { id: 'maya', name: 'maya', type: 'person', src: ['m1', 'm3'] },
]

/* ───────────── Strings (en / 繁 書面語 / 简) ───────────── */
type Str = {
  msgs: Record<Src, string>
  facts: Record<string, [string, string]>
  unc: string
  types: Record<EntType, string>
  stages: string[]
  short: string[]
  poster: { intro: string; walk: string; collapse: string; msgs: string; facts: string; mem: string; ans: string; vec: string }
  regions: string[]
  captions: string[]
  intro: string
  aria: string
  prev: string; next: string; play: string; pause: string; reset: string
  stageLabel: (n: number, t: string) => string
  srcBtn: (s: Src) => string
  illus: string
  factsSub: string
  ents: (merged: boolean) => string
  memSub: string
  empty: { facts: string; ents: string; vec: string; graph: string; wiki: string; ask: string }
  lanes: { vec: string; graph: string; wiki: string; page: string }
  feet: { vec: string; graph: string; wiki: string }
  perm: string
  edge: string
  wiki: [string, string, string]
  wikiUnc: [string, string]
  q1: string; via1: string; a1: [string, string, string]
  q2: string; via2: string; a2: string
  sr: { msgs: string; steps: string[] }
}

const S: Record<Lang, Str> = {
  en: {
    msgs: {
      m1: 'Atlas demo is locked for Toronto Tech Week.',
      m2: 'Moved graph memory to Neo4j. Wiki pages now cite every fact.',
      m3: 'Who owns the permissions work? I think it’s sam.',
    },
    facts: { f1: ['Atlas demo', 'Toronto Tech Week'], f2: ['Graph memory', 'Neo4j'], f3: ['Wiki pages', 'cite every fact'], f4: ['Permissions owner', 'sam'] },
    unc: ' (unconfirmed)',
    types: { product: 'product', event: 'event', database: 'database', person: 'person', handle: 'handle' },
    stages: ['Ingest', 'Extract facts', 'Resolve entities', 'Write memory', 'Answer with citations'],
    short: ['Ingest', 'Facts', 'Entities', 'Memory', 'Answer'],
    poster: {
      intro: 'Three illustrative chat messages, compiled into facts, three memories and a cited answer.',
      walk: 'Play the 5-step walkthrough', collapse: 'Back to the summary',
      msgs: 'Messages', facts: 'Facts', mem: 'Memory', ans: 'Cited answer', vec: '4 embeddings, one per fact',
    },
    regions: ['Ingest', 'Atomic facts', 'Entities', 'Write memory', 'Answer with citations'],
    captions: [
      'Three illustrative chat messages wait to be compiled.',
      'Ingest: each message enters the pipeline with a stable source id: m1, m2, m3.',
      'Extract: messages split into atomic facts, and every fact keeps a tag back to its message.',
      'Resolve: mentions become entities. “sam” and “@sam” are the same person, so they merge.',
      'Write: each fact lands in three memories at once: an embedding, graph edges and a cited wiki line.',
      'Answer: Atlas retrieves from graph memory and cites m2. With only “I think” as evidence, it abstains.',
    ],
    intro: 'The compiled result of three illustrative chat messages. Press Play to watch the five stages run, or step through them.',
    aria: 'How Atlas compiles memory. Use the left and right arrow keys to change stage.',
    prev: 'Previous step', next: 'Next step', play: 'Play', pause: 'Pause', reset: 'Reset',
    stageLabel: (n, t) => `Stage ${n}: ${t}`,
    srcBtn: (s) => `Source ${s}: show message`,
    illus: 'Illustrative workspace',
    factsSub: '4 facts · 3 sources',
    ents: (m) => (m ? '5 entities' : '6 mentions'),
    memSub: 'three stores, one fact set',
    empty: {
      facts: 'Facts peel off the messages here, each tagged to its source.',
      ents: 'Mentions resolve to people, products and places.',
      vec: 'Embeddings', graph: 'Nodes and edges', wiki: 'A cited page',
      ask: 'Questions are answered from memory, with a source for every claim.',
    },
    lanes: { vec: 'Vector', graph: 'Graph', wiki: 'Wiki', page: 'page' },
    feet: { vec: 'm2 facts sit close: similar meaning', graph: 'dashed = unconfirmed (m3)', wiki: 'every line carries its source' },
    perm: 'permissions?',
    edge: 'graph memory · m2',
    wiki: ['The demo is set for Toronto Tech Week.', 'Graph memory lives in Neo4j.', 'Wiki pages cite every fact.'],
    wikiUnc: ['Permissions owner: ', 'unconfirmed.'],
    q1: 'Where does Atlas keep relationships?', via1: 'graph lookup · 1 fact', a1: ['In ', 'Neo4j graph memory', '.'],
    q2: 'Who owns permissions?', via2: 'abstained · evidence too weak', a2: 'Not confirmed. m3 says ‘I think’.',
    sr: {
      msgs: 'Illustrative workspace messages:',
      steps: [
        'Ingest: the three messages receive source ids m1, m2 and m3.',
        'Extract facts: Atlas demo is Toronto Tech Week [m1]; graph memory is Neo4j [m2]; wiki pages cite every fact [m2]; permissions owner is sam, unconfirmed [m3].',
        'Resolve entities: Atlas, Toronto Tech Week, Neo4j, maya and sam; the mentions sam and @sam merge into one entity.',
        'Write memory: each fact is stored as an embedding in Weaviate, as graph edges in Neo4j, and as a cited line on a wiki page.',
        'Answer: “Where does Atlas keep relationships?” is answered “In Neo4j graph memory” citing m2, via graph lookup. “Who owns permissions?” gets an abstention: not confirmed, because m3 only says “I think”.',
      ],
    },
  },
  'zh-Hant': {
    msgs: {
      m1: 'Atlas 示範已確定在 Toronto Tech Week 進行。',
      m2: '圖譜記憶已遷移至 Neo4j。維基頁面現為每項事實附上出處。',
      m3: '權限相關工作由誰負責？我想是 sam。',
    },
    facts: { f1: ['Atlas 示範', 'Toronto Tech Week'], f2: ['圖譜記憶', 'Neo4j'], f3: ['維基頁面', '每項事實附出處'], f4: ['權限負責人', 'sam'] },
    unc: '（未確認）',
    types: { product: '產品', event: '活動', database: '資料庫', person: '人物', handle: '帳號' },
    stages: ['匯入', '抽取事實', '解析實體', '寫入記憶', '附出處作答'],
    short: ['匯入', '事實', '實體', '記憶', '作答'],
    poster: {
      intro: '三則示意聊天訊息，編譯為事實、三種記憶及附出處的答案。',
      walk: '播放 5 個步驟的完整流程', collapse: '返回摘要',
      msgs: '訊息', facts: '事實', mem: '記憶', ans: '附出處的答案', vec: '4 個嵌入向量，每項事實一個',
    },
    regions: ['匯入', '原子事實', '實體', '寫入記憶', '附出處作答'],
    captions: [
      '三則示意聊天訊息正等待編譯。',
      '匯入：每則訊息進入流程時，均獲配固定的來源編號：m1、m2、m3。',
      '抽取：訊息被拆解為原子事實，每項事實皆保留指回原訊息的標籤。',
      '解析：提及轉為實體。「sam」與「@sam」為同一人，因此予以合併。',
      '寫入：每項事實同時存入三種記憶：一個嵌入向量、數條圖譜邊，以及一行附出處的維基內容。',
      '作答：Atlas 從圖譜記憶檢索並引用 m2。若證據僅有一句「我想」，則不予作答。',
    ],
    intro: '以下為三則示意聊天訊息編譯後的結果。按「播放」觀看五個階段依序運行，或逐步瀏覽。',
    aria: 'Atlas 如何編譯記憶。請使用左右方向鍵切換階段。',
    prev: '上一步', next: '下一步', play: '播放', pause: '暫停', reset: '重設',
    stageLabel: (n, t) => `第 ${n} 階段：${t}`,
    srcBtn: (s) => `來源 ${s}：顯示訊息`,
    illus: '示意工作區',
    factsSub: '4 項事實 · 3 個來源',
    ents: (m) => (m ? '5 個實體' : '6 次提及'),
    memSub: '三種儲存，同一組事實',
    empty: {
      facts: '事實將從訊息中拆出，並各自標註來源。',
      ents: '提及將解析為人物、產品與地點。',
      vec: '嵌入向量', graph: '節點與邊', wiki: '附出處的頁面',
      ask: '問題依記憶作答，每項陳述皆附來源。',
    },
    lanes: { vec: '向量', graph: '圖譜', wiki: '維基', page: '頁面' },
    feet: { vec: 'm2 的事實彼此靠近：語意相近', graph: '虛線 = 未確認（m3）', wiki: '每一行均附出處' },
    perm: '權限？',
    edge: '圖譜記憶 · m2',
    wiki: ['示範定於 Toronto Tech Week 舉行。', '圖譜記憶存放於 Neo4j。', '維基頁面為每項事實附上出處。'],
    wikiUnc: ['權限負責人：', '未確認。'],
    q1: 'Atlas 將關係儲存在哪裡？', via1: '圖譜查詢 · 1 項事實', a1: ['存放於', 'Neo4j 圖譜記憶', '。'],
    q2: '權限由誰負責？', via2: '不予作答 · 證據不足', a2: '尚未確認。m3 僅表示「我想」。',
    sr: {
      msgs: '示意工作區訊息：',
      steps: [
        '匯入：三則訊息分別獲配來源編號 m1、m2 與 m3。',
        '抽取事實：Atlas 示範於 Toronto Tech Week 進行 [m1]；圖譜記憶存放於 Neo4j [m2]；維基頁面為每項事實附出處 [m2]；權限負責人為 sam，未確認 [m3]。',
        '解析實體：Atlas、Toronto Tech Week、Neo4j、maya 與 sam；提及「sam」與「@sam」合併為同一實體。',
        '寫入記憶：每項事實同時以嵌入向量存入 Weaviate、以圖譜邊存入 Neo4j，並成為維基頁面上附出處的一行。',
        '作答：「Atlas 將關係儲存在哪裡？」答案為「存放於 Neo4j 圖譜記憶」，引用 m2，經由圖譜查詢得出。「權限由誰負責？」則不予作答：尚未確認，因為 m3 僅表示「我想」。',
      ],
    },
  },
  'zh-Hans': {
    msgs: {
      m1: 'Atlas 演示已确定在 Toronto Tech Week 进行。',
      m2: '图谱记忆已迁移到 Neo4j。维基页面现在为每条事实标注出处。',
      m3: '权限相关的工作由谁负责？我想是 sam。',
    },
    facts: { f1: ['Atlas 演示', 'Toronto Tech Week'], f2: ['图谱记忆', 'Neo4j'], f3: ['维基页面', '每条事实标注出处'], f4: ['权限负责人', 'sam'] },
    unc: '（未确认）',
    types: { product: '产品', event: '活动', database: '数据库', person: '人物', handle: '账号' },
    stages: ['导入', '抽取事实', '解析实体', '写入记忆', '附出处作答'],
    short: ['导入', '事实', '实体', '记忆', '作答'],
    poster: {
      intro: '三条示意聊天消息，编译为事实、三种记忆和附出处的答案。',
      walk: '播放 5 个步骤的完整流程', collapse: '返回摘要',
      msgs: '消息', facts: '事实', mem: '记忆', ans: '附出处的答案', vec: '4 个嵌入向量，每条事实一个',
    },
    regions: ['导入', '原子事实', '实体', '写入记忆', '附出处作答'],
    captions: [
      '三条示意聊天消息正等待编译。',
      '导入：每条消息进入流程时，都会获得固定的来源编号：m1、m2、m3。',
      '抽取：消息被拆解为原子事实，每条事实都保留指回原消息的标签。',
      '解析：提及转为实体。“sam”和“@sam”是同一个人，因此合并。',
      '写入：每条事实同时写入三种记忆：一个嵌入向量、若干图谱边，以及一行附出处的维基内容。',
      '作答：Atlas 从图谱记忆检索并引用 m2。如果证据只有一句“我想”，它就不作答。',
    ],
    intro: '以下是三条示意聊天消息编译后的结果。点击“播放”观看五个阶段依次运行，或逐步浏览。',
    aria: 'Atlas 如何编译记忆。使用左右方向键切换阶段。',
    prev: '上一步', next: '下一步', play: '播放', pause: '暂停', reset: '重置',
    stageLabel: (n, t) => `第 ${n} 阶段：${t}`,
    srcBtn: (s) => `来源 ${s}：显示消息`,
    illus: '示意工作区',
    factsSub: '4 条事实 · 3 个来源',
    ents: (m) => (m ? '5 个实体' : '6 次提及'),
    memSub: '三种存储，同一组事实',
    empty: {
      facts: '事实将从消息中拆出，并各自标注来源。',
      ents: '提及会解析为人物、产品和地点。',
      vec: '嵌入向量', graph: '节点与边', wiki: '附出处的页面',
      ask: '问题基于记忆作答，每条陈述都附来源。',
    },
    lanes: { vec: '向量', graph: '图谱', wiki: '维基', page: '页面' },
    feet: { vec: 'm2 的事实彼此靠近：语义相近', graph: '虚线 = 未确认（m3）', wiki: '每一行都标注出处' },
    perm: '权限？',
    edge: '图谱记忆 · m2',
    wiki: ['演示定于 Toronto Tech Week 举行。', '图谱记忆存放在 Neo4j。', '维基页面为每条事实标注出处。'],
    wikiUnc: ['权限负责人：', '未确认。'],
    q1: 'Atlas 把关系存储在哪里？', via1: '图谱查询 · 1 条事实', a1: ['存储在', 'Neo4j 图谱记忆', '。'],
    q2: '权限由谁负责？', via2: '不作答 · 证据不足', a2: '尚未确认。m3 只说了“我想”。',
    sr: {
      msgs: '示意工作区消息：',
      steps: [
        '导入：三条消息分别获得来源编号 m1、m2 和 m3。',
        '抽取事实：Atlas 演示在 Toronto Tech Week 进行 [m1]；图谱记忆存放在 Neo4j [m2]；维基页面为每条事实标注出处 [m2]；权限负责人是 sam，未确认 [m3]。',
        '解析实体：Atlas、Toronto Tech Week、Neo4j、maya 和 sam；提及“sam”和“@sam”合并为同一实体。',
        '写入记忆：每条事实同时以嵌入向量写入 Weaviate、以图谱边写入 Neo4j，并成为维基页面上附出处的一行。',
        '作答：“Atlas 把关系存储在哪里？”的答案是“存储在 Neo4j 图谱记忆”，引用 m2，通过图谱查询得出。“权限由谁负责？”则不作答：尚未确认，因为 m3 只说了“我想”。',
      ],
    },
  },
}

/** Keep the last word (Latin) or last two characters (CJK) together with its citation. */
function splitTail(t: string): [string, string] {
  if (/[\u3000-\u9fff\uff00-\uffef]$/.test(t)) return [t.slice(0, -2), t.slice(-2)]
  const i = t.lastIndexOf(' ')
  return i < 0 ? ['', t] : [t.slice(0, i + 1), t.slice(i + 1)]
}

const STEP_MS = 1600
const spring = { type: 'spring' as const, stiffness: 240, damping: 32, mass: 0.9 }
const COMPACT_MQ = '(max-width: 759px)'
function useCompact() {
  return useSyncExternalStore(
    (cb) => { const m = window.matchMedia(COMPACT_MQ); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) },
    () => window.matchMedia(COMPACT_MQ).matches,
    () => false,
  )
}

/* ───────────── Glyphs (1.6-stroke family) ───────────── */
const svgBase = { width: 18, height: 18, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
const IcoPrev = () => <svg {...svgBase}><path d="M12.5 4.5 7 10l5.5 5.5" /></svg>
const IcoNext = () => <svg {...svgBase}><path d="M7.5 4.5 13 10l-5.5 5.5" /></svg>
const IcoPlay = () => <svg {...svgBase}><path d="M6.5 4.2v11.6L15.5 10z" /></svg>
const IcoPause = () => <svg {...svgBase}><path d="M7 4.5v11M13 4.5v11" /></svg>
const IcoCollapse = () => <svg {...svgBase}><path d="M5 12.5 10 7.5l5 5" /></svg>
const IcoReset = () => <svg {...svgBase}><path d="M4 10a6 6 0 1 0 1.8-4.3M4 3.8v3.2h3.2" /></svg>
const Arrow = () => (
  <svg className="pipe-arrow" width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M1 5h11M8.5 1.5 12 5l-3.5 3.5" />
  </svg>
)

/* ───────────── Pieces ───────────── */
function ChipBody({ f, s, seeds }: { f: Fact; s: Str; seeds?: boolean }) {
  const [subj, obj] = s.facts[f.id]
  return (
    <>
      <span className="pipe-chip__text">
        <span>{subj}</span>
        <Arrow />
        <span className="pipe-chip__obj">{obj}</span>
        {f.unconfirmed && <span className="pipe-chip__unc">{s.unc}</span>}
      </span>
      <span className="pipe-tag">
        {f.src}
        {seeds && <motion.span layout="position" layoutId={`w-${f.id}`} className="pipe-seed pipe-seed--cite">[{f.src}]</motion.span>}
      </span>
      {seeds && <motion.span layout="position" layoutId={`v-${f.id}`} className="pipe-seed pipe-seed--dot" />}
    </>
  )
}

function Region({ n, stage, title, label, sub, className = '', children }: { n: number; stage: number; title: string; label: string; sub?: ReactNode; className?: string; children: ReactNode }) {
  const state = stage < n ? 'idle' : stage === n ? 'active' : 'done'
  return (
    <div role="group" className={`pipe-region pipe-region--${state} ${className}`} aria-label={label}>
      <div className="pipe-region__head">
        <span className="pipe-badge tnum" aria-hidden>{n}</span>
        <h4 className="pipe-region__title">{title}</h4>
        {sub && <span className="pipe-region__sub">{sub}</span>}
      </div>
      {children}
    </div>
  )
}

function Cite({ src, label, onTrace }: { src: Src; label: string; onTrace: (s: Src) => void }) {
  return (
    <sup className="pipe-cite">
      <button type="button" onClick={() => onTrace(src)} aria-label={label}>[{src}]</button>
    </sup>
  )
}

/* graph lane geometry (viewBox 260 × 150) */
const GN: Record<string, { x: number; y: number; label?: string; lx: number; ly: number; anchor: 'start' | 'middle' | 'end' }> = {
  atlas: { x: 34, y: 34, label: 'Atlas', lx: 34, ly: 20, anchor: 'middle' },
  neo4j: { x: 222, y: 34, label: 'Neo4j', lx: 222, ly: 20, anchor: 'middle' },
  ttw: { x: 34, y: 112, label: 'Toronto Tech Week', lx: 20, ly: 134, anchor: 'start' },
  maya: { x: 128, y: 90, label: 'maya', lx: 128, ly: 76, anchor: 'middle' },
  sam: { x: 222, y: 92, label: 'sam', lx: 232, ly: 96, anchor: 'start' },
  perm: { x: 222, y: 132, lx: 212, ly: 136, anchor: 'end' },
}
const GE: { a: string; b: string; src: Src; key?: boolean; dashed?: boolean }[] = [
  { a: 'atlas', b: 'neo4j', src: 'm2', key: true },
  { a: 'atlas', b: 'ttw', src: 'm1' },
  { a: 'maya', b: 'ttw', src: 'm1' },
  { a: 'sam', b: 'neo4j', src: 'm2' },
  { a: 'sam', b: 'perm', src: 'm3', dashed: true },
]

/* ───────────── Figure ───────────── */
export function AtlasPipeline() {
  const reduce = !!useReducedMotion()
  const s = S[useLang().lang]
  const compact = useCompact()
  const stageRef = useRef<HTMLDivElement>(null)
  const graphRef = useRef<HTMLDivElement>(null)
  const ans1Ref = useRef<HTMLDivElement>(null)
  const msgRefs = useRef<Record<string, HTMLLIElement | null>>({})
  const rootRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)

  // Default is a compact poster of the finished result; the stepper opens on demand.
  const [expanded, setExpanded] = useState(false)
  const [toggled, setToggled] = useState(false)
  const [bodyH, setBodyH] = useState<number | 'auto'>('auto')
  useLayoutEffect(() => {
    const el = innerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setBodyH(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Default is the finished, fully populated result (stage 5). Play replays it.
  const [stage, setStage] = useState(5)
  const [touched, setTouched] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [merged, setMerged] = useState(true)
  const [trace, setTrace] = useState<Src | null>(null)
  const [pulse, setPulse] = useState(0)
  const [wire, setWire] = useState<{ x: number; y1: number; y2: number } | null>(null)

  // advance while playing
  useEffect(() => {
    if (!playing) return
    if (stage >= 5) { setPlaying(false); return }
    const t = window.setTimeout(() => setStage((v) => Math.min(5, v + 1)), STEP_MS)
    return () => window.clearTimeout(t)
  }, [playing, stage])

  // entity merge beat inside stage 3
  useEffect(() => {
    if (stage < 3) { setMerged(false); return }
    if (stage > 3 || reduce) { setMerged(true); return }
    setMerged(false)
    const t = window.setTimeout(() => setMerged(true), 650)
    return () => window.clearTimeout(t)
  }, [stage, reduce])

  // the retrieval wire: graph lane → answer 1 (desktop only)
  useLayoutEffect(() => {
    if (stage < 5 || compact) { setWire(null); return }
    const measure = () => {
      const st = stageRef.current, g = graphRef.current, an = ans1Ref.current
      if (!st || !g || !an) { setWire(null); return }
      const sr = st.getBoundingClientRect(), gr = g.getBoundingClientRect(), ar = an.getBoundingClientRect()
      const x = gr.left + gr.width / 2 - sr.left
      if (x < ar.left - sr.left + 8 || x > ar.right - sr.left - 8) { setWire(null); return }
      setWire({ x, y1: gr.bottom - sr.top, y2: ar.top - sr.top })
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (stageRef.current) ro.observe(stageRef.current)
    return () => ro.disconnect()
  }, [stage, compact])

  const go = useCallback((n: number) => { setTouched(true); setPlaying(false); setTrace(null); setStage(Math.max(1, Math.min(5, n))) }, [])
  const togglePlay = () => {
    setTouched(true)
    if (playing) { setPlaying(false); return }
    setTrace(null)
    if (stage >= 5) setStage(1)
    setPlaying(true)
  }
  const reset = () => { setTouched(true); setPlaying(false); setStage(1); setTrace(null) }
  const toggleExpanded = () => {
    setTrace(null); setToggled(true)
    if (expanded) {
      setPlaying(false); setStage(5); setTouched(false); setExpanded(false)
      const r = rootRef.current?.getBoundingClientRect()
      if (r && r.top < 0) window.scrollBy({ top: r.top - 72, behavior: reduce ? 'auto' : 'smooth' })
      return
    }
    setTouched(true); setStage(1); setPlaying(!reduce); setExpanded(true)
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!expanded) return
    if (e.key === 'ArrowRight') { e.preventDefault(); go(stage + 1) }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(stage - 1) }
  }
  const traceTo = (src: Src) => {
    setTrace(src)
    setPulse((p) => p + 1)
    if (compact) return // the source message is quoted under the answers instead
    const el = msgRefs.current[src]
    if (el) {
      const r = el.getBoundingClientRect()
      if (r.top < 70 || r.bottom > window.innerHeight) el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
      el.focus({ preventScroll: true })
    }
  }

  const lit: Src | null = trace ?? (stage === 5 ? 'm2' : null)
  const ease = [0.16, 1, 0.3, 1] as const
  const d = (v: number) => (reduce ? 0 : v)
  // answers fade in only while the sequence is being played or stepped
  const fadeIn = (delay: number) => (touched
    ? { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, transition: { duration: d(0.45), delay: d(delay), ease: [0.16, 1, 0.3, 1] as const } }
    : { initial: false as const })
  const show = (n: number) => !compact || stage === n
  const caption = !touched && stage === 5 ? s.intro : s.captions[stage]
  const traced = compact && trace ? MESSAGES.find((m) => m.id === trace) : undefined

  return (
    <MotionConfig reducedMotion="user" transition={reduce ? { duration: 0 } : spring}>
      <div
        ref={rootRef}
        className={`pipe pipe--s${stage}${compact ? ' pipe--compact' : ''}${expanded ? ' is-expanded' : ' is-poster'}`}
        tabIndex={expanded ? 0 : undefined}
        onKeyDown={onKey}
        role="group"
        aria-roledescription={expanded ? 'interactive diagram' : undefined}
        aria-label={expanded ? s.aria : s.poster.intro}
      >
        <div className="pipe-top">
          <p className="pipe-top__intro">{s.poster.intro}</p>
          <button type="button" className={`pipe-toggle${expanded ? '' : ' pipe-toggle--go'}`} onClick={toggleExpanded} aria-expanded={expanded} aria-controls="pipe-body">
            {expanded ? <IcoCollapse /> : <IcoPlay />}
            <span>{expanded ? s.poster.collapse : s.poster.walk}</span>
          </button>
        </div>

        <motion.div id="pipe-body" className="pipe-body" initial={false} animate={{ height: bodyH }} transition={{ duration: d(0.55), ease }}>
        <div ref={innerRef}>
        {!expanded ? (
          <motion.div key="poster" initial={toggled ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: d(0.35), ease }}>
            <Poster s={s} lit={lit} onTrace={traceTo} msgRefs={msgRefs} pulse={pulse} />
          </motion.div>
        ) : (
        <motion.div key="walk" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: d(0.35), ease }}>
        {/* ── control bar ── */}
        <div className="pipe-bar">
          <ol className="pipe-steps">
            {s.stages.map((label, i) => {
              const n = i + 1
              return (
                <li key={n}>
                  <button
                    type="button"
                    className={`pipe-step ${stage === n ? 'is-current' : ''} ${stage > n ? 'is-done' : ''}`}
                    aria-current={stage === n ? 'step' : undefined}
                    aria-label={s.stageLabel(n, label)}
                    onClick={() => go(n)}
                  >
                    <span className="pipe-step__n tnum" aria-hidden>{n}</span>
                    <span className="pipe-step__label pipe-step__label--long" aria-hidden>{label}</span>
                    <span className="pipe-step__label pipe-step__label--short" aria-hidden>{s.short[i]}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div className="pipe-ctrls">
            <button type="button" className="pipe-btn" onClick={() => go(stage - 1)} disabled={stage <= 1} aria-label={s.prev}><IcoPrev /></button>
            <button type="button" className={`pipe-btn pipe-btn--play ${playing ? 'is-on' : ''}`} onClick={togglePlay} aria-label={playing ? s.pause : s.play}>
              {playing ? <IcoPause /> : <IcoPlay />}
            </button>
            <button type="button" className="pipe-btn" onClick={() => go(stage + 1)} disabled={stage === 5} aria-label={s.next}><IcoNext /></button>
            <button type="button" className="pipe-btn" onClick={reset} aria-label={s.reset}><IcoReset /></button>
          </div>
        </div>
        <div className="pipe-track" aria-hidden>
          <motion.div className="pipe-track__fill" initial={false} animate={{ scaleX: stage / 5 }} transition={{ duration: d(0.6), ease: [0.16, 1, 0.3, 1] }} />
        </div>
        <p className="pipe-caption" aria-live="polite">
          {touched && <span className="pipe-caption__n tnum">{stage}/5</span>}
          {caption}
        </p>

        {/* ── diagram ── */}
        <LayoutGroup id={compact ? `pipe-c${stage}` : 'pipe'}>
          <div className="pipe-stage" ref={stageRef}>
            {/* 1 · sources */}
            {show(1) && (
            <Region n={1} stage={stage} title={s.regions[0]} label={s.stageLabel(1, s.regions[0])} sub={s.illus} className="pipe-src">
              <ol className="pipe-msgs">
                {MESSAGES.map((m) => (
                  <li
                    key={m.id}
                    ref={(el) => { msgRefs.current[m.id] = el }}
                    tabIndex={-1}
                    className={`pipe-msg ${lit === m.id ? 'is-lit' : ''}`}
                    aria-label={`${m.id}, ${m.channel}, ${m.author}: ${s.msgs[m.id]}`}
                  >
                    <div className="pipe-msg__meta">
                      <span className="pipe-msg__ch">{m.channel} · {m.author}</span>
                      <AnimatePresence initial={false}>
                        {stage >= 1 && (
                          <motion.span
                            key="id"
                            className="pipe-tag pipe-tag--id"
                            initial={{ opacity: 0, scale: 1.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: d(0.5), delay: d(stage === 1 ? 0.12 * Number(m.id[1]) : 0), ease: [0.16, 1, 0.3, 1] }}
                          >
                            {m.id}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                    <p className="pipe-msg__text">
                      <span key={lit === m.id ? `hl-${pulse}` : 'plain'} className={lit === m.id ? 'pipe-hl is-on' : 'pipe-hl'}>{s.msgs[m.id]}</span>
                    </p>
                    {stage < 2 && (
                      <span className="pipe-seedbox" aria-hidden>
                        {FACTS.filter((f) => f.src === m.id).map((f) => (
                          <motion.span key={f.id} layout="position" layoutId={`fact-${f.id}`} className="pipe-chip pipe-chip--ghost">
                            <ChipBody f={f} s={s} />
                          </motion.span>
                        ))}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
              {stage === 1 && !reduce && (
                <motion.span className="pipe-scan" aria-hidden initial={{ top: '12%', opacity: 0 }} animate={{ top: ['12%', '96%'], opacity: [0, 1, 0] }} transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }} />
              )}
            </Region>
            )}

            {/* 2 · facts */}
            {show(2) && (
            <Region n={2} stage={stage} title={s.regions[1]} label={s.stageLabel(2, s.regions[1])} sub={stage >= 2 ? <span className="tnum">{s.factsSub}</span> : undefined} className="pipe-facts">
              {stage < 2 && <p className="pipe-empty">{s.empty.facts}</p>}
              <ul className="pipe-chips">
                {stage >= 2 && FACTS.map((f, i) => (
                  <motion.li
                    key={f.id}
                    layout="position"
                    layoutId={`fact-${f.id}`}
                    className={`pipe-chip ${f.unconfirmed ? 'pipe-chip--unc' : ''} ${stage === 5 && f.id === 'f2' ? 'is-used' : ''}`}
                    initial={touched ? { opacity: 0 } : false}
                    animate={{ opacity: 1 }}
                    transition={{ ...spring, delay: d(stage === 2 ? i * 0.09 : 0), opacity: { duration: d(0.35), delay: d(stage === 2 ? i * 0.09 : 0) } }}
                    onPointerEnter={() => !compact && setTrace(f.src)}
                    onPointerLeave={() => !compact && setTrace(null)}
                  >
                    <ChipBody f={f} s={s} seeds={stage < 4} />
                  </motion.li>
                ))}
              </ul>
            </Region>
            )}

            {/* 3 · entities */}
            {show(3) && (
            <Region n={3} stage={stage} title={s.regions[2]} label={s.stageLabel(3, s.regions[2])} sub={stage >= 3 ? <span className="tnum">{s.ents(merged)}</span> : undefined} className="pipe-ents">
              {stage < 3 && <p className="pipe-empty">{s.empty.ents}</p>}
              {stage >= 3 && (
                <ul className="pipe-pills">
                  {ENTS.map((e, i) => (
                    <motion.li key={e.id} layout="position" className="pipe-pill" initial={touched ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: d(stage === 3 ? i * 0.06 : 0) }}>
                      <span className="pipe-pill__name">{e.name}</span>
                      <span className="pipe-pill__type">{s.types[e.type]}</span>
                      <span className="pipe-pill__src">{e.src.join(' ')}</span>
                    </motion.li>
                  ))}
                  <motion.li layout="position" className={`pipe-pill pipe-pill--sam ${merged ? 'is-merged' : ''}`} initial={touched ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: d(stage === 3 ? 0.24 : 0) }}>
                    <motion.span layout="position" className="pipe-pill__name">sam</motion.span>
                    <motion.span layout="position" className="pipe-pill__type">{s.types.person}</motion.span>
                    <motion.span layout="position" className="pipe-pill__src">{merged ? 'm2 m3' : 'm3'}</motion.span>
                    {merged && (
                      <motion.span layout="position" layoutId="ent-atsam" className="pipe-pill__merged" initial={false}>
                        = @sam
                      </motion.span>
                    )}
                  </motion.li>
                  {!merged && (
                    <motion.li layout="position" layoutId="ent-atsam" className="pipe-pill pipe-pill--alias" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: d(0.3) }}>
                      <span className="pipe-pill__name">@sam</span>
                      <span className="pipe-pill__type">{s.types.handle}</span>
                      <span className="pipe-pill__src">m2</span>
                    </motion.li>
                  )}
                </ul>
              )}
            </Region>
            )}

            {/* 4 · memory lanes */}
            {show(4) && (
            <Region n={4} stage={stage} title={s.regions[3]} label={s.stageLabel(4, s.regions[3])} sub={s.memSub} className="pipe-mem">
              <div className="pipe-lanes">
                {/* vector */}
                <div className={`pipe-lane ${stage === 5 ? 'is-dim' : ''}`}>
                  <div className="pipe-lane__head"><span className="pipe-lane__title">{s.lanes.vec}</span><span className="pipe-lane__store">Weaviate</span></div>
                  <div className="pipe-vec" aria-hidden>
                    {stage >= 4 && FACTS.map((f, i) => (
                      <motion.span
                        key={f.id}
                        layout="position"
                        layoutId={`v-${f.id}`}
                        className="pipe-vec__dot"
                        style={{ left: `${f.vx}%`, top: `${f.vy}%` }}
                        initial={touched ? { opacity: 0 } : false}
                        animate={{ opacity: 1 }}
                        transition={{ ...spring, delay: d(stage === 4 ? i * 0.07 : 0), opacity: { duration: d(0.3), delay: d(stage === 4 ? i * 0.07 : 0) } }}
                      >
                        <span className="pipe-vec__lab">{f.src}</span>
                      </motion.span>
                    ))}
                    {stage >= 4 && (
                      <motion.svg className="pipe-vec__near" viewBox="0 0 100 100" preserveAspectRatio="none" initial={touched ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: d(0.5), delay: d(stage === 4 ? 0.5 : 0) }}>
                        <line x1="70" y1="26" x2="78" y2="62" vectorEffect="non-scaling-stroke" />
                      </motion.svg>
                    )}
                    {stage < 4 && <span className="pipe-empty pipe-empty--lane">{s.empty.vec}</span>}
                  </div>
                  <p className="pipe-lane__foot">{stage >= 4 ? s.feet.vec : ' '}</p>
                </div>

                {/* graph */}
                <div ref={graphRef} className={`pipe-lane pipe-lane--graph ${stage === 5 ? 'is-hit' : ''}`}>
                  <div className="pipe-lane__head"><span className="pipe-lane__title">{s.lanes.graph}</span><span className="pipe-lane__store">Neo4j</span></div>
                  <div className="pipe-graph">
                    <svg viewBox="0 0 260 150" aria-hidden>
                      {GE.map((e, i) => {
                        const A = GN[e.a], B = GN[e.b]
                        const hit = stage === 5 && e.key
                        return (
                          <g key={i}>
                            {hit && <motion.line x1={A.x} y1={A.y} x2={B.x} y2={B.y} className="pipe-edge--glow" initial={touched ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: d(0.5), delay: d(0.35), ease: [0.16, 1, 0.3, 1] }} />}
                            {stage >= 4 && (
                              <motion.line
                                x1={A.x} y1={A.y} x2={B.x} y2={B.y}
                                className={`pipe-edge ${e.dashed ? 'pipe-edge--dash' : ''} ${hit ? 'is-hit' : ''}`}
                                initial={touched ? { pathLength: e.dashed ? 1 : 0, opacity: 0 } : false}
                                animate={{ pathLength: 1, opacity: 1 }}
                                transition={{ duration: d(0.6), delay: d(stage === 4 ? 0.25 + i * 0.08 : 0), ease: [0.16, 1, 0.3, 1] }}
                              />
                            )}
                          </g>
                        )
                      })}
                      {stage >= 4 && (
                        <motion.text x={128} y={52} className="pipe-edge-lab" textAnchor="middle" initial={touched ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: d(0.4), delay: d(stage === 4 ? 0.6 : 0) }}>
                          {s.edge}
                        </motion.text>
                      )}
                      {Object.entries(GN).map(([k, n], i) => (
                        <motion.g key={k} initial={false} animate={{ opacity: stage >= 4 ? 1 : 0 }} transition={{ duration: d(0.35), delay: d(stage === 4 ? i * 0.05 : 0) }}>
                          <circle cx={n.x} cy={n.y} r={k === 'perm' ? 3.5 : 4.5} className={`pipe-node ${k === 'atlas' || k === 'neo4j' ? 'pipe-node--key' : ''} ${k === 'perm' ? 'pipe-node--unc' : ''} ${stage === 5 && (k === 'atlas' || k === 'neo4j') ? 'is-hit' : ''}`} />
                          <text x={n.lx} y={n.ly} textAnchor={n.anchor} className={`pipe-node-lab ${k === 'perm' ? 'pipe-node-lab--unc' : ''}`}>{n.label ?? s.perm}</text>
                        </motion.g>
                      ))}
                    </svg>
                    {stage < 4 && <span className="pipe-empty pipe-empty--lane">{s.empty.graph}</span>}
                  </div>
                  <p className="pipe-lane__foot">{stage >= 4 ? s.feet.graph : ' '}</p>
                </div>

                {/* wiki */}
                <div className={`pipe-lane ${stage === 5 ? 'is-dim' : ''}`}>
                  <div className="pipe-lane__head"><span className="pipe-lane__title">{s.lanes.wiki}</span><span className="pipe-lane__store">{s.lanes.page}</span></div>
                  <div className="pipe-wiki">
                    {stage >= 4 ? (
                      <motion.article className="pipe-wiki__page" initial={touched ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: d(0.4) }}>
                        <h5 className="pipe-wiki__title">Beever Atlas</h5>
                        <p className="pipe-wiki__p">
                          {s.wiki.map((line, i) => {
                            const [pre, tail] = splitTail(line)
                            return <span key={i}>{pre}<span className="pipe-nw">{tail}<WSup f={FACTS[i]} /></span>{i < 2 ? ' ' : ''}</span>
                          })}
                        </p>
                        <p className="pipe-wiki__p pipe-wiki__p--unc">
                          {s.wikiUnc[0]}<span className="pipe-nw"><em>{s.wikiUnc[1]}</em><WSup f={FACTS[3]} /></span>
                        </p>
                      </motion.article>
                    ) : (
                      <span className="pipe-empty pipe-empty--lane">{s.empty.wiki}</span>
                    )}
                  </div>
                  <p className="pipe-lane__foot">{stage >= 4 ? s.feet.wiki : ' '}</p>
                </div>
              </div>
            </Region>
            )}

            {/* 5 · answer */}
            {show(5) && (
            <Region n={5} stage={stage} title={s.regions[4]} label={s.stageLabel(5, s.regions[4])} className="pipe-ask">
              {stage < 5 && <p className="pipe-empty">{s.empty.ask}</p>}
              {stage >= 5 && (
                <div className="pipe-qa">
                  <div className="pipe-qa__row">
                    <motion.div className="pipe-q" {...fadeIn(0)}><span className="pipe-q__who">Q</span>{s.q1}</motion.div>
                    <div ref={ans1Ref} className="pipe-qa__acell">
                      <motion.div className="pipe-a" {...fadeIn(0.7)}>
                        <span className="pipe-a__via">{s.via1}</span>
                        <span className="pipe-a__text">{s.a1[0]}<mark className="pipe-mark">{s.a1[1]}</mark>{s.a1[2]}<Cite src="m2" label={s.srcBtn('m2')} onTrace={traceTo} /></span>
                      </motion.div>
                    </div>
                  </div>
                  <div className="pipe-qa__row">
                    <motion.div className="pipe-q" {...fadeIn(1.1)}><span className="pipe-q__who">Q</span>{s.q2}</motion.div>
                    <div className="pipe-qa__acell">
                      <motion.div className="pipe-a pipe-a--abstain" {...fadeIn(1.5)}>
                        <span className="pipe-a__via">{s.via2}</span>
                        <span className="pipe-a__text">{s.a2}<Cite src="m3" label={s.srcBtn('m3')} onTrace={traceTo} /></span>
                      </motion.div>
                    </div>
                  </div>
                  {traced && (
                    <blockquote className="pipe-quote" aria-live="polite">
                      <span className="pipe-msg__meta"><span className="pipe-tag pipe-tag--id">{traced.id}</span><span className="pipe-msg__ch">{traced.channel} · {traced.author}</span></span>
                      <span key={pulse} className="pipe-hl is-on">{s.msgs[traced.id]}</span>
                    </blockquote>
                  )}
                </div>
              )}
            </Region>
            )}

            {wire && (
              <svg className="pipe-wire" aria-hidden style={{ left: wire.x - 40, top: wire.y1, height: Math.max(0, wire.y2 - wire.y1) }} width="80">
                <motion.line x1="40" y1="0" x2="40" y2={Math.max(0, wire.y2 - wire.y1)} className="pipe-wire__glow" initial={touched ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: d(0.4), delay: d(0.3), ease: [0.16, 1, 0.3, 1] }} />
                <motion.line x1="40" y1="0" x2="40" y2={Math.max(0, wire.y2 - wire.y1)} className="pipe-wire__line" initial={touched ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: d(0.4), delay: d(0.3), ease: [0.16, 1, 0.3, 1] }} />
              </svg>
            )}
          </div>
        </LayoutGroup>
        </motion.div>
        )}
        </div>
        </motion.div>

        {/* accessible equivalent */}
        <div className="sr-only">
          <p>{s.sr.msgs} {MESSAGES.map((m) => `${m.id} (${m.channel}, ${m.author}): ${s.msgs[m.id]}`).join(' ')}</p>
          <ol>{s.sr.steps.map((t, i) => <li key={i}>{t}</li>)}</ol>
        </div>
      </div>
    </MotionConfig>
  )
}

function WSup({ f }: { f: Fact }) {
  return <motion.sup layout="position" layoutId={`w-${f.id}`} className="pipe-wsup">[{f.src}]</motion.sup>
}

/* ───────────── Poster: the finished result as one diagram ───────────── */
function Poster({ s, lit, onTrace, msgRefs, pulse }: {
  s: Str; lit: Src | null; onTrace: (src: Src) => void
  msgRefs: MutableRefObject<Record<string, HTMLLIElement | null>>; pulse: number
}) {
  const [pre, tail] = splitTail(s.wiki[1])
  return (
    <div className="pp">
      {/* messages → facts, one row per message */}
      <section className="pp-col pp-flow" aria-label={`${s.poster.msgs} → ${s.poster.facts}`}>
        <div className="pp-heads" aria-hidden>
          <h4 className="pp-head">{s.poster.msgs}</h4>
          <span />
          <h4 className="pp-head">{s.poster.facts}</h4>
        </div>
        <ol className="pp-rows">
          {MESSAGES.map((m) => (
            <li key={m.id} className="pp-row">
              <div
                ref={(el) => { msgRefs.current[m.id] = el as HTMLLIElement | null }}
                tabIndex={-1}
                className={`pipe-msg pp-msg ${lit === m.id ? 'is-lit' : ''}`}
              >
                <div className="pipe-msg__meta">
                  <span className="pipe-msg__ch">{m.channel} · {m.author}</span>
                  <span className="pipe-tag pipe-tag--id">{m.id}</span>
                </div>
                <p className="pipe-msg__text">
                  <span key={lit === m.id ? `hl-${pulse}` : 'plain'} className={lit === m.id ? 'pipe-hl is-on' : 'pipe-hl'}>{s.msgs[m.id]}</span>
                </p>
              </div>
              <span className="pp-link" aria-hidden><Arrow /></span>
              <ul className="pp-chips">
                {FACTS.filter((f) => f.src === m.id).map((f) => (
                  <li key={f.id} className={`pipe-chip pp-chip ${f.unconfirmed ? 'pipe-chip--unc' : ''} ${f.id === 'f2' ? 'is-used' : ''}`}>
                    <ChipBody f={f} s={s} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <span className="pp-gap" aria-hidden><Arrow /></span>

      {/* three memories */}
      <section className="pp-col pp-mem" aria-label={s.poster.mem}>
        <h4 className="pp-head">{s.poster.mem}</h4>
        <ul className="pp-stores">
          <li className="pp-store">
            <span className="pipe-lane__head"><span className="pipe-lane__title">{s.lanes.vec}</span><span className="pipe-lane__store">Weaviate</span></span>
            <span className="pp-store__body">
              <svg className="pp-vec" viewBox="0 0 100 40" aria-hidden>
                {FACTS.map((f) => <circle key={f.id} cx={f.vx} cy={f.vy * 0.4} r="3.4" />)}
                <line x1="70" y1="10.4" x2="78" y2="24.8" />
              </svg>
              <span className="pp-store__note">{s.poster.vec}</span>
            </span>
          </li>
          <li className="pp-store is-hit">
            <span className="pipe-lane__head"><span className="pipe-lane__title">{s.lanes.graph}</span><span className="pipe-lane__store">Neo4j</span></span>
            <span className="pp-store__body pp-edge">
              <span className="pp-edge__n">Atlas</span>
              <svg className="pp-edge__line" viewBox="0 0 60 12" preserveAspectRatio="none" aria-hidden>
                <line x1="3" y1="6" x2="57" y2="6" className="pipe-edge--glow" />
                <line x1="3" y1="6" x2="57" y2="6" className="pipe-edge is-hit" />
                <circle cx="3" cy="6" r="3" className="pipe-node is-hit" /><circle cx="57" cy="6" r="3" className="pipe-node is-hit" />
              </svg>
              <span className="pp-edge__n">Neo4j</span>
              <span className="pp-store__note pp-edge__lab">{s.edge}</span>
            </span>
          </li>
          <li className="pp-store">
            <span className="pipe-lane__head"><span className="pipe-lane__title">{s.lanes.wiki}</span><span className="pipe-lane__store">{s.lanes.page}</span></span>
            <span className="pp-store__body pp-wiki">{pre}<span className="pipe-nw">{tail}<sup className="pipe-wsup">[m2]</sup></span></span>
          </li>
        </ul>
      </section>

      <span className="pp-gap" aria-hidden><Arrow /></span>

      {/* the cited answer, and the abstention */}
      <section className="pp-col pp-ans" aria-label={s.poster.ans}>
        <h4 className="pp-head">{s.poster.ans}</h4>
        <div className="pp-qa">
          <div className="pipe-q"><span className="pipe-q__who">Q</span>{s.q1}</div>
          <div className="pipe-a">
            <span className="pipe-a__via">{s.via1}</span>
            <span className="pipe-a__text">{s.a1[0]}<mark className="pipe-mark">{s.a1[1]}</mark>{s.a1[2]}<Cite src="m2" label={s.srcBtn('m2')} onTrace={onTrace} /></span>
          </div>
          <div className="pipe-q"><span className="pipe-q__who">Q</span>{s.q2}</div>
          <div className="pipe-a pipe-a--abstain">
            <span className="pipe-a__via">{s.via2}</span>
            <span className="pipe-a__text">{s.a2}<Cite src="m3" label={s.srcBtn('m3')} onTrace={onTrace} /></span>
          </div>
        </div>
      </section>
    </div>
  )
}
