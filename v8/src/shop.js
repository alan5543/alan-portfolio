// Stamplx: the stamp card and the pack, put together from pieces of the real screens.
import { PI, clamp, mix, out, seg, soft } from './base.js'

export const SIZE = [900, 1950]
const SLOT = [711, 840].flatMap((y) => [201, 367, 533, 699].map((x) => [x, y])), D = 106
/* what changes with the count: where on the card, how big, and where in the sheet. The sheet holds one row for each count from two to seven */
const PART = [[656, 165, 138, 102, 542, 0], [38, 387, 542, 38, 0, 0], [757, 519, 33, 56, 542, 102], [723, 950, 82, 30, 575, 102], [306, 1100, 508, 186, 0, 38]], ROW = 224

/** n: how many stamps, one to seven. k: how far the last one has come down */
export function drawCard(x, card, bits, n, k) {
  x.drawImage(card, 0, 0)
  const told = k < 0.45 ? n - 1 : n
  if (told > 1) for (const [px, py, w, h, sx, sy] of PART) x.drawImage(bits, sx, sy + (told - 2) * ROW, w, h, px, py, w, h)
  for (let i = 1; i < n; i++) {
    const e = i === n - 1 ? out(k) : 1, d = D * mix(2.1, 1, e)
    x.save()
    x.globalAlpha = clamp(e * 1.6)
    x.translate(...SLOT[i])
    x.rotate(((i * 37) % 11 - 5) * 0.05 + (1 - e) * 0.5)
    x.beginPath()
    x.arc(0, 0, d / 2 - 0.6, 0, 7)
    x.clip()
    x.drawImage(card, SLOT[0][0] - D / 2, SLOT[0][1] - D / 2, D, D, -d / 2, -d / 2, d, d)
    x.restore()
  }
}

/** the pack: its strip is torn off, three cards come up and turn over. t: seconds since the tear began */
export const OPEN = 2.3
export function drawPack(x, pack, bits, t) {
  x.globalAlpha = 1
  x.drawImage(pack, 0, 0)
  if (t <= 0) return
  const tear = soft(seg(t, 0, 0.5)), fall = seg(t, 0.45, 1.05) ** 2, rise = out(seg(t, 0.5, 1.2))
  x.fillStyle = '#0b2e18'
  x.fillRect(200, 590, 500, 620)
  x.fillRect(0, 1640, 900, 250)
  const piece = (sx, sy, w, h, px, py, wide, high, lean, a = 1) => {
    if (a <= 0) return
    x.save()
    x.globalAlpha = a
    x.translate(px, py)
    x.rotate(lean)
    x.drawImage(bits, sx, sy, w, h, -w * wide / 2, -h * high / 2, w * wide, h * high)
    x.restore()
  }
  // the outer two first, the one in the middle on top
  ;[[0, 208, -0.13, 0.84, 1040], [2, 692, 0.13, 0.84, 1040], [1, 450, 0, 1.16, 1000]].forEach(([offer, to, lean, size, down], i) => {
    if (!rise) return
    const over = seg(t, 1.25 + i * 0.22, 1.65 + i * 0.22), s = mix(0.78, size, rise)
    piece(over > 0.5 ? 360 * (offer + 1) : 0, 0, 360, 583, mix(450, to, rise), mix(960, down, rise), s * Math.max(0.03, Math.abs(Math.cos(over * PI))), s, lean * rise)
  })
  piece(0, 583, 413, 498, 449.5, 940 + fall * 900, 1, 1, fall * 0.22, 1 - fall)
  piece(420, 583, 409, 96, 450.5 + tear * 380, 661 - tear * 240, 1, 1, tear * 0.8, 1 - tear ** 3)
}
