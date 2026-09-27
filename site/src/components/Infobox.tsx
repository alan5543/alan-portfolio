import { contact } from '../data/content'
import { W } from './wiki'

export function Infobox() {
  return (
    <table className="infobox">
      <caption className="infobox__title">Alan Yang</caption>
      <tbody>
        <tr>
          <td colSpan={2} className="infobox__image">
            <img src="img/alan.webp" width={360} height={413} alt="Alan Yang smiling in a black convocation gown with gold trim" fetchPriority="high" />
            <div className="infobox__caption">Yang at his McGill convocation, 2025</div>
          </td>
        </tr>
        <tr><th scope="row">Occupation</th><td>AI research engineer<br />Mobile engineer</td></tr>
        <tr><th scope="row">Employer</th><td><W id="beever-ai">Beever AI</W> <span className="muted">(2026–)</span></td></tr>
        <tr><th scope="row">Co-founded</th><td><W id="stamplx">Stamplx</W> <span className="muted">(2026)</span></td></tr>
        <tr><th scope="row">Known&nbsp;for</th><td><W id="atlas">Beever Atlas</W><br /><W id="beeverbench">BeeverBench</W><br /><W id="edumate">EduMate</W></td></tr>
        <tr><th scope="row">Education</th><td><W id="mcgill">McGill University</W> <span className="muted">(M.Sc.)</span><br /><W id="cityu">City University of Hong Kong</W> <span className="muted">(B.Eng.)</span></td></tr>
        <tr><th scope="row">Based in</th><td>{contact.location}, Canada</td></tr>
        <tr><th scope="row">Languages</th><td>English, Cantonese, Mandarin</td></tr>
        <tr><th scope="row">Email</th><td><a href={`mailto:${contact.email}`}>{contact.email}</a></td></tr>
        <tr><th scope="row">LinkedIn</th><td><a href={contact.linkedin} target="_blank" rel="noreferrer">alanyang514</a></td></tr>
        <tr><th scope="row">GitHub</th><td><a href={contact.github} target="_blank" rel="noreferrer">alan5543</a></td></tr>
      </tbody>
    </table>
  )
}
