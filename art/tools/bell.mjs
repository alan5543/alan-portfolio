// node tools/bell.mjs <render dir>   → the bell up and pressed, trimmed to the same box
import sharp from 'sharp'
import { fileURLToPath } from 'url'
const src = process.argv[2], out = fileURLToPath(new URL('../../site/public/v5/', import.meta.url))
const { info } = await sharp(`${src}/o_bellup.png`).trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 4 }).toBuffer({ resolveWithObject: true })
const box = { left: -info.trimOffsetLeft, top: -info.trimOffsetTop, width: info.width, height: info.height }
for (const [i, o] of [['bellup', 'bell'], ['bellpress', 'bell-down']]) {
  await sharp(`${src}/o_${i}.png`).extract(box).resize({ width: 560 }).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`${out}${o}.webp`)
}
