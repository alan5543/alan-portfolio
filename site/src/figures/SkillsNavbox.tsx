import { useId, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { skills } from '../data/content'
import { W } from '../components/wiki'
import './SkillsNavbox.css'

/** Navbox items that have an entity page in the article. */
const ENTITY_FOR: Record<string, string> = {
  'Google ADK': 'adk',
  MCP: 'mcp',
  'React Native (New Arch)': 'rn',
  Reanimated: 'reanimated',
  Swift: 'swift',
  Kotlin: 'kotlin',
  Weaviate: 'weaviate',
  Neo4j: 'neo4j',
}

const SEE_ALSO = [
  { href: '#works', label: 'Selected works' },
  { href: '#graph', label: 'Knowledge graph' },
  { href: '#talk', label: 'Talk to Alan' },
]

export function SkillsNavbox() {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(true)
  const bodyId = useId()
  const titleId = useId()

  return (
    <nav className="nav" aria-labelledby={titleId}>
      <div className="nav-title">
        <span className="nav-title__spacer" aria-hidden />
        <div className="nav-title__text" id={titleId}>Alan Yang: skills and tools</div>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((o) => !o)}
        >
          [<span className="nav-toggle__word">{open ? 'hide' : 'show'}</span>]
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={bodyId}
            className="nav-body"
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <table className="nav-table">
              <tbody>
                {skills.map((g, gi) => (
                  <tr key={g.group} className={gi % 2 ? 'is-even' : undefined}>
                    <th scope="row" className="nav-group">{g.group}</th>
                    <td className="nav-list">
                      <ul>
                        {g.items.map((item, i) => (
                          <li key={item}>
                            {ENTITY_FOR[item] ? <W id={ENTITY_FOR[item]}>{item}</W> : <span className="nav-item">{item}</span>}
                            {i < g.items.length - 1 && <span className="nav-sep" aria-hidden> · </span>}
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
                <tr className="nav-below">
                  <th scope="row" className="nav-group">See also</th>
                  <td className="nav-list">
                    <ul>
                      {SEE_ALSO.map((l, i) => (
                        <li key={l.href}>
                          <a href={l.href}>{l.label}</a>
                          {i < SEE_ALSO.length - 1 && <span className="nav-sep" aria-hidden> · </span>}
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
