// What the laptop shows when somebody asks about Alan: an answer with its sources, drawn on a canvas so that it stays sharp.
// It looks like the app in the pictures around it, only larger, so that it can be read on a phone.
import { clamp, out } from './base.js'
import { by } from './things.js'

const W = 1240, H = 775, RAIL = 64, SIDE = 806, TOP = 82
const BACK = '#f5f8fc', PAPER = '#ffffff', LINE = '#dbe4ec', TEXT = '#0f1720', DIM = '#566473', BUBBLE = '#dde7ef', CHIP = '#e1eafd', BLUE = '#2456c9', TEAL = '#0b4f6c'

/** app: a picture of the app; its narrow bar on the left is used as it is. part: how much of the picture that is */
export function makeScreen(words, font, app, part) {
  const canvas = document.createElement('canvas'), x = canvas.getContext('2d')
  canvas.width = W
  canvas.height = H
  const type = (px, weight) => { x.font = `${weight} ${px}px ${font}` }
  const box = (px, py, w, h, r, color, line) => { x.beginPath(); x.roundRect(px, py, w, h, r); x.fillStyle = color; x.fill(); if (line) { x.strokeStyle = LINE; x.lineWidth = 2; x.stroke() } }
  const put = (s, px, py, color, wide) => { x.fillStyle = color; x.fillText(s, px, py, wide) }
  /** the number of a source */
  const mark = (px, py, n) => {
    box(px, py, 36, 38, 9, CHIP)
    type(26, 640)
    x.textAlign = 'center'
    put(n, px + 18, py + 20, BLUE)
    x.textAlign = 'left'
  }

  function frame(n) {
    x.globalAlpha = 1
    x.fillStyle = BACK
    x.fillRect(0, 0, W, H)
    const { image } = app()
    x.drawImage(image, 0, 0, image.width * part, image.height * 0.9, 0, 0, RAIL, H * 0.9)
    x.fillStyle = PAPER
    x.fillRect(RAIL, 0, W - RAIL, TOP)
    x.fillStyle = LINE
    x.fillRect(RAIL - 2, 0, 2, H)
    x.fillRect(RAIL, TOP - 2, W - RAIL, 2)
    x.fillRect(SIDE, TOP, 2, H - TOP)
    x.textBaseline = 'middle'
    x.textAlign = 'left'
    type(32, 680)
    put(words.title, RAIL + 34, TOP / 2, TEXT)
    type(28, 680)
    put(words.sources, SIDE + 30, TOP + 44, TEXT)
    const w = x.measureText(words.sources).width
    type(26, 500)
    put(n, SIDE + 30 + w + 14, TOP + 44, DIM)
    box(RAIL + 28, H - 84, SIDE - RAIL - 56, 58, 16, PAPER, true)
    type(22, 500)
    put(words.written, RAIL + 50, H - 54, DIM, SIDE - RAIL - 100)
  }

  /* an answer in pieces: { w } a word, a space or a mark of punctuation, { n } the number of a source. go: a line may start here */
  const HAN = /[\p{Script=Han}，。、？！：]$/u, CLOSES = /^[.,?!:;’，。、？！：]/, cutter = new Intl.Segmenter(document.documentElement.lang || 'en', { granularity: 'word' })
  function pieces(s) {
    const all = s.split(/(\[\d\])/).flatMap((p) => (/^\[\d\]$/.test(p) ? { n: +p[1] } : [...cutter.segment(p)].map((o) => ({ w: o.segment }))))
    all.forEach((p, i) => { const before = all[i - 1]?.w || ''; p.go = !!p.w?.trim() && !CLOSES.test(p.w) && (/\s$/.test(before) || HAN.test(before) || HAN.test(p.w)) })
    return all
  }

  /** a: { q, a, s: [[id, line], …] }, t: seconds since it was asked */
  function ask(a, t) {
    frame(a.s.length)
    type(32, 600)
    const qw = x.measureText(a.q).width + 56, qk = out(clamp(t / 0.3)), drop = (1 - qk) * 18, qx = SIDE - 28 - qw
    x.globalAlpha = qk
    box(qx, TOP + 24 + drop, qw, 66, 16, BUBBLE)
    put(a.q, qx + 28, TOP + 58 + drop, TEXT)
    x.globalAlpha = 1

    // the answer, typed
    const LEFT = RAIL + 32, END = SIDE - 24, LINE_ = 63, all = pieces(a.a), long = (p) => (p.n ? 2 : p.w.length), total = all.reduce((n, p) => n + long(p), 0), upto = clamp((t - 0.4) / 0.9) * total
    type(44, 520)
    for (const p of all) p.width = p.n ? 44 : x.measureText(p.w).width
    let cx = LEFT, cy = TOP + 154, n = 0
    all.forEach((p, i) => {
      if (p.go) {
        let w = p.width
        for (let j = i + 1; j < all.length && !all[j].go; j++) w += /^\s+$/.test(all[j].w || '') && (!all[j + 1] || all[j + 1].go) ? 0 : all[j].width
        if (cx + w > END) { cx = LEFT; cy += LINE_ }
      }
      if (n < upto && p.n) {
        const k = out(clamp((t - 0.4 - 0.9 * n / total) / 0.22))
        x.save()
        x.translate(cx + 22, cy - 1)
        x.scale(k, k)
        mark(-18, -19, p.n)
        x.restore()
        type(44, 520)
      } else if (n < upto) put(p.w.slice(0, Math.ceil(upto - n)), cx, cy, TEXT)
      cx += p.width
      n += long(p)
    })

    // where it came from
    const wide = W - SIDE - 48
    let next = TOP + 82
    a.s.forEach(([id, line], i) => {
      const k = out(clamp((t - 1.35 - i * 0.14) / 0.4)), px = SIDE + 26 + (1 - k) * 30, py = next
      type(27, 500)
      const lines = wrap(line, wide - 48), high = 104 + lines.length * 38
      next += high + 16
      if (k <= 0) return
      x.globalAlpha = k
      box(px, py, wide, high, 16, PAPER, true)
      mark(px + 24, py + 24, i + 1)
      type(30, 660)
      put(by[id].name || words.ball, px + 76, py + 44, TEAL)
      type(27, 500)
      lines.forEach((l, j) => put(l, px + 24, py + 96 + j * 38, TEXT))
      x.globalAlpha = 1
    })
  }
  /** a line that is too long goes on in the next one */
  function wrap(s, w) {
    const lines = ['']
    for (const { segment } of cutter.segment(s)) {
      if (x.measureText(lines.at(-1) + segment).width > w && segment.trim() && !CLOSES.test(segment)) lines.push('')
      if (lines.at(-1) || segment.trim()) lines[lines.length - 1] += segment
    }
    return lines
  }
  return { canvas, ask }
}
