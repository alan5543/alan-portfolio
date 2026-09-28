import { useLang, type Lang } from '../i18n/lang'
import { refs } from '../data/content'

/** v4 copy: one plain-text dictionary per language. Facts match src/data/content.ts; nothing here is new. */

export type CaseId = 'atlas' | 'stamplx' | 'lalamove' | 'edumate' | 'botornot'
export type Stat = [value: string, label: string]
export type Case = {
  id: CaseId
  lane: 'ai' | 'mobile'
  title: string
  role: string
  line: string
  stats: Stat[]
  summary: string
  built: string[]
  results: Stat[]
  note?: string
  stack: string[]
  links: { label: string; href: string }[]
}
type TimelineItem = { when: string; role: string; org: string; line: string }

export type Copy = {
  meta: { title: string }
  nav: { work: string; experience: string; ask: string; contact: string; skip: string; menu: string }
  ui: { resume: string; resumeAI: string; resumeSoftware: string; pdf: string; toLight: string; toDark: string; languages: string }
  hero: { role: string; tagline: string; place: string; now: string; contact: string }
  work: { h: string; sub: string; open: string; moreH: string; github: string; figLabel: string; demo: string }
  cases: Case[]
  caseUi: { built: string; results: string; stack: string; links: string; close: string; tryIt: string; video: string; play: string; youtube: string }
  exp: { h: string; jobs: TimelineItem[]; eduH: string; edu: TimelineItem[]; skillsH: string }
  ask: {
    h: string; sub: string; placeholder: string; button: string; chips: string[]
    thinking: string; ai: string; instant: string; sources: string
    none: string; routed: string; busy: string; declined: string
  }
  contact: { h: string; sub: string; email: string; copy: string; copied: string; phone: string; linkedin: string; github: string }
  footer: string
}

const ATLAS_SITE = 'https://beever.ai/en/products/beever-atlas'
const ATLAS_DOCS = 'https://docs.beever.ai/atlas'
const GH_ATLAS = 'https://github.com/Beever-AI/beever-atlas'
const PR = refs.find((r) => r.id === 2)?.url ?? 'https://www.prnewswire.com'
const STAMPLX = 'https://www.stamplx.com/en'
const GH_BOT = 'https://github.com/alan5543/BotOrNot'

const en: Copy = {
  meta: { title: 'Alan Yang · AI Engineer' },
  nav: { work: 'Work', experience: 'Experience', ask: 'Ask AI', contact: 'Contact', skip: 'Skip to content', menu: 'Menu' },
  ui: { resume: 'Résumé', resumeAI: 'AI Engineer', resumeSoftware: 'Software (Mobile & Full-Stack)', pdf: 'PDF', toLight: 'Switch to light theme', toDark: 'Switch to dark theme', languages: 'Language' },
  hero: {
    role: 'AI Engineer',
    tagline: 'I build AI products end to end: agent memory, LLM systems, and mobile apps that feel instant.',
    place: 'Toronto · open to remote and relocation',
    now: 'Now: AI Research Engineer at Beever AI and Co-founder & CTO of Stamplx',
    contact: 'Get in touch',
  },
  work: {
    h: 'Selected work',
    sub: 'Five products I built end to end, and what they achieved.',
    open: 'Read the case study',
    moreH: 'More projects',
    github: 'GitHub',
    figLabel: 'Interactive',
    demo: 'Demo video',
  },
  cases: [
    {
      id: 'atlas', lane: 'ai', title: 'Beever Atlas',
      role: 'Lead engineer · Beever AI · 2026–now',
      line: 'Agent memory that turns a team’s chats and documents into a cited wiki, then answers questions from it.',
      stats: [['448', 'GitHub stars'], ['72%', 'accuracy, vs 37% for reranked RAG']],
      summary: 'Teams lose what they decide in chat. Atlas reads chats and documents from 15+ sources and compiles them into a self-updating wiki where every fact keeps its source, so people and AI agents get answers they can check.',
      built: [
        'Led engineering on the open-source repository: 573 of its 677 commits.',
        'A multi-agent Google ADK pipeline that extracts facts and entities into vector (Weaviate), graph (Neo4j) and wiki memory.',
        'Hybrid retrieval that cites every answer and abstains when the evidence is missing, with per-fact access control that mirrors each source’s sharing rules.',
        'An MCP server on the Official MCP Registry, so Claude Code and Cursor can use Atlas as long-term memory.',
      ],
      results: [['72% vs 37%', 'accuracy on BeeverBench, an in-house 92-question eval, against a reranked-RAG baseline'], ['67% vs 10%', 'on multi-hop questions'], ['0', 'permission leaks in adversarial access tests']],
      note: 'Open-sourced in May 2026 through PR Newswire and Yahoo Finance, and showcased at Toronto Tech Week 2026.',
      stack: ['Google ADK', 'LiteLLM', 'Weaviate', 'Neo4j', 'MongoDB', 'Redis', 'MCP'],
      links: [{ label: 'beever.ai', href: ATLAS_SITE }, { label: 'Docs', href: ATLAS_DOCS }, { label: 'GitHub', href: GH_ATLAS }, { label: 'PR Newswire', href: PR }],
    },
    {
      id: 'stamplx', lane: 'mobile', title: 'Stamplx',
      role: 'Co-founder & CTO · 2026–now',
      line: 'Paperless loyalty cards for Hong Kong shops: customer and merchant apps on iOS, Android, iPad and web.',
      stats: [['4 platforms', 'iOS, Android, iPad and web from one codebase'], ['550→43 ms', 'gesture stalls, after profiling']],
      summary: 'Stamplx replaces paper stamp cards for Hong Kong shops. I co-founded it in January 2026 with Matthew as CEO, and I own the whole technical side: architecture, both apps, the backend and the review of every change.',
      built: [
        'Customer and merchant apps for iOS, Android, iPad and web from one React Native (New Architecture) + Expo codebase.',
        'An Apple Wallet–style card deck, profiled frame by frame: gesture stalls went from 550 ms to 43 ms and card-open time from 729 ms to 419 ms.',
        'Fraud-resistant stamping with rotating one-time QR codes, on a multi-tenant PostgreSQL backend with row-level security.',
        'About 3,400 automated tests, built with parallel Claude Code agents under human review.',
      ],
      results: [['550→43 ms', 'gesture stalls in the wallet deck'], ['729→419 ms', 'card-open latency'], ['~3,400', 'automated tests']],
      note: 'Stamplx has launched; the App Store release is coming soon.',
      stack: ['React Native', 'Expo', 'Reanimated', 'TypeScript', 'Bun · Hono', 'PostgreSQL'],
      links: [{ label: 'stamplx.com', href: STAMPLX }],
    },
    {
      id: 'lalamove', lane: 'mobile', title: 'Lalamove Driver',
      role: 'Mobile Software Engineer · Lalamove · 2022–23',
      line: 'The Android app delivery drivers use every day, in 20+ international markets.',
      stats: [['20+', 'markets on Google Play'], ['−30%', 'app crashes after the MVVM refactor']],
      summary: 'Lalamove is an on-demand delivery platform. I developed and maintained its Android Driver app, the tool drivers use to take and complete orders across 20+ international markets.',
      built: [
        'Key features such as the order flow and same-day delivery, which directly improved the drivers’ experience.',
        'An end-to-end ML pipeline that processes real-time sensor data for the “Sticker Camera” driver-validation feature.',
        'The integration of the model’s outputs into the core Kotlin app, working with QA engineers and designers in Agile Scrum.',
        'A Java-to-Kotlin refactor with MVVM and unit tests that cut app crashes by 30% and raised test coverage to 85%.',
      ],
      results: [['20+', 'international markets'], ['−30%', 'app crashes'], ['85%', 'unit-test coverage']],
      stack: ['Kotlin', 'Java', 'Android', 'MVVM', 'Unit testing', 'ML pipeline', 'Sensors'],
      links: [{ label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.lalamove.global.driver.sea' }],
    },
    {
      id: 'edumate', lane: 'ai', title: 'EduMate · 60AI',
      role: 'AI Architect · with 60pins HK · 2025–26',
      line: 'A pocket-sized AI learning device: press one button, ask aloud, hear the answer in Cantonese, Mandarin or English.',
      stats: [['Real time', 'voice replies, latency solved'], ['3', 'languages: Cantonese, Mandarin, English']],
      summary: '60AI is a pocket-sized AI learning device made with 60pins HK for Hong Kong schools. A student presses one button, asks a question aloud, and hears the answer in Cantonese, Mandarin or English, with no phone or VPN needed. I architected the voice AI behind it, EduMate.',
      built: [
        'A pluggable voice pipeline: speech recognition, the LLM and text-to-speech each swap by configuration. Today it runs SenseVoice, GLM and MiniMax.',
        'The biggest milestone: solving latency. A voice reply only feels natural if it starts soon after the student stops speaking, so the LLM streams its answer into text-to-speech while it is still writing, the stages overlap as a parallel pipeline, each stage uses a fast model, and the server and network are tuned.',
        'Textbook RAG and MCP tools, so answers follow the course material and the agent can act during a lesson.',
      ],
      results: [['Real time', 'latency solved: replies start while the answer is still being written'], ['Pluggable', 'SenseVoice · GLM · MiniMax today, swappable by config'], ['Deployed', 'in Hong Kong secondary schools']],
      stack: ['SenseVoice (ASR)', 'GLM (LLM)', 'MiniMax (TTS)', 'xiaozhi-esp32-server', 'ESP32', 'WebSocket', 'MCP', 'RAG'],
      links: [{ label: '60pins · 60AI', href: 'https://60pins.com/en/product/60gpt-%e4%ba%ba%e5%b7%a5%e6%99%ba%e8%83%bd/' }],
    },
    {
      id: 'botornot', lane: 'ai', title: 'BotOrNot',
      role: 'Research Assistant · McGill University · 2024–25',
      line: 'Can a small model write posts that GPT-4o’s bot detector believes a human wrote?',
      stats: [['4%→34%', 'posts GPT-4o judged human'], ['3.8B', 'parameters (Phi-3.5-mini)']],
      summary: 'A research project on how easily an LLM-based bot detector can be fooled. I led it as a Research Assistant at McGill and presented it at Mila.',
      built: [
        'Fine-tuned Phi-3.5-mini (3.8B) on a small set of quality tweets, then on a broad set.',
        'Added retrieval from Wikipedia and news, and a lexical post-processing filter.',
        'Measured every step with GPT-4o as the judge.',
      ],
      results: [['4% → 34%', 'share of generated posts that GPT-4o judged human'], ['Mila', 'where the work was presented']],
      stack: ['Phi-3.5-mini', 'Fine-tuning', 'RAG', 'Hugging Face', 'GPT-4o as judge'],
      links: [{ label: 'GitHub', href: GH_BOT }],
    },
  ],
  caseUi: { built: 'What I built', results: 'Results', stack: 'Stack', links: 'Links', close: 'Close', tryIt: 'Try it', video: 'Product video', play: 'Play video', youtube: 'Watch on YouTube' },
  exp: {
    h: 'Experience',
    jobs: [
      { when: '2026 – now', role: 'AI Research Engineer', org: 'Beever AI', line: 'Lead engineer on Beever Atlas, the open-source agent memory platform.' },
      { when: '2026 – now', role: 'Co-founder & CTO', org: 'Stamplx', line: 'Own the whole stack: both apps, the backend, architecture and code review.' },
      { when: '2024 – 2025', role: 'Research Assistant', org: 'McGill University', line: 'Led BotOrNot; built McGill UAsk, a Slack-style course platform.' },
      { when: '2022 – 2023', role: 'Mobile Software Engineer', org: 'Lalamove', line: 'Android Driver app in 20+ markets; led the Java-to-Kotlin refactor that cut crashes by 30%.' },
      { when: '2021 – 2022', role: 'Machine Learning Engineer', org: 'Solos', line: 'Built the Solos AirGo smart-glasses app (Swift, Kotlin, Bluetooth LE) and a CNN that recognises motion from IMU sensor data; led a team of four to the CES 2022 demo.' },
    ],
    eduH: 'Education',
    edu: [
      { when: '2023 – 2025', role: 'M.Sc. Computer Science', org: 'McGill University', line: 'GPA 3.92 / 4.0' },
      { when: '2018 – 2022', role: 'B.Eng. Information Engineering', org: 'City University of Hong Kong', line: 'First Class Honours, ranked 2nd of 80' },
    ],
    skillsH: 'Toolbox',
  },
  ask: {
    h: 'Ask my AI about me',
    sub: 'It answers only from facts on this site, shows its sources, and says so when it doesn’t know.',
    placeholder: 'Ask anything about Alan…',
    button: 'Ask',
    chips: ['Why hire Alan?', 'What is he building?', 'Has he shipped mobile apps?', 'How well does Atlas work?', 'Is he open to remote work?', 'What are his salary expectations?'],
    thinking: 'Writing an answer from the sources…',
    ai: 'AI answer, grounded in the sources below',
    instant: 'From the sources',
    sources: 'Sources',
    none: 'Nothing on this site answers that, so it won’t guess. Ask Alan directly.',
    routed: 'Work authorization, availability and compensation are best discussed directly. Please get in touch.',
    busy: 'The AI is busy right now, so this is the answer straight from the sources.',
    declined: 'No single source answers this directly; these are the closest facts.',
  },
  contact: {
    h: 'Let’s talk',
    sub: 'Hiring for an AI or mobile role, or building something with agents? I usually reply within a day.',
    email: 'Email me', copy: 'Copy', copied: 'Copied', phone: 'Phone', linkedin: 'LinkedIn', github: 'GitHub',
  },
  footer: 'Built by Alan with React, three.js and Cloudflare Workers AI.',
}

const zhHant: Copy = {
  meta: { title: 'Alan Yang · AI 工程師' },
  nav: { work: '作品', experience: '經歷', ask: '問 AI', contact: '聯絡', skip: '跳至內容', menu: '選單' },
  ui: { resume: '履歷', resumeAI: 'AI 工程師', resumeSoftware: '軟件工程師（手機應用及全棧）', pdf: 'PDF', toLight: '切換至淺色主題', toDark: '切換至深色主題', languages: '語言' },
  hero: {
    role: 'AI 工程師',
    tagline: '從構思到上線，我一手包辦 AI 產品：智能體記憶、LLM 系統，以及即點即應的手機應用。',
    place: '多倫多 · 可遠程工作，亦願意遷居',
    now: '現任 Beever AI 的 AI 研究工程師，同時是 Stamplx 聯合創辦人兼技術總監',
    contact: '聯絡我',
  },
  work: {
    h: '精選作品',
    sub: '五個由我一手打造的產品，以及它們交出的成績。',
    open: '閱讀案例',
    moreH: '其他項目',
    github: 'GitHub',
    figLabel: '互動示範',
    demo: '示範影片',
  },
  cases: [
    {
      id: 'atlas', lane: 'ai', title: 'Beever Atlas',
      role: '工程負責人 · Beever AI · 2026 年至今',
      line: '智能體記憶平台：把團隊的聊天與文件整理成條條有出處的維基，再據此作答。',
      stats: [['448', 'GitHub 星標'], ['72%', '準確率（重排序 RAG 僅 37%）']],
      summary: '團隊在聊天中拍板的事，往往轉眼就找不回來。Atlas 從 15 個以上來源讀取聊天記錄與文件，彙編成自動更新的維基，每項事實都附上出處，讓人和 AI 智能體得到的答案都經得起查證。',
      built: [
        '主導開源代碼庫的工程開發：677 次提交中，573 次出自我手。',
        '以 Google ADK 構建多智能體管線，從資料中抽取事實與實體，分別寫入向量（Weaviate）、圖譜（Neo4j）及維基三種記憶。',
        '混合檢索：每個答案都附出處，證據不足時寧可不答；存取權限細至每項事實，並沿用各來源的共享規則。',
        'MCP 伺服器已登上官方 MCP Registry，Claude Code 與 Cursor 可直接把 Atlas 當作長期記憶。',
      ],
      results: [['72% vs 37%', 'BeeverBench 內部評測（92 題）準確率，對比重排序 RAG 基線'], ['67% vs 10%', '多跳問題準確率'], ['0', '對抗式存取測試中的權限洩漏']],
      note: '2026 年 5 月經 PR Newswire 及 Yahoo Finance 宣布開源，並於 2026 多倫多科技週（Toronto Tech Week）亮相。',
      stack: ['Google ADK', 'LiteLLM', 'Weaviate', 'Neo4j', 'MongoDB', 'Redis', 'MCP'],
      links: [{ label: 'beever.ai', href: ATLAS_SITE }, { label: '技術文件', href: ATLAS_DOCS }, { label: 'GitHub', href: GH_ATLAS }, { label: 'PR Newswire', href: PR }],
    },
    {
      id: 'stamplx', lane: 'mobile', title: 'Stamplx',
      role: '聯合創辦人兼技術總監 · 2026 年至今',
      line: '香港小店的無紙化集印卡：顧客與商戶兩款應用，橫跨 iOS、Android、iPad 及網頁。',
      stats: [['4 個平台', 'iOS、Android、iPad、網頁，同一套代碼'], ['550→43 ms', '性能分析後的手勢卡頓']],
      summary: 'Stamplx 讓香港小店告別紙質集印卡。我在 2026 年 1 月與 Matthew（CEO）共同創辦 Stamplx，技術全由我負責：架構、兩款應用、後端，以及每一項改動的審查。',
      built: [
        '顧客端與商戶端應用共用一套 React Native（New Architecture）+ Expo 代碼庫，同時覆蓋 iOS、Android、iPad 及網頁。',
        '仿 Apple Wallet 的卡片堆疊，逐幀做性能分析：手勢卡頓由 550 ms 降至 43 ms，開卡時間由 729 ms 縮短至 419 ms。',
        '蓋章以輪換的一次性 QR 碼防作弊；後端採用多租戶 PostgreSQL，並啟用行級安全。',
        '約 3,400 項自動化測試，由多個 Claude Code 智能體並行編寫，並經人工審查。',
      ],
      results: [['550→43 ms', '錢包卡組的手勢卡頓'], ['729→419 ms', '開卡延遲'], ['約 3,400 項', '自動化測試']],
      note: 'Stamplx 已正式推出，App Store 版即將上架。',
      stack: ['React Native', 'Expo', 'Reanimated', 'TypeScript', 'Bun · Hono', 'PostgreSQL'],
      links: [{ label: 'stamplx.com', href: STAMPLX }],
    },
    {
      id: 'lalamove', lane: 'mobile', title: 'Lalamove Driver',
      role: '手機軟件工程師 · Lalamove · 2022–23 年',
      line: '20 多個國際市場的送貨司機，每天都在用的 Android 應用。',
      stats: [['20+', '個市場上架 Google Play'], ['−30%', '應用崩潰（MVVM 重構後）']],
      summary: 'Lalamove 是即時送貨平台。我負責開發和維護其 Android 司機應用：20 多個國際市場的司機，都靠它接單和完成訂單。',
      built: [
        '開發訂單流程、即日送達等核心功能，直接提升司機的使用體驗。',
        '為「Sticker Camera」司機驗證功能搭建端到端機器學習管線，處理即時感測器數據。',
        '在敏捷 Scrum 中與 QA 工程師及設計師緊密協作，把模型輸出整合進核心 Kotlin 應用。',
        '將應用由 Java 重構為 Kotlin，並引入 MVVM 與單元測試：崩潰減少 30%，測試覆蓋率升至 85%。',
      ],
      results: [['20+', '個國際市場'], ['−30%', '應用崩潰'], ['85%', '單元測試覆蓋率']],
      stack: ['Kotlin', 'Java', 'Android', 'MVVM', '單元測試', '機器學習管線', '感測器'],
      links: [{ label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.lalamove.global.driver.sea' }],
    },
    {
      id: 'edumate', lane: 'ai', title: 'EduMate · 60AI',
      role: 'AI 架構師 · 與 60pins HK 合作 · 2025–26 年',
      line: '口袋大小的 AI 學習機：按下按鈕、開口一問，就能聽到粵語、普通話或英語的解答。',
      stats: [['即時', '語音回覆，延遲問題已攻克'], ['3', '種語言：粵語、普通話、英語']],
      summary: '60AI 是我們與 60pins HK 為香港學校打造的袖珍 AI 學習機。學生按一下按鈕、開口提問，就能聽到粵語、普通話或英語的回答，無需手機，也無需 VPN。它背後的語音 AI——EduMate，由我負責架構設計。',
      built: [
        '可插拔的語音管線：語音識別、LLM、語音合成三個環節，改一下設定即可替換，目前採用 SenseVoice、GLM 及 MiniMax。',
        '最大的里程碑，是攻克延遲。學生話音剛落，回答就要響起，對話才自然。為此，LLM 邊生成邊把答案串流給語音合成；各環節重疊成並行流水線；每個環節都選用快速模型；伺服器與網絡也經過調校。',
        '課本 RAG 與 MCP 工具：回答緊扣課程內容，智能體也能在課堂上直接執行操作。',
      ],
      results: [['即時', '攻克延遲：答案邊生成，語音邊播出'], ['可插拔', '現用 SenseVoice · GLM · MiniMax，改設定即可替換'], ['已部署', '香港中學課堂']],
      stack: ['SenseVoice（ASR）', 'GLM（LLM）', 'MiniMax（TTS）', 'xiaozhi-esp32-server', 'ESP32', 'WebSocket', 'MCP', 'RAG'],
      links: [{ label: '60pins · 60AI', href: 'https://60pins.com/en/product/60gpt-%e4%ba%ba%e5%b7%a5%e6%99%ba%e8%83%bd/' }],
    },
    {
      id: 'botornot', lane: 'ai', title: 'BotOrNot',
      role: '研究助理 · 麥基爾大學 · 2024–25 年',
      line: '小模型寫的貼文，能騙過 GPT-4o 的機器人偵測器，讓它以為出自真人嗎？',
      stats: [['4%→34%', '貼文被 GPT-4o 判為真人所寫'], ['3.8B', '參數量（Phi-3.5-mini）']],
      summary: '以 LLM 為基礎的機器人偵測器，到底有多容易被騙過？這是我在麥基爾大學擔任研究助理時主導的研究，成果已在 Mila 發表。',
      built: [
        '先用一小批優質推文、再用更廣泛的推文，分兩輪微調 Phi-3.5-mini（3.8B）。',
        '接入維基百科與新聞檢索，再加上詞彙層面的後處理過濾。',
        '每一步都由 GPT-4o 擔任評審，量化成效。',
      ],
      results: [['4% → 34%', '生成貼文被 GPT-4o 判為真人所寫的比例'], ['Mila', '成果發表地']],
      stack: ['Phi-3.5-mini', '微調', 'RAG', 'Hugging Face', 'GPT-4o 評審'],
      links: [{ label: 'GitHub', href: GH_BOT }],
    },
  ],
  caseUi: { built: '我做了什麼', results: '成果', stack: '技術棧', links: '連結', close: '關閉', tryIt: '動手試試', video: '產品影片', play: '播放影片', youtube: '在 YouTube 觀看' },
  exp: {
    h: '經歷',
    jobs: [
      { when: '2026 – 現在', role: 'AI 研究工程師', org: 'Beever AI', line: '領導開源智能體記憶平台 Beever Atlas 的工程開發。' },
      { when: '2026 – 現在', role: '聯合創辦人兼技術總監', org: 'Stamplx', line: '一手包辦全部技術：兩款應用、後端、架構及代碼審查。' },
      { when: '2024 – 2025', role: '研究助理', org: '麥基爾大學', line: '主導 BotOrNot 研究；開發 Slack 風格課程平台 McGill UAsk。' },
      { when: '2022 – 2023', role: '手機軟件工程師', org: 'Lalamove', line: '開發覆蓋 20 多個市場的 Android 司機應用；主導由 Java 到 Kotlin 的重構，崩潰減少 30%。' },
      { when: '2021 – 2022', role: '機器學習工程師', org: 'Solos', line: '開發整個 Solos AirGo 智能眼鏡應用（Swift、Kotlin、低功耗藍牙），並以 IMU 感測器數據訓練 CNN 動作識別模型；帶領四人團隊完成 CES 2022 展示。' },
    ],
    eduH: '學歷',
    edu: [
      { when: '2023 – 2025', role: '計算機科學碩士', org: '麥基爾大學', line: 'GPA 3.92 / 4.0' },
      { when: '2018 – 2022', role: '資訊工程學士', org: '香港城市大學', line: '一級榮譽，80 人中排名第 2' },
    ],
    skillsH: '工具箱',
  },
  ask: {
    h: '想了解我？直接問我的 AI',
    sub: '它只根據本站的資料作答，並附上出處；不知道的，就老實說不知道。',
    placeholder: '關於 Alan，想問什麼都可以…',
    button: '提問',
    chips: ['為什麼要聘請他？', '他正在開發什麼？', '他推出過手機應用嗎？', 'Atlas 實際效果如何？', '他接受遠程工作嗎？', '他的期望薪酬是多少？'],
    thinking: '正在根據資料整理回答…',
    ai: '由 AI 根據下列來源作答',
    instant: '直接摘自來源',
    sources: '資料來源',
    none: '本站資料答不了這個問題，AI 不會亂猜。歡迎直接問 Alan。',
    routed: '工作許可、到職時間和薪酬，還是直接聊最好，歡迎聯絡我。',
    busy: 'AI 正忙，先為你列出來源中的原文答案。',
    declined: '沒有單一來源能直接回答，以下是最接近的事實。',
  },
  contact: {
    h: '一起聊聊',
    sub: '正在招聘 AI 或手機應用人才，或者正用智能體打造產品？歡迎來信，我通常一天內回覆。',
    email: '寫信給我', copy: '複製', copied: '已複製', phone: '電話', linkedin: 'LinkedIn', github: 'GitHub',
  },
  footer: '由 Alan 親手打造，使用 React、three.js 與 Cloudflare Workers AI。',
}

const zhHans: Copy = {
  meta: { title: 'Alan Yang · AI 工程师' },
  nav: { work: '作品', experience: '经历', ask: '问 AI', contact: '联系', skip: '跳到正文', menu: '菜单' },
  ui: { resume: '简历', resumeAI: 'AI 工程师', resumeSoftware: '软件工程师（移动端与全栈）', pdf: 'PDF', toLight: '切换至浅色主题', toDark: '切换至深色主题', languages: '语言' },
  hero: {
    role: 'AI 工程师',
    tagline: '从构思到上线，我一手包办 AI 产品：智能体记忆、LLM 系统，以及丝滑即时的移动应用。',
    place: '多伦多 · 可远程办公，也接受异地入职',
    now: '现任 Beever AI 的 AI 研究工程师，同时是 Stamplx 联合创始人兼 CTO',
    contact: '联系我',
  },
  work: {
    h: '精选作品',
    sub: '五个由我一手打造的产品，以及它们交出的成绩。',
    open: '查看完整案例',
    moreH: '其他项目',
    github: 'GitHub',
    figLabel: '交互演示',
    demo: '演示视频',
  },
  cases: [
    {
      id: 'atlas', lane: 'ai', title: 'Beever Atlas',
      role: '工程负责人 · Beever AI · 2026 年至今',
      line: '智能体记忆平台：把团队的聊天与文档整理成条条有出处的维基，再据此作答。',
      stats: [['448', 'GitHub 星标'], ['72%', '准确率（重排序 RAG 仅 37%）']],
      summary: '团队在聊天里拍板的事，往往转眼就找不回来。Atlas 从 15 个以上来源读取聊天记录与文档，汇编成自动更新的维基，每条事实都附上出处，让人和 AI 智能体得到的答案都经得起查证。',
      built: [
        '主导开源代码仓库的研发：677 次提交中，573 次出自我手。',
        '基于 Google ADK 搭建多智能体流水线，从资料中抽取事实与实体，分别写入向量（Weaviate）、图谱（Neo4j）和维基三种记忆。',
        '混合检索：每个回答都附出处，证据不足时宁可不答；访问权限细化到每条事实，并沿用各来源的共享规则。',
        'MCP 服务器已上架官方 MCP Registry，Claude Code 与 Cursor 可直接把 Atlas 当作长期记忆。',
      ],
      results: [['72% vs 37%', 'BeeverBench 内部评测（92 题）准确率，对比重排序 RAG 基线'], ['67% vs 10%', '多跳问题准确率'], ['0', '对抗式访问测试中的权限泄露']],
      note: '2026 年 5 月通过 PR Newswire 及 Yahoo Finance 宣布开源，并在 2026 多伦多科技周（Toronto Tech Week）亮相。',
      stack: ['Google ADK', 'LiteLLM', 'Weaviate', 'Neo4j', 'MongoDB', 'Redis', 'MCP'],
      links: [{ label: 'beever.ai', href: ATLAS_SITE }, { label: '技术文档', href: ATLAS_DOCS }, { label: 'GitHub', href: GH_ATLAS }, { label: 'PR Newswire', href: PR }],
    },
    {
      id: 'stamplx', lane: 'mobile', title: 'Stamplx',
      role: '联合创始人兼 CTO · 2026 年至今',
      line: '为香港小店打造的无纸化集章卡：顾客端和商户端两款应用，覆盖 iOS、Android、iPad 和网页。',
      stats: [['4 个平台', 'iOS、Android、iPad、网页，同一套代码'], ['550→43 ms', '性能分析后的手势卡顿']],
      summary: 'Stamplx 让香港小店告别纸质集章卡。我于 2026 年 1 月与 Matthew（CEO）共同创立 Stamplx，技术全由我负责：架构、两款应用、后端，以及每一次代码改动的审查。',
      built: [
        '顾客端与商户端应用共用一套 React Native（New Architecture）+ Expo 代码库，同时覆盖 iOS、Android、iPad 和网页。',
        '仿 Apple Wallet 的卡片堆叠，逐帧做性能分析：手势卡顿从 550 ms 降至 43 ms，开卡时间从 729 ms 缩短至 419 ms。',
        '盖章采用轮换的一次性二维码防作弊；后端为多租户 PostgreSQL，并启用行级安全。',
        '约 3,400 项自动化测试，由多个 Claude Code 智能体并行编写，并经人工审查。',
      ],
      results: [['550→43 ms', '钱包卡组的手势卡顿'], ['729→419 ms', '开卡延迟'], ['约 3,400 项', '自动化测试']],
      note: 'Stamplx 已正式上线，App Store 版即将上架。',
      stack: ['React Native', 'Expo', 'Reanimated', 'TypeScript', 'Bun · Hono', 'PostgreSQL'],
      links: [{ label: 'stamplx.com', href: STAMPLX }],
    },
    {
      id: 'lalamove', lane: 'mobile', title: 'Lalamove Driver',
      role: '移动端开发工程师 · Lalamove · 2022–23 年',
      line: '20 多个国际市场的送货司机，每天都在用的 Android 应用。',
      stats: [['20+', '个市场上架 Google Play'], ['−30%', '应用崩溃（MVVM 重构后）']],
      summary: 'Lalamove 是即时送货平台。我负责开发和维护其 Android 司机端应用：20 多个国际市场的司机，都靠它接单和完成订单。',
      built: [
        '开发订单流程、当日达等核心功能，直接提升司机的使用体验。',
        '为“Sticker Camera”司机验证功能搭建端到端机器学习管线，处理实时传感器数据。',
        '在敏捷 Scrum 中与 QA 工程师及设计师紧密协作，把模型输出集成进核心 Kotlin 应用。',
        '将应用从 Java 重构为 Kotlin，并引入 MVVM 与单元测试：崩溃减少 30%，测试覆盖率升至 85%。',
      ],
      results: [['20+', '个国际市场'], ['−30%', '应用崩溃'], ['85%', '单元测试覆盖率']],
      stack: ['Kotlin', 'Java', 'Android', 'MVVM', '单元测试', '机器学习管线', '传感器'],
      links: [{ label: 'Google Play', href: 'https://play.google.com/store/apps/details?id=com.lalamove.global.driver.sea' }],
    },
    {
      id: 'edumate', lane: 'ai', title: 'EduMate · 60AI',
      role: 'AI 架构师 · 与 60pins HK 合作 · 2025–26 年',
      line: '口袋大小的 AI 学习机：按下按钮、开口一问，就能听到粤语、普通话或英语的解答。',
      stats: [['实时', '语音回复，延迟问题已攻克'], ['3', '种语言：粤语、普通话、英语']],
      summary: '60AI 是我们与 60pins HK 为香港学校打造的袖珍 AI 学习机。学生按一下按钮、开口提问，就能听到粤语、普通话或英语的回答，不需要手机，也不需要 VPN。它背后的语音 AI——EduMate，由我负责架构设计。',
      built: [
        '可插拔的语音管线：语音识别、LLM、语音合成三个环节，改一下配置即可替换，目前采用 SenseVoice、GLM 和 MiniMax。',
        '最大的里程碑，是攻克延迟。学生话音刚落，回答就要响起，对话才自然。为此，LLM 边生成边把答案流式传给语音合成；各环节重叠成并行流水线；每个环节都选用快速模型；服务器与网络也经过调优。',
        '课本 RAG 与 MCP 工具：回答紧扣课程内容，智能体也能在课堂上直接执行操作。',
      ],
      results: [['实时', '攻克延迟：答案边生成，语音边播出'], ['可插拔', '现用 SenseVoice · GLM · MiniMax，改配置即可替换'], ['已部署', '香港中学课堂']],
      stack: ['SenseVoice（ASR）', 'GLM（LLM）', 'MiniMax（TTS）', 'xiaozhi-esp32-server', 'ESP32', 'WebSocket', 'MCP', 'RAG'],
      links: [{ label: '60pins · 60AI', href: 'https://60pins.com/en/product/60gpt-%e4%ba%ba%e5%b7%a5%e6%99%ba%e8%83%bd/' }],
    },
    {
      id: 'botornot', lane: 'ai', title: 'BotOrNot',
      role: '研究助理 · 麦吉尔大学 · 2024–25 年',
      line: '小模型写的帖子，能骗过 GPT-4o 的机器人检测器，让它以为出自真人吗？',
      stats: [['4%→34%', '帖子被 GPT-4o 判为真人所写'], ['3.8B', '参数量（Phi-3.5-mini）']],
      summary: '基于 LLM 的机器人检测器，到底有多容易被骗过？这是我在麦吉尔大学担任研究助理时主导的研究，成果已在 Mila 发表。',
      built: [
        '先用一小批优质推文、再用更广泛的推文，分两轮微调 Phi-3.5-mini（3.8B）。',
        '接入维基百科与新闻检索，再加上词汇层面的后处理过滤。',
        '每一步都由 GPT-4o 担任评审，量化效果。',
      ],
      results: [['4% → 34%', '生成帖子被 GPT-4o 判为真人所写的比例'], ['Mila', '成果发表地']],
      stack: ['Phi-3.5-mini', '微调', 'RAG', 'Hugging Face', 'GPT-4o 评审'],
      links: [{ label: 'GitHub', href: GH_BOT }],
    },
  ],
  caseUi: { built: '我做了什么', results: '成果', stack: '技术栈', links: '链接', close: '关闭', tryIt: '动手试试', video: '产品视频', play: '播放视频', youtube: '在 YouTube 观看' },
  exp: {
    h: '经历',
    jobs: [
      { when: '2026 – 现在', role: 'AI 研究工程师', org: 'Beever AI', line: '领导开源智能体记忆平台 Beever Atlas 的研发。' },
      { when: '2026 – 现在', role: '联合创始人兼 CTO', org: 'Stamplx', line: '一手包办全部技术：两款应用、后端、架构及代码审查。' },
      { when: '2024 – 2025', role: '研究助理', org: '麦吉尔大学', line: '主导 BotOrNot 研究；开发 Slack 风格课程平台 McGill UAsk。' },
      { when: '2022 – 2023', role: '移动端开发工程师', org: 'Lalamove', line: '开发覆盖 20 多个市场的 Android 司机端应用；主导从 Java 到 Kotlin 的重构，崩溃减少 30%。' },
      { when: '2021 – 2022', role: '机器学习工程师', org: 'Solos', line: '开发整个 Solos AirGo 智能眼镜应用（Swift、Kotlin、低功耗蓝牙），并用 IMU 传感器数据训练 CNN 动作识别模型；带领四人团队完成 CES 2022 演示。' },
    ],
    eduH: '教育背景',
    edu: [
      { when: '2023 – 2025', role: '计算机科学硕士', org: '麦吉尔大学', line: 'GPA 3.92 / 4.0' },
      { when: '2018 – 2022', role: '信息工程学士', org: '香港城市大学', line: '一等荣誉，80 人中排名第 2' },
    ],
    skillsH: '工具箱',
  },
  ask: {
    h: '想了解我？直接问我的 AI',
    sub: '它只根据本站的资料作答，并附上出处；不知道的，就老实说不知道。',
    placeholder: '关于 Alan，想问什么都可以…',
    button: '提问',
    chips: ['为什么要聘请他？', '他正在开发什么？', '他上线过移动应用吗？', 'Atlas 实际效果如何？', '他接受远程办公吗？', '他的期望薪资是多少？'],
    thinking: '正在根据资料整理回答…',
    ai: '由 AI 根据下列来源作答',
    instant: '直接摘自来源',
    sources: '资料来源',
    none: '本站资料答不了这个问题，AI 不会乱猜。欢迎直接问 Alan。',
    routed: '工作许可、到岗时间和薪资，还是直接聊最好，欢迎联系我。',
    busy: 'AI 正忙，先为你列出来源中的原文答案。',
    declined: '没有单一来源能直接回答，以下是最接近的事实。',
  },
  contact: {
    h: '一起聊聊',
    sub: '正在招聘 AI 或移动端人才，或者正用智能体打造产品？欢迎来信，我通常一天内回复。',
    email: '给我发邮件', copy: '复制', copied: '已复制', phone: '电话', linkedin: 'LinkedIn', github: 'GitHub',
  },
  footer: '由 Alan 亲手打造，使用 React、three.js 与 Cloudflare Workers AI。',
}

export const COPY: Record<Lang, Copy> = { en, 'zh-Hant': zhHant, 'zh-Hans': zhHans }

export function useC(): Copy {
  const { lang } = useLang()
  return COPY[lang]
}
