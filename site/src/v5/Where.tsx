import { useCopy } from './copy'
import { Zh, keep } from './bits'

export function Where() {
  const w = useCopy().where
  return (
    <section id="where" className="plain where" aria-labelledby="h-where">
      <h2 id="h-where" tabIndex={-1}><Zh>{w.h}</Zh></h2>
      <div className="cities">
        {w.cities.map((c) => (
          <div key={c.c} className="city">
            <h3>{c.c}</h3>
            <ul>
              {c.rows.map((r) => (
                <li key={r.o + r.r}>
                  <p className="city__o"><b>{r.o}</b><span>{r.w}</span></p>
                  <p className="city__r">{keep(r.r)}</p>
                  <p><Zh>{r.p}</Zh></p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="kit">
        <h3><Zh>{w.toolsH}</Zh></h3>
        <dl>{w.tools.map((t) => <div key={t.k}><dt>{t.k}</dt><dd>{t.v}</dd></div>)}</dl>
      </div>
    </section>
  )
}
