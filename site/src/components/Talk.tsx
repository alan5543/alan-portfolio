import { useState, type FormEvent } from 'react'
import { contact } from '../data/content'
import { IconDoc, IconGithub, IconLinkedin, IconMail } from './icons'

/** "Talk:" page — the contact section. Composes an email in the visitor's own client (no backend). */
export function Talk() {
  const [name, setName] = useState('')
  const [topic, setTopic] = useState('A role on my team')
  const [msg, setMsg] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const subject = `${topic}${name ? ` · from ${name}` : ''}`
    const body = `${msg}\n\n— sent from Alan Yang's living wiki`
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  return (
    <section id="talk" aria-labelledby="h-talk" className="talk">
      <h2 tabIndex={-1} id="h-talk">Talk</h2>
      <div className="talk__grid">
        <div className="talkpage">
          <div className="talkpage__head">
            <span className="talkpage__title">Talk:Alan Yang</span>
            <span className="talkpage__meta">Replies usually within a day · Toronto (ET)</span>
          </div>
          <form className="topic" onSubmit={submit}>
            <label className="topic__label" htmlFor="t-topic">Start a new topic</label>
            <div className="topic__row">
              <select id="t-topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option>A role on my team</option>
                <option>An AI / agent memory project</option>
                <option>A mobile app project</option>
                <option>Just saying hello</option>
              </select>
              <input aria-label="Your name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </div>
            <textarea aria-label="Message" placeholder="What are you building, and where could Alan help?" rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} required />
            <div className="topic__foot">
              <button className="btn btn--primary" type="submit"><IconMail /> Email Alan</button>
              <span className="topic__hint" aria-live="polite">{sent ? 'Your email app should open with the message ready. If it did not, write to the address on the right.' : 'Opens your email app with this message filled in.'}</span>
            </div>
          </form>
        </div>

        <ul className="reach" aria-label="Other ways to reach Alan">
          <li><IconMail /><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
          <li><IconLinkedin /><a href={contact.linkedin} target="_blank" rel="noreferrer">linkedin.com/in/alanyang514</a></li>
          <li><IconGithub /><a href={contact.github} target="_blank" rel="noreferrer">github.com/alan5543</a></li>
          <li><IconDoc /><span>Résumé: <a href={contact.resumeAI} download>AI research</a> · <a href={contact.resumeSoftware} download>Software</a></span></li>
        </ul>
      </div>
    </section>
  )
}
