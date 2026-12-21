import type { CSSProperties } from 'react'
import { useCopy } from './copy'
import { Links, Zh } from './bits'
import { Obj, layerOf } from './scenes/Scene'

/** Which object stands for which project. */
const THING: Record<string, string> = { contentfarm: 'clapper', travel: 'boarding', grocery: 'receipt', uask: 'pencils', phi: 'fork' }

/** Five small things, laid out square to each other on a white table. */
export function More() {
  const m = useCopy().more
  return (
    <section id="more" className="plain more" aria-labelledby="h-more">
      <h2 id="h-more" tabIndex={-1}><Zh>{m.h}</Zh></h2>
      <ul className="flat">
        {m.items.map((it) => {
          const b = layerOf(THING[it.id]).o
          return (
            <li key={it.id}>
              <div className="flat__obj" style={{ '--bx': -b.x, '--by': -(b.y + b.h / 2), '--ow': b.w } as CSSProperties}><Obj img={THING[it.id]} /></div>
              <div className="flat__t">
                <h3>{it.n}</h3>
                <p><Zh>{it.p}</Zh></p>
                <div className="flat__f"><span>{it.y}</span><Links items={it.links} /></div>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
