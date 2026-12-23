// The pictures in the short version turn under the pointer. On a phone they turn as the page goes by, and the one in the middle takes its colour.
import { $$, calm, clamp, file, touch, view } from './base.js'

const FRAMES = 15, tiles = $$('.list li'), aims = new Map()
for (const li of tiles) {
  let k = 7, goal = 7, on = 0
  const run = () => {
    k += (goal - k) * 0.22
    li.style.setProperty('--f', Math.round(k))
    on = Math.abs(goal - k) > 0.3 ? requestAnimationFrame(run) : 0
  }
  aims.set(li, (x) => { goal = clamp(x) * (FRAMES - 1); if (!on) on = requestAnimationFrame(run) })
  if (calm) continue
  li.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = li.getBoundingClientRect(); aims.get(li)((e.clientX - r.left) / r.width) })
  li.addEventListener('pointerleave', () => aims.get(li)(0.5))
}
if (touch) {
  addEventListener('scroll', () => {
    let best = null, least = view.H * 0.3
    for (const li of tiles) {
      const r = li.firstElementChild.getBoundingClientRect(), mid = r.top + r.height / 2
      if (r.bottom < 0 || r.top > view.H) continue
      if (!calm) aims.get(li)(mid / view.H)
      if (Math.abs(mid - view.H * 0.46) < least) { least = Math.abs(mid - view.H * 0.46); best = r.top }
    }
    // two side by side light up together
    for (const li of tiles) li.classList.toggle('mid', best !== null && Math.abs(li.firstElementChild.getBoundingClientRect().top - best) < 4)
  }, { passive: true })
}

const near = new IntersectionObserver((all) => {
  for (const { isIntersecting, target } of all) if (isIntersecting) { target.style.setProperty('--strip', `url(${file(`t/r-${target.dataset.k}.webp`)})`); near.unobserve(target) }
}, { rootMargin: '900px' })
let asked = false
/** they wait until the first thing is there, or until somebody scrolls */
export const strips = () => { if (!asked) { asked = true; tiles.forEach((li) => near.observe(li)) } }
if (scrollY > 40) strips()
else addEventListener('scroll', strips, { once: true, passive: true })
