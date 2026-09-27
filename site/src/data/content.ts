/**
 * Single source of truth for every claim on the page.
 * Rule: nothing renders that is not here, and nothing here lacks a source.
 * In-house / unpublished sources are labelled as such (see PRODUCT.md "Honest status").
 */

export type Ref = {
  id: number
  title: string
  publisher: string
  url?: string
  date?: string
  note?: string
}

export const refs: Ref[] = [
  { id: 1, title: 'Beever-AI/beever-atlas: LLM-first wiki knowledge base', publisher: 'GitHub', url: 'https://github.com/Beever-AI/beever-atlas', date: 'Retrieved 27 September 2026', note: '448 stars, 52 forks; top contributor alan5543' },
  { id: 2, title: "Hong Kong's Votee AI and Toronto's Beever AI Open-Source Beever Atlas", publisher: 'PR Newswire', url: 'https://www.prnewswire.com/news-releases/hong-kongs-votee-ai-and-torontos-beever-ai-open-source-beever-atlas--turns-your-telegram-discord-mattermost-microsoft-teams-and-slack-chats-into-a-living-wiki-302766908.html', date: '8 May 2026' },
  { id: 3, title: 'Votee AI and Beever AI open-source Beever Atlas (syndicated)', publisher: 'Yahoo Finance', url: 'https://finance.yahoo.com/sectors/technology/articles/hong-kongs-votee-ai-torontos-141300758.html', date: 'May 2026' },
  { id: 4, title: 'Beever Atlas coverage', publisher: 'Taiwan News', url: 'https://www.taiwannews.com.tw/news/6358497', date: '8 May 2026' },
  { id: 5, title: 'io.github.Beever-AI/beever-atlas', publisher: 'Official MCP Registry', url: 'https://registry.modelcontextprotocol.io/v0/servers?search=beever-atlas', date: 'June 2026' },
  { id: 6, title: 'BeeverBench: QA, memory and wiki benchmark report', publisher: 'Beever AI (internal, unpublished)', date: '21 July 2026', note: 'In-house eval: 92 questions, 8 categories, 800-message synthetic corpus' },
  { id: 7, title: 'Permission-leak benchmark (API, facts, graph, wiki, MCP surfaces)', publisher: 'Beever AI (internal, unpublished)', date: 'September 2026' },
  { id: 8, title: 'Stamplx: paperless loyalty for Hong Kong shops', publisher: 'stamplx.com', url: 'https://www.stamplx.com/en', date: 'Retrieved 27 September 2026' },
  { id: 9, title: 'Wallet deck physics and measuring gesture smoothness', publisher: 'Stamplx engineering notes (internal)', date: 'September 2026', note: 'Frame-timing analysis on Release builds' },
  { id: 10, title: 'alan5543/BotOrNot', publisher: 'GitHub', url: 'https://github.com/alan5543/BotOrNot' },
  { id: 11, title: 'alan5543/mcgill-cs-chat (McGill UAsk)', publisher: 'GitHub', url: 'https://github.com/alan5543/mcgill-cs-chat' },
  { id: 12, title: 'Lalamove Driver', publisher: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.lalamove.global.driver.sea' },
  { id: 13, title: 'Solos AirGo', publisher: 'Google Play', url: 'https://play.google.com/store/apps/details?id=hk.com.solos.airgo' },
  { id: 14, title: 'alan5543/TelegramTravelAgent', publisher: 'GitHub', url: 'https://github.com/alan5543/TelegramTravelAgent' },
  { id: 15, title: 'alan5543/Grocery-Share-App', publisher: 'GitHub', url: 'https://github.com/alan5543/Grocery-Share-App' },
  { id: 16, title: 'alan5543/phi-2-tuning (FLAN-Phi-2)', publisher: 'GitHub', url: 'https://github.com/alan5543/phi-2-tuning' },
  { id: 17, title: 'Master of Science in Computer Science', publisher: 'McGill University', url: 'https://www.cs.mcgill.ca/academic/graduate/masters/' },
  { id: 18, title: 'Bachelor of Engineering in Information Engineering', publisher: 'City University of Hong Kong', url: 'https://www.ee.cityu.edu.hk/' },
  { id: 19, title: '8th HK Innovation & Entrepreneurship Competition: prize list', publisher: 'HK Challenge+', url: 'https://www.hkchallengeplus.com/en/prize-list-and-review/2022-%e7%ac%ac8%e5%b1%86/' },
  { id: 20, title: 'Alan Yang', publisher: 'LinkedIn', url: 'https://linkedin.com/in/alanyang514' },
  { id: 21, title: 'alan5543', publisher: 'GitHub', url: 'https://github.com/alan5543' },
]

export const contact = {
  email: 'kai.y.yang@mail.mcgill.ca',
  github: 'https://github.com/alan5543',
  linkedin: 'https://linkedin.com/in/alanyang514',
  location: 'Toronto, Ontario',
  resumeSoftware: 'resume/Alan_Yang_Resume_Software.pdf',
  resumeAI: 'resume/Alan_Yang_Resume_AI.pdf',
}

/** Entities power hover previews, the knowledge graph and Ask Atlas. */
export type EntityKind = 'person' | 'org' | 'project' | 'tech' | 'place' | 'school'
export type Entity = {
  id: string
  name: string
  kind: EntityKind
  summary: string
  /** section anchor id the entity lives in */
  anchor?: string
  stat?: string
  image?: string
  url?: string
  /** a page Atlas knows about but has not compiled yet (renders as a red link) */
  missing?: boolean
}

export const entities: Entity[] = [
  { id: 'alan', name: 'Alan Yang', kind: 'person', summary: 'AI research engineer and mobile engineer based in Toronto.', anchor: 'top', image: 'img/alan.webp' },
  { id: 'beever-ai', name: 'Beever AI', kind: 'org', summary: "Votee AI's Toronto research lab. Alan has been an AI Research Engineer there since February 2026.", anchor: 'beever-ai', image: 'img/beever-logo.webp' },
  { id: 'votee', name: 'Votee AI', kind: 'org', summary: 'Hong Kong AI company with operations in Toronto, Ho Chi Minh City and Kuala Lumpur. Parent of Beever AI.', anchor: 'beever-ai' },
  { id: 'atlas', name: 'Beever Atlas', kind: 'project', summary: 'Open-source agent memory platform that distils team chats and documents into a cited, self-updating wiki.', anchor: 'beever-ai', stat: '448 GitHub stars', image: 'img/atlas-wiki.webp', url: 'https://github.com/Beever-AI/beever-atlas' },
  { id: 'beeverbench', name: 'BeeverBench', kind: 'project', summary: 'In-house 92-question evaluation of memory and wiki QA. Atlas scored 72% vs 37% for a reranked-RAG baseline.', anchor: 'fig-beeverbench', stat: '72% vs 37%' },
  { id: 'stamplx', name: 'Stamplx', kind: 'org', summary: 'Paperless loyalty platform for Hong Kong small businesses. Alan co-founded it and is CTO and sole engineer.', anchor: 'stamplx', stat: 'Launch-ready beta', image: 'img/stamplx-shot-stamp-card.webp', url: 'https://www.stamplx.com/en' },
  { id: 'stamplx-appstore', name: 'Stamplx on the App Store', kind: 'project', summary: 'Not yet published. The apps are a launch-ready beta used in merchant and investor pitches.', missing: true },
  { id: 'mcgill', name: 'McGill University', kind: 'school', summary: 'M.Sc. in Computer Science (GPA 3.92/4.0), 2023–2025, then Research Assistant.', anchor: 'mcgill' },
  { id: 'botornot', name: 'BotOrNot', kind: 'project', summary: 'Red-teaming study: a fine-tuned 3.8B model raised GPT-4o bot-detector evasion from 4% to 34%.', anchor: 'mcgill', stat: '4% → 34%', image: 'img/botornot.webp', url: 'https://github.com/alan5543/BotOrNot' },
  { id: 'uask', name: 'McGill UAsk', kind: 'project', summary: 'Slack-style course platform for professors, TAs and students, with an agentic RAG assistant.', anchor: 'mcgill', image: 'img/uask.webp', url: 'https://github.com/alan5543/mcgill-cs-chat' },
  { id: 'lalamove', name: 'Lalamove', kind: 'org', summary: 'Delivery platform in 20+ markets. Alan was a Mobile Software Engineer on the Android Driver app (2022–2023).', anchor: 'lalamove', stat: 'Crash rate −30%' },
  { id: 'solos', name: 'Solos', kind: 'org', summary: 'Smart-glasses maker. Alan was a Machine Learning Engineer and led the CES 2022 demo team.', anchor: 'solos', image: 'img/eq_cal_app.webp' },
  { id: 'cityu', name: 'City University of Hong Kong', kind: 'school', summary: 'B.Eng. (Hons) Information Engineering, First Class Honours, ranked 2 of 80.', anchor: 'education' },
  { id: 'edumate', name: 'EduMate', kind: 'project', summary: 'Cantonese voice AI classroom assistant on ESP32 devices, deployed in Hong Kong secondary schools with 60pins HK.', anchor: 'works' },
  { id: 'contentfarm', name: 'ContentFarm', kind: 'project', summary: 'LangGraph studio of six agents that turns an idea into a publish-ready video, with three human checkpoints.', anchor: 'works' },
  { id: 'travel', name: 'Telegram Travel Agent', kind: 'project', summary: 'Gemini orchestrator routing to four sub-agents backed by seven MCP servers.', anchor: 'works', image: 'img/telegramtravel.webp', url: 'https://github.com/alan5543/TelegramTravelAgent' },
  { id: 'grocery', name: 'GroceryShare', kind: 'project', summary: 'Native iOS app in Swift that turns receipt photos into shared spending data via Gemini OCR.', anchor: 'works', image: 'img/grocery.webp', url: 'https://github.com/alan5543/Grocery-Share-App' },
  { id: 'flanphi', name: 'FLAN-Phi-2', kind: 'project', summary: 'Symbol and instruction tuning of Phi-2 (2.7B) with QLoRA.', anchor: 'works', image: 'img/phi-2.webp', url: 'https://github.com/alan5543/phi-2-tuning' },
  { id: 'rn', name: 'React Native', kind: 'tech', summary: 'New Architecture + Expo. Stamplx ships 86 screens from one codebase.', anchor: 'stamplx' },
  { id: 'neo4j', name: 'Neo4j', kind: 'tech', summary: 'Graph memory in Beever Atlas: entities and relationships.', anchor: 'beever-ai' },
  { id: 'weaviate', name: 'Weaviate', kind: 'tech', summary: 'Vector memory in Beever Atlas: hybrid BM25 + vector search.', anchor: 'beever-ai' },
  { id: 'adk', name: 'Google ADK', kind: 'tech', summary: 'Agent framework behind Atlas’s multi-agent ingestion pipeline.', anchor: 'beever-ai' },
  { id: 'mcp', name: 'Model Context Protocol', kind: 'tech', summary: 'Atlas ships an MCP server so Claude Code and Cursor can use it as long-term memory.', anchor: 'beever-ai' },
  { id: 'kotlin', name: 'Kotlin', kind: 'tech', summary: 'Led Lalamove’s Java-to-Kotlin refactor; wrote Kotlin BLE plugins at Solos.', anchor: 'lalamove' },
  { id: 'swift', name: 'Swift', kind: 'tech', summary: 'Native iOS: GroceryShare, and BLE native plugins at Solos.', anchor: 'solos' },
  { id: 'reanimated', name: 'Reanimated', kind: 'tech', summary: 'Drives the Stamplx wallet deck: one spring (damping 22, stiffness 195) for every gesture.', anchor: 'stamplx' },
  { id: 'phi', name: 'Phi-3.5-mini', kind: 'tech', summary: 'The 3.8B model fine-tuned on 100k tweets for BotOrNot.', anchor: 'mcgill' },
  { id: 'toronto', name: 'Toronto', kind: 'place', summary: 'Where Alan lives and works.', anchor: 'top' },
  { id: 'hongkong', name: 'Hong Kong', kind: 'place', summary: 'Where Alan grew up, studied and first shipped apps; Stamplx’s home market.', anchor: 'education' },
]

export const edges: [string, string][] = [
  ['alan', 'beever-ai'], ['beever-ai', 'votee'], ['beever-ai', 'atlas'], ['atlas', 'beeverbench'], ['atlas', 'neo4j'], ['atlas', 'weaviate'], ['atlas', 'adk'], ['atlas', 'mcp'],
  ['alan', 'stamplx'], ['stamplx', 'rn'], ['stamplx', 'reanimated'], ['stamplx', 'stamplx-appstore'], ['stamplx', 'hongkong'],
  ['alan', 'mcgill'], ['mcgill', 'botornot'], ['mcgill', 'uask'], ['botornot', 'phi'], ['mcgill', 'flanphi'],
  ['alan', 'lalamove'], ['lalamove', 'kotlin'], ['alan', 'solos'], ['solos', 'swift'], ['solos', 'kotlin'],
  ['alan', 'cityu'], ['cityu', 'hongkong'], ['alan', 'toronto'], ['beever-ai', 'toronto'],
  ['alan', 'edumate'], ['edumate', 'mcp'], ['alan', 'contentfarm'], ['alan', 'travel'], ['travel', 'mcp'], ['alan', 'grocery'], ['grocery', 'swift'],
]

/** Atomic facts: what Ask Atlas retrieves over. Each carries its citations. */
export type Fact = { id: string; text: string; refs: number[]; entities: string[]; tags: string[] }

export const facts: Fact[] = [
  { id: 'f01', text: 'Alan Yang is an AI Research Engineer at Beever AI in Toronto, since February 2026.', refs: [2, 20], entities: ['alan', 'beever-ai'], tags: ['job', 'current', 'role', 'work', 'toronto', 'ai'] },
  { id: 'f02', text: 'He is the lead engineer and top contributor of Beever Atlas, with 573 of 677 commits on the open-source repository.', refs: [1], entities: ['atlas'], tags: ['atlas', 'lead', 'open source', 'github', 'commits'] },
  { id: 'f03', text: 'Beever Atlas has 448 GitHub stars and was announced by PR Newswire and syndicated to Yahoo Finance in May 2026.', refs: [1, 2, 3], entities: ['atlas'], tags: ['stars', 'press', 'news', 'traction', 'atlas'] },
  { id: 'f04', text: 'Atlas distils team chats and documents from 15+ sources into vector (Weaviate), graph (Neo4j) and wiki memory with a multi-agent Google ADK pipeline.', refs: [1], entities: ['atlas', 'weaviate', 'neo4j', 'adk'], tags: ['architecture', 'rag', 'graph', 'memory', 'pipeline', 'how'] },
  { id: 'f05', text: 'On BeeverBench, an in-house 92-question eval, Atlas scored 72% accuracy vs 37% for a reranked-RAG baseline, and 67% vs 10% on multi-hop questions.', refs: [6], entities: ['beeverbench', 'atlas'], tags: ['benchmark', 'eval', 'accuracy', 'rag', 'results', 'multi-hop'] },
  { id: 'f06', text: 'Atlas enforces per-fact ACLs that mirror each source’s sharing rules; adversarial access tests found no leaks.', refs: [7], entities: ['atlas'], tags: ['security', 'acl', 'permission', 'enterprise'] },
  { id: 'f07', text: 'Atlas ships an MCP server so Claude Code and Cursor can use it as long-term memory; it is listed on the Official MCP Registry.', refs: [5, 1], entities: ['mcp', 'atlas'], tags: ['mcp', 'claude', 'cursor', 'agents', 'tools'] },
  { id: 'f08', text: 'Alan co-founded Stamplx in January 2026 and is its CTO and sole engineer; the product is a launch-ready beta used in merchant and investor pitches.', refs: [8], entities: ['stamplx'], tags: ['founder', 'cto', 'startup', 'stamplx', 'mobile'] },
  { id: 'f09', text: 'Stamplx’s customer and merchant apps run on iOS, Android, iPad and web from one React Native (New Architecture) + Expo codebase with 86 screens.', refs: [8], entities: ['stamplx', 'rn'], tags: ['react native', 'mobile', 'ios', 'android', 'expo'] },
  { id: 'f10', text: 'Frame-level profiling of the Stamplx wallet deck cut gesture stalls from 550ms to 43ms and card-open latency from 729ms to 419ms.', refs: [9], entities: ['stamplx', 'reanimated'], tags: ['performance', 'animation', 'gesture', 'latency', 'reanimated'] },
  { id: 'f11', text: 'Stamplx stamps are fraud-resistant: rotating one-time QR codes block replay and screenshot abuse; the backend is multi-tenant PostgreSQL with row-level security.', refs: [8], entities: ['stamplx'], tags: ['security', 'qr', 'backend', 'postgres'] },
  { id: 'f12', text: 'Stamplx is gated by about 3,400 automated tests, built with parallel Claude Code agents under human review.', refs: [9], entities: ['stamplx'], tags: ['testing', 'claude code', 'agentic', 'ai-native'] },
  { id: 'f13', text: 'As a McGill Research Assistant, Alan led BotOrNot: a fine-tuned Phi-3.5-mini (3.8B) raised GPT-4o bot-detector evasion from 4% to 34%; presented at Mila.', refs: [10], entities: ['botornot', 'mcgill', 'phi'], tags: ['research', 'llm', 'fine-tuning', 'red team', 'mila'] },
  { id: 'f14', text: 'He built McGill UAsk, a Slack-style course platform (React, Node.js, MongoDB) with WebSocket notifications and role-based access.', refs: [11], entities: ['uask', 'mcgill'], tags: ['full-stack', 'web', 'react', 'node'] },
  { id: 'f15', text: 'At Lalamove he shipped features for the Android Driver app (Google Play, 20+ markets) and led a Java-to-Kotlin refactor that cut crashes 30% and raised coverage to 85%.', refs: [12], entities: ['lalamove', 'kotlin'], tags: ['android', 'kotlin', 'mobile', 'crash', 'past job'] },
  { id: 'f16', text: 'At Solos he wrote Swift and Kotlin BLE native plugins for the Solos AirGo app and led a 4-person team to the CES 2022 demo.', refs: [13], entities: ['solos', 'swift', 'kotlin'], tags: ['native', 'ble', 'ios', 'ces', 'hardware'] },
  { id: 'f17', text: 'He holds an M.Sc. in Computer Science from McGill (GPA 3.92/4.0) and a First Class B.Eng. from CityU, ranked 2 of 80.', refs: [17, 18], entities: ['mcgill', 'cityu'], tags: ['education', 'degree', 'gpa', 'school'] },
  { id: 'f18', text: 'EduMate, built with 60pins HK, is a Cantonese voice AI classroom assistant deployed in Hong Kong secondary schools; Alan architected its textbook RAG and MCP tools.', refs: [], entities: ['edumate'], tags: ['voice', 'education', 'rag', 'mcp', 'cantonese'] },
  { id: 'f19', text: 'Reach Alan at kai.y.yang@mail.mcgill.ca; he is based in Toronto.', refs: [20], entities: ['alan'], tags: ['contact', 'email', 'hire', 'phone', 'reach'] },
]

export type Revision = { date: string; hash: string; title: string; org: string; anchor: string; bytes: number; summary: string; lane: 'ai' | 'mobile' | 'both' | 'school' }

export const revisions: Revision[] = [
  { date: '2026-02', hash: 'b3e1a90', title: 'AI Research Engineer', org: 'Beever AI', anchor: 'beever-ai', bytes: 3097, lane: 'ai', summary: 'Lead engineer of Beever Atlas: agent memory, hybrid retrieval, BeeverBench, ACLs, MCP.' },
  { date: '2026-01', hash: 'a51c0de', title: 'Co-Founder & CTO', org: 'Stamplx', anchor: 'stamplx', bytes: 610, lane: 'mobile', summary: 'Sole engineer: React Native apps for iOS, Android, iPad and web, Bun/Postgres backend.' },
  { date: '2025', hash: '9ed7a12', title: 'AI Architect', org: 'EduMate · 60pins HK', anchor: 'works', bytes: 23, lane: 'ai', summary: 'Cantonese voice AI in Hong Kong secondary schools: textbook RAG and MCP tools.' },
  { date: '2024-08', hash: '7f00b41', title: 'Research Assistant', org: 'McGill University', anchor: 'mcgill', bytes: 412, lane: 'both', summary: 'BotOrNot (4% → 34% detector evasion) and McGill UAsk.' },
  { date: '2023-08', hash: '6a2c9e3', title: 'M.Sc. Computer Science', org: 'McGill University', anchor: 'education', bytes: 392, lane: 'school', summary: 'GPA 3.92/4.0; graduate LLM coursework; FLAN-Phi-2.' },
  { date: '2022-06', hash: '4c77d08', title: 'Mobile Software Engineer', org: 'Lalamove', anchor: 'lalamove', bytes: 1400, lane: 'mobile', summary: 'Android Driver app, 20+ markets; Kotlin refactor, crashes −30%.' },
  { date: '2021-09', hash: '2b90f5e', title: 'Machine Learning Engineer', org: 'Solos', anchor: 'solos', bytes: 980, lane: 'both', summary: 'Swift/Kotlin BLE plugins, IMU CNN (80%), CES 2022 demo lead.' },
  { date: '2018-09', hash: '0a1f3c4', title: 'B.Eng. Information Engineering', org: 'City University of Hong Kong', anchor: 'education', bytes: 383, lane: 'school', summary: 'First Class Honours, ranked 2/80; HKSAR Outstanding Scholarship.' },
]

export type Work = { id: string; name: string; year: string; role: string; blurb: string; stack: string[]; url?: string; image?: string; lane: 'ai' | 'mobile' | 'both'; ref?: number }

export const works: Work[] = [
  { id: 'edumate', name: 'EduMate', year: '2025–26', role: 'AI Architect, with 60pins HK', lane: 'ai', blurb: 'Extended the open-source xiaozhi-esp32-server into a Cantonese voice AI classroom assistant deployed in Hong Kong secondary schools: real-time VAD → ASR → LLM agent → TTS, with textbook RAG and MCP tools.', stack: ['Python', 'WebSocket', 'MCP', 'RAG', 'ESP32'] },
  { id: 'contentfarm', name: 'ContentFarm', year: '2026', role: 'Multi-agent video studio', lane: 'ai', blurb: 'Six LangGraph agents (research, story, script, storyboard, generation, assembly) turn an idea into a publish-ready video, pausing at three human checkpoints.', stack: ['LangGraph', 'Gemini', 'FFmpeg', 'Pydantic'] },
  { id: 'travel', name: 'Telegram Travel Agent', year: '2025', role: 'Multi-agent system', lane: 'ai', blurb: 'An orchestrator routes to four sub-agents backed by seven MCP servers (flights, Airbnb, attractions, currency) and re-runs only the affected agents on follow-ups.', stack: ['MCP', 'Gemini', 'FastAPI', 'Docker'], url: 'https://github.com/alan5543/TelegramTravelAgent', image: 'img/telegramtravel.webp', ref: 14 },
  { id: 'grocery', name: 'GroceryShare', year: '2025', role: 'Native iOS app', lane: 'mobile', blurb: 'A Swift app for shared grocery expenses that turns receipt photos into structured spending data with Gemini multimodal OCR, on a custom REST API.', stack: ['Swift', 'Gemini', 'REST'], url: 'https://github.com/alan5543/Grocery-Share-App', image: 'img/grocery.webp', ref: 15 },
  { id: 'uask', name: 'McGill UAsk', year: '2024', role: 'Full-stack platform', lane: 'both', blurb: 'A Slack-style course platform for professors, TAs and students, with real-time WebSocket notifications, JWT role-based access and an agentic RAG assistant.', stack: ['React', 'Node.js', 'MongoDB', 'WebSocket'], url: 'https://github.com/alan5543/mcgill-cs-chat', image: 'img/uask.webp', ref: 11 },
  { id: 'flanphi', name: 'FLAN-Phi-2', year: '2024', role: 'LLM instruction tuning', lane: 'ai', blurb: 'Symbol and instruction tuning of Phi-2 (2.7B) with QLoRA, reaching Mistral-7B-Instruct-level results on in-context learning benchmarks at a third of the size.', stack: ['PyTorch', 'Hugging Face', 'QLoRA'], url: 'https://github.com/alan5543/phi-2-tuning', image: 'img/phi-2.webp', ref: 16 },
]

export const skills: { group: string; items: string[] }[] = [
  { group: 'Agents & memory', items: ['Google ADK', 'LangGraph', 'LiteLLM', 'MCP', 'RAG', 'GraphRAG', 'Rerankers', 'LLM evaluation'] },
  { group: 'Models & ML', items: ['Claude', 'Gemini', 'OpenAI', 'Phi', 'SFT / QLoRA', 'PyTorch', 'Hugging Face', 'Voice AI (VAD, ASR, TTS)'] },
  { group: 'Mobile', items: ['React Native (New Arch)', 'Expo', 'Reanimated', 'Swift', 'Kotlin', 'Java', 'Jetpack Compose', 'BLE'] },
  { group: 'Web & backend', items: ['TypeScript', 'React', 'Next.js', 'Node.js', 'Bun / Hono', 'Python', 'FastAPI', 'WebSockets'] },
  { group: 'Data & cloud', items: ['Weaviate', 'Neo4j', 'PostgreSQL', 'MongoDB', 'Redis', 'AWS', 'Docker', 'GitHub Actions'] },
  { group: 'Languages', items: ['English', 'Cantonese', 'Mandarin'] },
]

export const COMPILED_AT = '27 September 2026'
