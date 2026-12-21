// node tools/pack.mjs <render dir> <pixels per cm> name:span [name:span ...]
// Trims each render, writes it as webp into the site, and records its size and place in centimetres in table.json.
// "span" is the width of the picture in centimetres, as set in the Blender script.
import sharp from 'sharp'
import { statSync, writeFileSync, existsSync, readFileSync } from 'fs'
import { fileURLToPath } from 'url'
const site = fileURLToPath(new URL('../../site/', import.meta.url))
const out = site + 'public/v5/table', manifest = site + 'src/v5/table.json'
const [,, src, ppcS, ...items] = process.argv
const M = existsSync(manifest) ? JSON.parse(readFileSync(manifest, 'utf8')) : {}
const r3 = (v) => Math.round(v * 1000) / 1000
let total = 0
for (const it of items) { const [n, spanS] = it.split(':'); const span = +spanS; M[n] = M[n] ?? {}
  for (const k of ['o', 's']) { const f = `${src}/${k}_${n}.png`; if (!existsSync(f)) continue
    const img = sharp(f).ensureAlpha(); const { data, info } = await img.raw().toBuffer({ resolveWithObject: true }); const { width: W, height: H } = info; const thr = k === 'o' ? 6 : 12
    let x0 = W, y0 = H, x1 = 0, y1 = 0
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > thr) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, cm = span / W; const target = Math.round(w * cm * (+ppcS) * (k === 'o' ? 1 : .42)); const o = `${out}/${k === 'o' ? n : n + '-shadow'}.webp`
    let p = sharp(data, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: w, height: h }).resize({ width: Math.min(target, w) })
    if (k === 's') { const { data: d2, info: i2 } = await p.raw().toBuffer({ resolveWithObject: true }); for (let q = 0; q < d2.length; q += 4) { d2[q] = 6; d2[q + 1] = 14; d2[q + 2] = 60; const a = d2[q + 3], t = Math.min(1, Math.max(0, (a - 9) / 46)); d2[q + 3] = Math.round(a * t * t * (3 - 2 * t)) } p = sharp(d2, { raw: { width: i2.width, height: i2.height, channels: 4 } }).webp({ quality: 40, alphaQuality: 82, effort: 6 }) }
    else p = p.webp({ quality: 84, alphaQuality: 90, effort: 6, smartSubsample: true })
    await p.toFile(o); const b = statSync(o).size; total += b
    M[n][k] = { w: r3(w * cm), h: r3(h * cm), x: r3(((x0 + x1 + 1) / 2 - W / 2) * cm), y: r3(((y0 + y1 + 1) / 2 - H / 2) * cm) }
    console.log(n, k, Math.min(target, w), Math.round(b / 1024) + 'K') } }
writeFileSync(manifest, JSON.stringify(M, null, 1)); console.log('total', Math.round(total / 1024) + 'K')
