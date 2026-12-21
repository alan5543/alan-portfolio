import { useSyncExternalStore } from 'react'
import { PROJECTS, type ProjectId } from './copy'

/** The visitor's stamp card. It lives in this browser only (localStorage) and never leaves it. */
export type CardState = { stamps: ProjectId[]; last: ProjectId | null; at: number }
const KEY = 'alan-card'
const EMPTY: CardState = { stamps: [], last: null, at: 0 }

function load(): CardState {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (Array.isArray(raw)) return { stamps: PROJECTS.filter((p) => raw.includes(p)), last: null, at: 0 }
  } catch { /* storage blocked or malformed: start with an empty card */ }
  return EMPTY
}

let state: CardState = typeof window === 'undefined' ? EMPTY : load()
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state.stamps)) } catch { /* private mode */ } }

/** Adds a stamp once. Returns true when it is new. */
export function stamp(id: ProjectId): boolean {
  if (state.stamps.includes(id)) return false
  state = { stamps: PROJECTS.filter((p) => p === id || state.stamps.includes(p)), last: id, at: Date.now() }
  save(); emit()
  return true
}
export function resetCard() { state = EMPTY; save(); emit() }

const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const useCard = () => useSyncExternalStore(sub, () => state, () => EMPTY)

/** The corner card shows only between the two tables: after it has left the first, before it is back on the last. */
let docked = false, home = false
const dockSubs = new Set<() => void>()
export function setDocked(v: boolean) { if (v !== docked) { docked = v; dockSubs.forEach((f) => f()) } }
export function setHome(v: boolean) { if (v !== home) { home = v; dockSubs.forEach((f) => f()) } }
const subDock = (f: () => void) => { dockSubs.add(f); return () => { dockSubs.delete(f) } }
export const useDocked = () => useSyncExternalStore(subDock, () => docked, () => false)
export const useHome = () => useSyncExternalStore(subDock, () => home, () => false)
