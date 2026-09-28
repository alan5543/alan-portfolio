import { skills } from '../data/content'
import { useLang } from '../i18n/lang'
import { useBx } from './bx'
import { useC } from './copy'

/** Anchor ids the star map's stars jump to, in the same order as the copy's jobs. */
const JOB_IDS = ['beever-ai', 'stamplx', 'mcgill', 'lalamove', 'solos']

/** The toolbox shows the core of each group, not every keyword. */
const KEEP = new Set([
  'Google ADK', 'LangGraph', 'MCP', 'RAG', 'LLM evaluation',
  'Claude', 'OpenAI', 'SFT / QLoRA', 'PyTorch',
  'React Native (New Arch)', 'Expo', 'Swift', 'Kotlin',
  'TypeScript', 'Python', 'Node.js', 'FastAPI',
  'PostgreSQL', 'Weaviate', 'Neo4j', 'AWS', 'Docker',
])

export function Experience() {
  const c = useC()
  const { t } = useLang()
  const bx = useBx()
  return (
    <section id="experience" className="section" aria-labelledby="h-exp">
      <div className="exp">
        <div className="exp__main">
          <h2 id="h-exp" tabIndex={-1}>{c.exp.h}</h2>
          <ol className="timeline">
            {c.exp.jobs.map((j, i) => (
              <li key={j.org} id={JOB_IDS[i]} className="timeline__item">
                <span className="timeline__when tnum">{j.when}</span>
                <div className="timeline__body">
                  <h3>{j.role} <span className="timeline__org">· {j.org}</span></h3>
                  <p>{bx(j.line)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <aside className="exp__side">
          <section id="education" aria-labelledby="h-edu">
            <h2 id="h-edu" className="exp__h">{c.exp.eduH}</h2>
            <ol className="timeline timeline--compact">
              {c.exp.edu.map((e) => (
                <li key={e.org} className="timeline__item">
                  <span className="timeline__when tnum">{e.when}</span>
                  <div className="timeline__body">
                    <h3>{e.role}</h3>
                    <p><span className="timeline__org">{e.org}</span><br />{e.line}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="h-skills">
            <h2 id="h-skills" className="exp__h">{c.exp.skillsH}</h2>
            <dl className="toolbox">
              {skills.slice(0, 5).map((g) => (
                <div key={t(g.group)} className="toolbox__row">
                  <dt>{t(g.group)}</dt>
                  <dd><ul className="chips chips--sm">{g.items.filter((s) => KEEP.has(s)).map((s) => <li key={s}>{s}</li>)}</ul></dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>
    </section>
  )
}
