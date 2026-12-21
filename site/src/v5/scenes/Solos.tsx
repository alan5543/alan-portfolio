import { useEffect, useRef, useState } from 'react'
import { useCopy } from '../copy'
import { Facts } from '../bits'
import { Head, Scene } from './Scene'
import type { Pose, mountGlasses } from './glasses3d'

type State = 'still' | 'down' | 'up' | 'turn' | 'tilt'
const KEY = ['#1b55e2', '#d8400f', '#14161b']
/** A few rules in place of the trained network: the largest angle wins. */
const read = (p: Pose): State => (Math.abs(p.roll) > 11 ? 'tilt' : p.pitch > 11 ? 'down' : p.pitch < -9 ? 'up' : Math.abs(p.yaw) > 15 ? 'turn' : 'still')
/** Before anyone drags them, the glasses act out a few seconds of a day at a desk. */
const DEMO: (Pose & { t: number })[] = [
  { t: 0, pitch: 0, yaw: 0, roll: 0 }, { t: 1.6, pitch: 0, yaw: 0, roll: 0 }, { t: 2.4, pitch: 24, yaw: 3, roll: 2 }, { t: 4.4, pitch: 26, yaw: 2, roll: 3 }, { t: 5.2, pitch: 1, yaw: 0, roll: 0 },
  { t: 6.2, pitch: 1, yaw: 34, roll: -2 }, { t: 7.4, pitch: 2, yaw: -30, roll: 2 }, { t: 8.4, pitch: 0, yaw: 0, roll: 0 }, { t: 9.4, pitch: 3, yaw: -6, roll: 19 }, { t: 11, pitch: 3, yaw: -5, roll: 18 }, { t: 12, pitch: 0, yaw: 0, roll: 0 }, { t: 13.4, pitch: 0, yaw: 0, roll: 0 },
]
const ease = (t: number) => t * t * (3 - 2 * t)
function demo(t: number): Pose {
  const s = t % DEMO[DEMO.length - 1].t, i = Math.max(1, DEMO.findIndex((k) => k.t > s)), a = DEMO[i - 1], b = DEMO[i], k = ease((s - a.t) / (b.t - a.t))
  return { pitch: a.pitch + (b.pitch - a.pitch) * k, yaw: a.yaw + (b.yaw - a.yaw) * k, roll: a.roll + (b.roll - a.roll) * k }
}

export function Solos() {
  const c = useCopy()
  const s = c.solos
  const stage = useRef<HTMLDivElement>(null)
  const plot = useRef<HTMLCanvasElement>(null)
  const nums = useRef<(HTMLElement | null)[]>([])
  const [state, setState] = useState<State>('still')

  useEffect(() => {
    const host = stage.current!, cv = plot.current!, ctx = cv.getContext('2d')!
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let g3: Awaited<ReturnType<typeof mountGlasses>> | null = null
    let dead = false, on = false, raf = 0, t0 = 0, used = false, loading = false
    const now: Pose = { pitch: 0, yaw: 0, roll: 0 }, want: Pose = { pitch: 0, yaw: 0, roll: 0 }
    let drag: { x: number; y: number; side: number; from: Pose } | null = null
    const hist: number[][] = []

    const draw = () => {
      const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, window.devicePixelRatio)
      if (cv.width !== w * d) { cv.width = w * d; cv.height = h * d }
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h)
      ctx.strokeStyle = 'rgb(20 22 27 / .22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke()
      const max = 260
      while (hist.length > max) hist.shift()
      KEY.forEach((col, k) => {
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath()
        hist.forEach((v, i) => { const x = w - (hist.length - i) * (w / max), y = h / 2 - Math.max(-46, Math.min(46, v[k])) * (h / 100); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y) })
        ctx.stroke()
      })
    }
    const tick = (t: number) => {
      raf = 0; if (!on || dead) return
      t0 ||= t
      if (!used && !calm) Object.assign(want, demo((t - t0) / 1000))
      for (const k of ['pitch', 'yaw', 'roll'] as const) now[k] += (want[k] - now[k]) * (drag ? 0.28 : 0.1)
      // a real sensor is never quite still
      const j = () => (calm ? 0 : (Math.random() - 0.5) * 0.9)
      hist.push([now.pitch + j(), now.yaw + j(), now.roll + j()])
      g3?.draw(now); draw(); setState(read(now))
      ;[now.pitch, now.yaw, now.roll].forEach((v, i) => { const el = nums.current[i]; if (el) el.textContent = `${Math.round(v)}°` })
      raf = requestAnimationFrame(tick)
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(tick) }
    const load = async () => {
      if (loading) return; loading = true
      try {
        const m = await (await import('./glasses3d')).mountGlasses(host)
        if (dead) { m.stop(); return }
        g3 = m; host.classList.add('is-live'); go()
      } catch { /* no WebGL: the picture stays */ }
    }
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { void load(); near.disconnect() } }, { rootMargin: '900px 0px' })
    const seen = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) go() }, { rootMargin: '80px 0px' })
    near.observe(host); seen.observe(host)

    const down = (e: PointerEvent) => {
      const r = host.getBoundingClientRect(); used = true; host.classList.add('is-used')
      drag = { x: e.clientX, y: e.clientY, side: ((e.clientX - r.left) / r.width) * 2 - 1, from: { ...now } }; host.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!drag) return
      const r = host.getBoundingClientRect(), dx = ((e.clientX - drag.x) / r.width) * 130, dy = ((e.clientY - drag.y) / r.height) * 90
      // pulled by a temple the head tilts, pulled by the middle it nods
      const temple = Math.abs(drag.side) > 0.28 && Math.abs(dy) > Math.abs(dx) * 1.2
      want.yaw = Math.max(-62, Math.min(62, drag.from.yaw + dx))
      if (temple) want.roll = Math.max(-34, Math.min(34, drag.from.roll - Math.sign(drag.side) * dy))
      else want.pitch = Math.max(-28, Math.min(38, drag.from.pitch + dy))
    }
    const up = () => { drag = null; want.pitch = want.yaw = want.roll = 0 }
    host.addEventListener('pointerdown', down); host.addEventListener('pointermove', move); host.addEventListener('pointerup', up); host.addEventListener('pointercancel', up)
    const key = (e: KeyboardEvent) => {
      const m: Record<string, [keyof Pose, number]> = { ArrowLeft: ['yaw', -14], ArrowRight: ['yaw', 14], ArrowUp: ['pitch', -10], ArrowDown: ['pitch', 10], q: ['roll', 10], e: ['roll', -10] }
      const k = m[e.key]; if (!k) return
      e.preventDefault(); used = true; host.classList.add('is-used'); want[k[0]] = Math.max(-50, Math.min(50, want[k[0]] + k[1]))
    }
    host.addEventListener('keydown', key); host.addEventListener('blur', up)
    return () => {
      dead = true; cancelAnimationFrame(raf); near.disconnect(); seen.disconnect(); g3?.stop()
      host.removeEventListener('pointerdown', down); host.removeEventListener('pointermove', move); host.removeEventListener('pointerup', up); host.removeEventListener('pointercancel', up); host.removeEventListener('keydown', key); host.removeEventListener('blur', up)
    }
  }, [])

  return (
    <Scene id="solos">
      <Head id="solos" line={s.line} role={s.role} />
      <div className="sol" data-core>
        <div className="sol__stage" ref={stage} tabIndex={0} role="application" aria-label={s.drag}>
          <img src="v5/table/glasses-front.webp" alt="" loading="lazy" />
          <p className="sol__drag" aria-hidden>{s.drag}</p>
        </div>
        <div className="sol__read">
          <div><p>{s.reads}</p><p className="sol__state">{s.states[state]}</p></div>
          <div className="sol__plot" aria-hidden>
            <canvas ref={plot} />
            <p className="sol__key">{s.axes.map((a, i) => <span key={a} style={{ '--k': KEY[i] } as React.CSSProperties}>{a} <b ref={(el) => { nums.current[i] = el }}>0°</b></span>)}</p>
          </div>
        </div>
      </div>
      <div className="foot2"><Facts items={s.facts} /><div className="foot2__r"><p className="fine">{s.toy}</p></div></div>
    </Scene>
  )
}
