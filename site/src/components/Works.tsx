import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { works, type Work } from '../data/content'
import { Cite } from './wiki'
import { IconExternal } from './icons'

type Key = 'year' | 'name' | 'lane'
const laneLabel: Record<Work['lane'], string> = { ai: 'AI & agents', mobile: 'Mobile', both: 'AI + product' }

export function Works() {
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({ key: 'year', dir: -1 })
  const [open, setOpen] = useState<string | null>('edumate')

  const rows = useMemo(() => {
    const v = (w: Work) => (sort.key === 'year' ? w.year : sort.key === 'name' ? w.name : laneLabel[w.lane])
    return [...works].sort((a, b) => v(a).localeCompare(v(b)) * sort.dir)
  }, [sort])

  const th = (key: Key, label: string) => (
    <th scope="col" aria-sort={sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button className="sorter" onClick={() => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : 1 }))}>
        {label}
        <span className={`sorter__ico ${sort.key === key ? (sort.dir === 1 ? 'asc' : 'desc') : ''}`} aria-hidden />
      </button>
    </th>
  )

  return (
    <table className="wikitable works">
      <thead>
        <tr>{th('year', 'Year')}{th('name', 'Work')}<th scope="col" className="works__rolecol">Role</th>{th('lane', 'Lane')}</tr>
      </thead>
      <tbody>
        {rows.map((w) => {
          const isOpen = open === w.id
          return (
            <FragmentRow key={w.id} w={w} isOpen={isOpen} onToggle={() => setOpen(isOpen ? null : w.id)} />
          )
        })}
      </tbody>
    </table>
  )
}

function FragmentRow({ w, isOpen, onToggle }: { w: Work; isOpen: boolean; onToggle: () => void }) {
  return (
    <>
      <tr className={`works__row${isOpen ? ' is-open' : ''}`}>
        <td className="tnum works__year">{w.year}</td>
        <td>
          <button className="works__name" aria-expanded={isOpen} aria-controls={`work-${w.id}`} onClick={onToggle}>
            <span className="works__chev" aria-hidden />
            {w.name}
          </button>
        </td>
        <td className="works__role works__rolecol">{w.role}</td>
        <td><span className={`lane lane--${w.lane}`}>{laneLabel[w.lane]}</span></td>
      </tr>
      <tr className="works__detailrow" id={`work-${w.id}`} aria-hidden={!isOpen}>
        <td colSpan={4}>
          <AnimatePresence initial={false}>
            {isOpen && (
              <motion.div
                className="works__detail"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="works__inner">
                  {w.image && <img src={w.image} alt={`${w.name} screenshot`} loading="lazy" className="works__img" />}
                  <div>
                    <p className="works__role-sm">{w.role}</p>
                    <p>{w.blurb}{w.ref && <Cite ids={[w.ref]} />}</p>
                    <p className="works__stack mono">{w.stack.join(' · ')}</p>
                    {w.url && <a href={w.url} target="_blank" rel="noreferrer">View on GitHub <IconExternal /></a>}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </td>
      </tr>
    </>
  )
}
