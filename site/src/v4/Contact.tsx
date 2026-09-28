import { useState } from 'react'
import { contact } from '../data/content'
import { IconGithub, IconLinkedin, IconMail } from '../components/icons'
import { ResumeMenu } from '../components/ResumeMenu'
import { useBx } from './bx'
import { useC } from './copy'

export function Contact() {
  const c = useC()
  const bx = useBx()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch { /* clipboard blocked: the address is visible anyway */ }
  }
  return (
    <section id="contact" className="section contact" aria-labelledby="h-contact">
      <h2 id="h-contact" tabIndex={-1} className="contact__h">{bx(c.contact.h)}</h2>
      <p className="contact__sub">{bx(c.contact.sub)}</p>
      <div className="contact__mail">
        <a className="btn btn--primary btn--lg" href={`mailto:${contact.email}`}><IconMail width={18} height={18} /> {c.contact.email}</a>
        <button type="button" className="contact__addr" onClick={copy} aria-live="polite">
          <span>{contact.email}</span>
          <span className="contact__copy">{copied ? c.contact.copied : c.contact.copy}</span>
        </button>
      </div>
      <ul className="contact__links">
        <li><a href={contact.linkedin} target="_blank" rel="noreferrer"><IconLinkedin width={17} height={17} /> {c.contact.linkedin}</a></li>
        <li><a href={contact.github} target="_blank" rel="noreferrer"><IconGithub width={17} height={17} /> {c.contact.github}</a></li>
        <li><ResumeMenu /></li>
      </ul>
    </section>
  )
}
