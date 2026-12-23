// The eight things, the order they come in, and how long each one stays.
import { Euler } from 'three'
import { Q, WORDS } from './base.js'

/* dim: size in centimetres (wide, high, deep). room: how much it needs, if that is more. pose: how it stands. box: how much of a wide window it may take. wide: lies rather than stands */
export const THINGS = [
  { id: 'atlas', name: 'Beever Atlas', file: 'laptop', dim: [31.2, 25, 1.6], pose: Q(-0.3, 0.2, 0), box: [0.42, 0.6], wide: 1 },
  { id: 'stamplx', name: 'Stamplx', file: 'phone', dim: [7.16, 15, 0.82], pose: Q(-0.36, 0.06, -0.06), box: [0.4, 0.79] },
  { id: 'sixty', name: '60AI', file: 'ai60', dim: [13.6, 5, 1.8], pose: Q(-0.34, -0.2, 0.42), box: [0.43, 0.6], wide: 1 },
  { id: 'bot', name: 'BotOrNot', file: 'poster', dim: [14.2, 20.2, 0.3], pose: Q(-0.34, 0.03, 0.02), box: [0.42, 0.7] },
  { id: 'lala', name: 'Lalamove', file: 'droid', dim: [16.4, 13.4, 0.84], room: [16.8, 14.6], pose: Q(-0.4, 0.06, -0.03), box: [0.44, 0.7], wide: 1 },
  { id: 'solos', name: 'Solos', file: 'glasses', dim: [14.8, 5.2, 2.1], pose: Q(-0.44, 0.2, -0.04), box: [0.39, 0.6], wide: 1 },
  { id: 'study', name: 'McGill', file: 'tablet', dim: [24.8, 17.6, 0.66], room: [26, 23.4], pose: Q(-0.36, 0.1, 0), box: [0.42, 0.74], wide: 1 },
  { id: 'ball', name: '', file: 'ball', dim: [10, 10, 10], pose: Q(-0.5, 0.25, 0.22), box: [0.34, 0.5] },
]
for (const t of THINGS) t.roll = new Euler().setFromQuaternion(t.pose, 'YXZ').z
export const by = Object.fromEntries(THINGS.map((t) => [t.id, t]))

/* the first screen: which things, what it says for each, and the role */
export const HERO = ['atlas', 'stamplx', 'sixty', 'lala', 'solos'].map((id, i) => ({ id, t: by[id], word: WORDS.hero[i][0], role: WORDS.hero[i][1] }))

/* the story. stay: screens of scrolling it stays for. gap: the way to the next. way: H lies flat on the way, V stands on its edge. years: what goes by.
   steps: where each of its steps begins, and where the last one ends */
let p = 0
export const CH = [
  { id: 'atlas', stay: 4.3, gap: 0.8, way: 'H', steps: [0.5, 1.4, 2.2, 3.25, 4.2] },
  { id: 'stamplx', stay: 2.6, gap: 1, way: 'V', years: [2026, 2021], steps: [0.3, 1.05, 1.8, 2.5] },
  { id: 'solos', stay: 0.95, gap: 0.8, way: 'H', years: [2021, 2022] },
  { id: 'lala', stay: 1.1, gap: 0.8, way: 'V', years: [2022, 2023] },
  { id: 'study', stay: 1.1, gap: 0.8, way: 'H', years: [2023, 2024] },
  { id: 'bot', stay: 1.2, gap: 0.8, way: 'V', years: [2024, 2025] },
  { id: 'sixty', stay: 1.1, gap: 0.8, way: 'H' },
  { id: 'ball', stay: 0.3, gap: 0 },
].map((c) => {
  const a = p, b = p + c.stay
  p = b + c.gap
  return { ...c, a, b, t: by[c.id] }
})
export const LAST = CH.length - 1
export const END = CH[LAST].b

/* the laptop on the way through its steps: at this point, across and up (parts of the window), size, yaw, pitch */
export const SHOT = [
  [-0.6, 0.215, -0.05, 0.9, -0.5, 0.3],
  [0.1, 0.225, 0, 0.94, -0.3, 0.16],
  [0.9, 0.236, 0.004, 1.14, -0.2, 0.06],
  [1.75, 0.246, 0.004, 1.14, 0.1, 0.06],
  [2.6, 0.236, 0.004, 1.16, -0.14, 0.05],
  [3.6, 0.246, 0.004, 1.16, 0.08, 0.05],
  [4.4, 0.23, 0, 1.02, -0.26, 0.14],
]
