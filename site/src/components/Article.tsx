import { lazy, Suspense, type ReactNode } from 'react'
import { COMPILED_AT, contact, refs } from '../data/content'
import { Cite, Figure, Hatnote, Mark, W } from './wiki'
import { Works } from './Works'
import { Talk } from './Talk'
import { BeeverBenchChart } from '../figures/BeeverBenchChart'
import { BotOrNotChart } from '../figures/BotOrNotChart'
import { SkillsNavbox } from '../figures/SkillsNavbox'

const AtlasPipeline = lazy(() => import('../figures/AtlasPipeline').then((m) => ({ default: m.AtlasPipeline })))
const WalletDeck = lazy(() => import('../figures/WalletDeck').then((m) => ({ default: m.WalletDeck })))
const KnowledgeGraph = lazy(() => import('../figures/KnowledgeGraph').then((m) => ({ default: m.KnowledgeGraph })))
const RevisionHistory = lazy(() => import('../figures/RevisionHistory').then((m) => ({ default: m.RevisionHistory })))

/** Heavy interactive figures load in their own chunks; the frame holds its height meanwhile. */
function Lazy({ h, children }: { h: number; children: ReactNode }) {
  return <Suspense fallback={<div className="stub" style={{ minHeight: h }} aria-busy="true">Loading figure…</div>}>{children}</Suspense>
}

export function Article() {
  return (
    <>
      <section id="career" aria-labelledby="h-career">
        <h2 tabIndex={-1} id="h-career">Career</h2>

        <section id="beever-ai" aria-labelledby="h-beever">
          <h3 tabIndex={-1} id="h-beever">Beever AI (2026–present)</h3>
          <Hatnote>Main article: <W id="atlas">Beever Atlas</W>. Source code at <a href="https://github.com/Beever-AI/beever-atlas" target="_blank" rel="noreferrer">github.com/Beever-AI/beever-atlas</a>.</Hatnote>
          <p>
            Yang joined <W id="beever-ai">Beever AI</W>, the Toronto research lab of Hong Kong’s <W id="votee">Votee AI</W>, as an AI Research Engineer in February 2026.
            He is the lead engineer and top contributor of <W id="atlas">Beever Atlas</W>, with 573 of the open-source repository’s 677 commits.<Cite ids={[1]} />
            Atlas is an <Mark>agentic memory layer</Mark>: it reads a team’s conversations and documents from Slack, Microsoft Teams, Discord, Telegram, Mattermost, Gmail, Google Drive, Notion and more,
            and distils them into a cited, self-updating wiki before anyone asks a question. Retrieval over a structured wiki, rather than over raw chat logs, is the project’s central bet.
          </p>
          <p>
            Its ingestion pipeline is a team of <W id="adk">Google ADK</W> agents that extract facts, entities and relationships, then write them into three memories at once:
            vector memory in <W id="weaviate">Weaviate</W>, graph memory in <W id="neo4j">Neo4j</W>, and the wiki itself.
            Questions are answered by hybrid retrieval (wiki navigation, vector and keyword search, GraphRAG and reranking) that cites every claim and abstains when the evidence is missing.
          </p>
          <Figure id="fig-pipeline" n={1} wide caption={<>How Atlas compiles memory. Step through the pipeline to watch three chat messages become cited facts in vector, graph and wiki memory. Messages are illustrative.</>}>
            <Lazy h={720}><AtlasPipeline /></Lazy>
          </Figure>
          <Figure id="fig-beeverbench" n={2} caption={<>BeeverBench accuracy, in-house evaluation (n = 92), July 2026.<Cite ids={[6]} /> Accuracy: higher is better; latency: lower is better.</>}>
            <BeeverBenchChart />
          </Figure>
          <p>
            To test that bet, Yang designed <W id="beeverbench">BeeverBench</W>, an in-house evaluation of 92 questions across eight categories over an 800-message synthetic workspace.
            Atlas answered <Mark>72% of questions correctly against 37%</Mark> for a retrieval-augmented baseline with a cross-encoder reranker, and 67% against 10% on multi-hop questions that need facts from several conversations.<Cite ids={[6]} />
          </p>
          <p>
            Because Atlas holds a company’s memory, every fact carries the access rules of the message it came from, and a reader only ever sees what the source would have shown them.
            An adversarial permission test across the API, fact, graph, wiki and MCP surfaces found <Mark>no leaks</Mark>.<Cite ids={[7]} />
            Atlas also ships an <W id="mcp">MCP</W> server, listed on the Official MCP Registry, so assistants such as Claude Code and Cursor can use it as long-term memory.<Cite ids={[5]} />
            Votee AI and Beever AI open-sourced the project in May 2026 with a release distributed through PR Newswire and republished by Yahoo Finance and Taiwan News,<Cite ids={[2, 3, 4]} /> and it was showcased at Toronto Tech Week 2026.
          </p>
        </section>

        <section id="stamplx" aria-labelledby="h-stamplx">
          <h3 tabIndex={-1} id="h-stamplx">Stamplx (2026–present)</h3>
          <Hatnote>Website: <a href="https://www.stamplx.com/en" target="_blank" rel="noreferrer">stamplx.com</a>. Not to be confused with <W id="stamplx-appstore">Stamplx on the App Store</W>, which has not launched yet.</Hatnote>
          <p>
            In January 2026 Yang co-founded <W id="stamplx">Stamplx</W> with Matthew, who leads marketing and fundraising, to replace paper stamp cards in Hong Kong’s cafés and corner shops.
            As CTO he is the <Mark>sole engineer</Mark>: he built the customer and merchant apps for iOS, Android, iPad and web from one <W id="rn">React Native</W> (New Architecture) and Expo codebase of 86 screens,
            a multi-tenant Bun and PostgreSQL backend with row-level security, and rotating one-time QR codes that make a screenshot of a stamp worthless.<Cite ids={[8]} />
            The product is a launch-ready beta used in merchant and investor pitches.
          </p>
          <p>
            The wallet is its signature. Cards stack like Apple Wallet passes, lift when touched and open in place, and every gesture runs on one spring (damping 22, stiffness 195) that settles in about 290 ms.
            Yang profiled it frame by frame on Release builds and cut <Mark>gesture stalls from 550 ms to 43 ms</Mark> and the wait before a card’s content appears from 729 ms to 419 ms.<Cite ids={[9]} />
            About 3,400 automated tests gate the codebase, which he builds by directing parallel Claude Code agents and reviewing their work.<Cite ids={[9]} />
          </p>
          <Figure id="fig-wallet" n={3} wide caption={<>The Stamplx wallet deck, rebuilt for the browser with the app’s own spring. Tap a card to lift it and open it in place; press <b>Stamp</b> to watch the deck make room.</>}>
            <Lazy h={560}><WalletDeck /></Lazy>
          </Figure>
        </section>

        <section id="mcgill" aria-labelledby="h-mcgill">
          <h3 tabIndex={-1} id="h-mcgill">McGill University (2024–2025)</h3>
          <Figure id="fig-botornot" n={4} caption={<>BotOrNot: share of generated posts that GPT-4o classified as human, by configuration.<Cite ids={[10]} /></>}>
            <BotOrNotChart />
          </Figure>
          <p>
            As a Research Assistant at <W id="mcgill">McGill</W>, Yang led <W id="botornot">BotOrNot</W>, a red-teaming study of how well large models detect AI-written social posts.
            He fine-tuned <W id="phi">Phi-3.5-mini</W> (3.8B parameters) on 100,000 tweets and added retrieval over live news and a linguistic filter that picks the most human-sounding candidate.
            Each technique stacked: against GPT-4o as the detector, the share of posts judged human rose from 4% to <Mark>34%</Mark>, showing that a cheap small model can defeat a far larger detector a third of the time.<Cite ids={[10]} />
            The work was presented at the Mila poster session.
          </p>
          <p>
            In the same role he built <W id="uask">McGill UAsk</W>, a Slack-style course platform for professors, TAs and students, with real-time WebSocket notifications and role-based access.<Cite ids={[11]} />
          </p>
        </section>

        <section id="lalamove" aria-labelledby="h-lalamove">
          <h3 tabIndex={-1} id="h-lalamove">Lalamove (2022–2023)</h3>
          <p>
            At <W id="lalamove">Lalamove</W>, a delivery platform operating in more than 20 markets, Yang was a Mobile Software Engineer on the Android Driver app on Google Play.<Cite ids={[12]} />
            He built order-flow, same-day delivery and the machine-learning “Sticker Camera” driver-validation features, and led the app’s refactor from Java to <W id="kotlin">Kotlin</W> with MVVM,
            which <Mark>cut crash rates by 30%</Mark> and raised unit-test coverage to 85%.
          </p>
        </section>

        <section id="solos" aria-labelledby="h-solos">
          <h3 tabIndex={-1} id="h-solos">Solos (2021–2022)</h3>
          <p>
            At the smart-glasses maker <W id="solos">Solos</W>, Yang was a Machine Learning Engineer. He wrote custom <W id="swift">Swift</W> and Kotlin native plugins for the Bluetooth Low Energy link between the glasses and the Solos AirGo companion app on Google Play,<Cite ids={[13]} />
            trained a convolutional network on motion-sensor data for real-time posture coaching (80% accuracy), and led a four-person AI and firmware team to the company’s first public demo at CES 2022.
          </p>
        </section>
      </section>

      <section id="works" aria-labelledby="h-works">
        <h2 tabIndex={-1} id="h-works">Selected works</h2>
        <p>Beyond his roles, Yang builds agent systems and apps on his own and with partners. Select a row to read more; sort by any column.</p>
        <Works />
      </section>

      <section id="education" aria-labelledby="h-education">
        <h2 tabIndex={-1} id="h-education">Education</h2>
        <p>
          Yang earned a Master of Science in Computer Science at <W id="mcgill">McGill University</W> (2023–2025) with a 3.92/4.0 GPA, taking graduate courses in large language models under Siva Reddy.<Cite ids={[17]} />
          He previously earned a Bachelor of Engineering in Information Engineering at <W id="cityu">City University of Hong Kong</W> (2018–2022) with First Class Honours, ranked second of 80,
          and held the HKSAR Outstanding Scholarship. He also received a Merit Prize at the 8th Hong Kong Innovation &amp; Entrepreneurship Competition.<Cite ids={[18, 19]} />
        </p>
      </section>

      <section id="graph" aria-labelledby="h-graph">
        <h2 tabIndex={-1} id="h-graph">Knowledge graph</h2>
        <p>Atlas keeps a graph of every entity on this page and how they connect. Drag a node to pull on its neighbours; select one to jump to where it is written about.</p>
        <Figure n={5} wide caption={<>Entities and relationships Atlas extracted from this article. Red nodes are pages Atlas knows about but has not compiled yet.</>}>
          <Lazy h={480}><KnowledgeGraph /></Lazy>
        </Figure>
      </section>

      <section id="history" aria-labelledby="h-history">
        <h2 tabIndex={-1} id="h-history">Revision history</h2>
        <p>Every role is a revision to this article. The newest is at the top.</p>
        <Lazy h={420}><RevisionHistory /></Lazy>
      </section>

      <Talk />

      <section id="references" aria-labelledby="h-references">
        <h2 tabIndex={-1} id="h-references">References</h2>
        <ol className="references">
          {refs.map((r) => (
            <li key={r.id} id={`ref-${r.id}`}>
              <span className="ref__up" aria-hidden>^</span>{' '}
              {r.url ? <a href={r.url} target="_blank" rel="noreferrer">“{r.title}”</a> : <span>“{r.title}”</span>}. <i>{r.publisher}</i>.
              {r.date && <> {r.date}.</>}
              {r.note && <span className="ref__note"> {r.note}.</span>}
            </li>
          ))}
        </ol>
      </section>

      <SkillsNavbox />

      <div className="catlinks" role="navigation" aria-label="Categories">
        <a href="#references">Categories</a>:
        <ul>
          {['Toronto software engineers', 'AI research engineers', 'Agent memory', 'React Native developers', 'Open-source contributors', 'Startup founders', 'McGill University alumni', 'City University of Hong Kong alumni'].map((c) => <li key={c}>{c}</li>)}
        </ul>
      </div>

      <footer className="pagefoot">
        <p>
          This page was last compiled on {COMPILED_AT} by Atlas from {refs.length} sources. Unpublished sources are labelled as such and are available on request.
        </p>
        <p className="pagefoot__links">
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
          <a href={contact.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={contact.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={contact.resumeAI} download>AI résumé</a>
          <a href={contact.resumeSoftware} download>Software résumé</a>
        </p>
      </footer>
    </>
  )
}
