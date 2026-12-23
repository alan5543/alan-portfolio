// Small helpers, the words of this language, and what everybody needs to know about the window.
import { Euler, Quaternion, Vector3 } from 'three'

export const $ = (s, e = document) => e.querySelector(s)
export const $$ = (s, e = document) => [...e.querySelectorAll(s)]
export const root = document.documentElement
export const file = (path) => new URL(path, import.meta.url).href
export const WORDS = JSON.parse($('#words').textContent)

export const PI = Math.PI
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const seg = (p, a, b) => clamp((p - a) / (b - a))
export const mix = (a, b, t) => a + (b - a) * t
export const ease = (x) => x * x * x * (x * (6 * x - 15) + 10)
export const soft = (x) => x * x * (3 - 2 * x)
export const out = (x) => 1 - (1 - x) ** 3

export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
export const Q = (yaw = 0, pitch = 0, roll = 0) => new Quaternion().setFromEuler(new Euler(pitch, yaw, roll, 'YXZ'))
export const X = (a) => new Quaternion().setFromAxisAngle(V(1), a)
export const Y = (a) => new Quaternion().setFromAxisAngle(V(0, 1), a)
export const Z = (a) => new Quaternion().setFromAxisAngle(V(0, 0, 1), a)

/** the window, in pixels (W, H) and in the units of the scene (VW, VH); tall: the thing stands above or below the words, not beside them */
export const view = { W: 0, H: 0, VW: 0, VH: 0, tall: false, now: 0, paused: false }
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const touch = matchMedia('(hover: none)').matches
/** nothing moves by itself */
export const quiet = () => calm || view.paused
/** a step from a towards b that does not depend on the frame rate */
export const toward = (a, b, rate, dt) => a + (b - a) * (calm ? 1 : 1 - Math.exp(-dt * rate))
