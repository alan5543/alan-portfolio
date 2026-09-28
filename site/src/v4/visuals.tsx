import { Fragment } from 'react'
import { WalletStack } from '../figures/LaneShowcase'
import { useLang } from '../i18n/lang'
import type { CaseId } from './copy'

/** Card visuals: one real screenshot, one live demo, two small drawings. All decorative next to the text. */

function AtlasShot() {
  return (
    <div className="vis-shot">
      <div className="vis-shot__bar" aria-hidden><i /><i /><i /><span>Beever Atlas · Wiki</span></div>
      <img src="img/atlas-wiki.webp" width={1600} height={831} loading="lazy" alt="The Beever Atlas web app: a channel wiki with an overview, a concept map and a table of contents." />
    </div>
  )
}

function Wallet() {
  return <div className="vis-wallet"><WalletStack /></div>
}

/** EduMate: a spoken question becomes a waveform, then passes through the four voice stages. */
function Voice() {
  const bars = [6, 14, 22, 12, 28, 18, 34, 20, 26, 10, 30, 16, 24, 8, 20, 12, 26, 14, 8]
  return (
    <div className="vis-voice" aria-hidden>
      <p className="vis-voice__bubble" lang="zh-HK">「光合作用係咩？」</p>
      <svg className="vis-voice__wave" viewBox="0 0 190 40" preserveAspectRatio="xMidYMid meet">
        {bars.map((h, i) => (
          <rect key={i} x={i * 10 + 2} y={20 - h / 2} width="5" height={h} rx="2.5" style={{ animationDelay: `${(i % 7) * 0.11}s` }} />
        ))}
      </svg>
      <p className="vis-voice__stages">
        {['VAD', 'ASR', 'LLM', 'TTS'].map((st, i) => (
          <Fragment key={st}>{i > 0 && <span className="vis-voice__arrow">→</span>}<span className="vis-voice__stage">{st}</span></Fragment>
        ))}
      </p>
    </div>
  )
}

/** BotOrNot: the five configurations as a rising column chart, the last one highlighted. */
function Bars() {
  const v = [4, 10, 20, 32, 34]
  return (
    <div className="vis-bars" aria-hidden>
      <svg viewBox="0 0 220 120" preserveAspectRatio="xMidYMax meet">
        <line x1="0" y1="110.5" x2="220" y2="110.5" className="vis-bars__axis" />
        {v.map((n, i) => {
          const h = (n / 36) * 92
          const last = i === v.length - 1
          return (
            <g key={i}>
              <rect x={14 + i * 42} y={110 - h} width="28" height={h} rx="3" className={last ? 'is-hit' : ''} style={{ animationDelay: `${i * 0.09}s` }} />
              {(i === 0 || last) && <text x={28 + i * 42} y={104 - h} textAnchor="middle">{n}%</text>}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function CardVisual({ id }: { id: CaseId }) {
  if (id === 'atlas') return <AtlasShot />
  if (id === 'stamplx') return <Wallet />
  if (id === 'lalamove') return <DriverPhone />
  if (id === 'edumate') return <Voice />
  return <Bars />
}


const ARCH = {
  en: {
    cap: 'The architecture I designed: every model is pluggable, and replies stream back while the answer is still being written.',
    steps: [['60AI device', 'ESP32 · press to talk'], ['Voice server', 'xiaozhi-esp32-server · WebSocket'], ['VAD', 'detects speech'], ['ASR', 'SenseVoice · pluggable'], ['LLM agent', 'GLM · pluggable'], ['TTS', 'MiniMax · pluggable']],
    tools: [['Textbook RAG', 'answers from course material'], ['MCP tools', 'actions during a lesson']],
    back: 'Spoken answer back to the classroom',
  },
  'zh-Hant': {
    cap: '我設計的架構：每個模型都可插拔替換；答案邊生成，語音邊串流回傳。',
    steps: [['60AI 學習機', 'ESP32 · 按鍵說話'], ['語音伺服器', 'xiaozhi-esp32-server · WebSocket'], ['VAD', '偵測人聲'], ['ASR', 'SenseVoice · 可插拔'], ['LLM 智能體', 'GLM · 可插拔'], ['TTS', 'MiniMax · 可插拔']],
    tools: [['課本 RAG', '依課程內容作答'], ['MCP 工具', '課堂上即時操作']],
    back: '語音回答送回課堂',
  },
  'zh-Hans': {
    cap: '我设计的架构：每个模型都可插拔替换；答案边生成，语音边流式回传。',
    steps: [['60AI 学习机', 'ESP32 · 按键说话'], ['语音服务器', 'xiaozhi-esp32-server · WebSocket'], ['VAD', '检测人声'], ['ASR', 'SenseVoice · 可插拔'], ['LLM 智能体', 'GLM · 可插拔'], ['TTS', 'MiniMax · 可插拔']],
    tools: [['课本 RAG', '依据课程内容作答'], ['MCP 工具', '课堂上即时操作']],
    back: '语音回答传回课堂',
  },
}

/** EduMate case study: the voice architecture as a labelled pipeline, with the agent's tools hanging off the LLM step. */
export function EduArch() {
  const { lang } = useLang()
  const a = ARCH[lang]
  return (
    <figure className="arch">
      <ol className="arch__flow">
        {a.steps.map(([t, d], i) => (
          <li key={t} className={`arch__step${i === 4 ? ' is-agent' : ''}`}>
            <b>{t}</b><span>{d}</span>
            {i === 4 && (
              <ul className="arch__tools">
                {a.tools.map(([tt, td]) => <li key={tt}><b>{tt}</b><span>{td}</span></li>)}
              </ul>
            )}
          </li>
        ))}
      </ol>
      <p className="arch__back" aria-hidden><span>↩</span> {a.back}</p>
      <figcaption>{a.cap}</figcaption>
    </figure>
  )
}

const DRIVER = {
  en: { tag: 'Illustration', title: 'New order', pick: 'Pickup', drop: 'Drop-off', same: 'Same-day', cam: 'Sticker Camera · verified', accept: 'Accept order', markets: '20+ markets' },
  'zh-Hant': { tag: '示意圖', title: '新訂單', pick: '取貨', drop: '送達', same: '即日送達', cam: 'Sticker Camera · 已驗證', accept: '接單', markets: '20+ 個市場' },
  'zh-Hans': { tag: '示意图', title: '新订单', pick: '取货', drop: '送达', same: '当日达', cam: 'Sticker Camera · 已验证', accept: '接单', markets: '20+ 个市场' },
}

/** Lalamove: an illustrative driver-app screen (order flow, same-day, Sticker Camera check). Not a real screenshot. */
export function DriverPhone() {
  const { lang } = useLang()
  const d = DRIVER[lang]
  return (
    <div className="vis-driver" aria-hidden>
      <span className="vis-driver__tag">{d.tag}</span>
      <span className="vis-driver__chip vis-driver__chip--a">{d.markets}</span>
      <div className="vis-driver__phone">
        <div className="vis-driver__bar"><i /><b>{d.title}</b><em>{d.same}</em></div>
        <div className="vis-driver__route">
          <p><span className="dot dot--a" />{d.pick}<small>Kwun Tong</small></p>
          <p><span className="dot dot--b" />{d.drop}<small>Central</small></p>
        </div>
        <div className="vis-driver__cam"><span>✓</span>{d.cam}</div>
        <div className="vis-driver__cta">{d.accept}</div>
      </div>
    </div>
  )
}

const LAT = {
  en: { seq: 'One step at a time', par: 'Streamed and overlapped', first: 'first spoken word', t: 'time →', note: 'Illustrative timing, not to scale: streaming lets the first words play while the answer is still being written.' },
  'zh-Hant': { seq: '一步接一步', par: '串流 + 重疊並行', first: '第一個字響起', t: '時間 →', note: '時序僅作示意，未按比例：有了串流，答案還在生成，第一句話已經播出。' },
  'zh-Hans': { seq: '一步接一步', par: '流式 + 重叠并行', first: '第一个字响起', t: '时间 →', note: '时序仅作示意，未按比例：有了流式输出，答案还在生成，第一句话已经播出。' },
}

/** EduMate: why streaming + a parallel pipeline cuts the wait before the first spoken word. */
export function LatencyTimeline() {
  const { lang } = useLang()
  const l = LAT[lang]
  return (
    <figure className="lat">
      <div className="lat__row">
        <p className="lat__label">{l.seq}</p>
        <div className="lat__track">
          <span className="lat__seg lat__seg--asr" style={{ left: '0%', width: '14%' }}>ASR</span>
          <span className="lat__seg lat__seg--llm" style={{ left: '14%', width: '46%' }}>LLM</span>
          <span className="lat__seg lat__seg--tts" style={{ left: '60%', width: '26%' }}>TTS</span>
          <span className="lat__first" style={{ left: '86%' }}><i /></span>
        </div>
      </div>
      <div className="lat__row">
        <p className="lat__label">{l.par}</p>
        <div className="lat__track lat__track--two">
          <span className="lat__seg lat__seg--asr" style={{ left: '0%', width: '12%' }}>ASR</span>
          <span className="lat__seg lat__seg--llm" style={{ left: '12%', width: '40%' }}>LLM</span>
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="lat__seg lat__seg--tts lat__seg--chunk" style={{ left: `${20 + i * 10}%`, width: '9%' }}>{i === 0 ? 'TTS' : ''}</span>
          ))}
          <span className="lat__first lat__first--fast" style={{ left: '22%' }}><i /></span>
        </div>
      </div>
      <p className="lat__axis"><span className="lat__key"><i />{l.first}</span><span>{l.t}</span></p>
      <figcaption>{l.note}</figcaption>
    </figure>
  )
}

