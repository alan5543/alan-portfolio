// Makes dist/: one page per language from src/index.html and src/words.txt, one script, one stylesheet, lighter 3D files.
// Everything is made in a folder of its own first, so a build that stops leaves the last good dist/ alone.
import fs from 'node:fs'
import path from 'node:path'
import { build, transform } from 'esbuild'
import { NodeIO, PropertyType, Logger } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions'
import { dedup, prune, quantize, reorder, simplify, weld } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'

const OUT = 'dist', D = 'dist.new', SITE = 'https://alanyang.pages.dev/'
const EMAIL = 'kai.y.yang@mail.mcgill.ca'
const LANGS = [
  { code: 'en', dir: '', short: 'EN', name: 'English' },
  { code: 'zh-Hant', dir: 'zh-hant/', short: '繁', name: '繁體中文' },
  { code: 'zh-Hans', dir: 'zh-hans/', short: '简', name: '简体中文' },
]
fs.rmSync(D, { recursive: true, force: true })
fs.mkdirSync(D)
for (const d of ['t', 'fonts', 'resume']) fs.cpSync('src/' + d, `${D}/${d}`, { recursive: true, filter: (f) => !f.endsWith('.DS_Store') })

/* ---- words: every English sentence needs its two translations, or the build stops ---- */
const dict = new Map(fs.readFileSync('src/words.txt', 'utf8').trim().split(/\n\n+/).map((entry) => {
  const lines = entry.split('\n')
  if (lines.length !== 3) throw Error('words.txt: ' + entry)
  return [lines[0], lines.slice(1)]
}))
const used = new Set(), missing = new Set()
/* the same in every language */
const KEEP = new Set([
  'Alan Yang', 'GitHub', 'LinkedIn', 'Google Play', 'Beever Atlas', 'Stamplx', '60AI', 'BotOrNot', 'Lalamove', 'Solos', 'AI', 'GPT-4o', 'Kotlin', 'Mila', 'CES 2022', 'McGill', 'McGill UAsk', 'Telegram Travel Agent', 'BeeverBench', 'FLAN-Phi-2', 'TinyReview', 'NewsPoint',
  'website', 'summary_large_image', 'width=device-width, initial-scale=1, viewport-fit=cover', EMAIL,
  'Python, TypeScript, React, React Native, Swift, Kotlin, FastAPI, Node.js, PostgreSQL, Neo4j, Docker, AWS',
  'atlas', 'stamplx', 'sixty', 'bot', 'lala', 'solos', 'study', 'ball',
  ...LANGS.flatMap((l) => [l.short, l.name]),
])
function say(s, l) {
  if (!l || KEEP.has(s) || /^[\d.%]+$|^#[\da-f]{6}$/.test(s)) return s
  const t = dict.get(s)
  if (!t) { missing.add(s); return s }
  used.add(s)
  return t[l - 1]
}

/* Chinese may only break between words. The splitter cuts some in two, and small words must not start a line */
const HAN = /\p{Script=Han}/u, splitter = LANGS.map(({ code }) => new Intl.Segmenter(code, { granularity: 'word' }))
const WHOLE = /工程[師师]|口袋老[師师]|街[坊边]小店|用得[着上]|寫信給我|写信给我|被[騙骗][倒過过]|[創创][辦始]人|技[術术][總总][監监]|感[測]器|[傳传]感器|程式碼|[卷][積积]神[經经][網网][絡络]|神[經经][網网][絡络]|智能[眼體体][鏡镜]?|機械人|机器人|[機机]器[學学][習习]|印花卡|集章卡|教科[書书]|中[學学]|真人|完整版|精[簡简]版|[創创][業业]|[顧顾]客|客人|客[戶户]|[電电]腦科學|计算机|[碩硕]士|[學学]士|[畢毕][業业]帽|[問问]答平台|伺服器|服[務务]器|[獎奖][學学]金|二[維维][碼码]|店[舖铺]|司[機机][版端]|客人版|用[戶户]端|海[報报]|教授|[優优][異异][獎奖]|[優优]惠/g
const TAIL = /^[的了吧嗎吗着地得裏里上呢過过們们個个]/
function breaks(s, l) {
  const no = new Set()
  for (const m of s.matchAll(WHOLE)) for (let i = 1; i < m[0].length; i++) no.add(m.index + i)
  let o = '', last = ''
  for (const { segment: w, index: i } of splitter[l].segment(s)) {
    if (last && HAN.test(last.at(-1)) && HAN.test(w[0]) && !no.has(i) && !TAIL.test(w)) o += '<wbr>'
    o += w
    last = w
  }
  return o.replace(/(\d) (?=\p{Script=Han})/gu, '$1\u00a0').replace(/(第|[滿满]分) (?=\d)/g, '$1\u00a0')
}
const whole = (s) => s.replace(/GPT-4o|co-founder/g, '<span class="nb">$&</span>')

/* ---- one page ---- */
function page(src, l) {
  const { code, dir, short } = LANGS[l], up = l ? '../' : '', url = SITE + dir
  const walk = (o) => (typeof o === 'number' ? o : typeof o === 'string' ? say(o, l) : Array.isArray(o) ? o.map(walk) : Object.fromEntries(Object.entries(o).map(([k, v]) => [k, walk(v)])))
  let big = false, inHead = true, quoted = '', closed = false // big: a large heading, which breaks after a comma and not between any two words
  const token = /<script type="application\/json" id="words">(.*?)<\/script>|<(style|script)\b.*?<\/\2>|<[^>]+>|[^<]+/gs
  return src.replaceAll('<!--write-->', `<p class="write">Want to know more? Write to me. <a href="mailto:${EMAIL}">${EMAIL}</a></p>`).replace(token, (m, json) => {
    if (json) return `<script type="application/json" id="words">${JSON.stringify(walk(JSON.parse(json)))}</script>`
    if (m[0] === '<') {
      if (/^<h2\b|^<h3 class="part"/.test(m)) big = true
      if (/^<\/h[23]>/.test(m)) big = false
      if (m === '<body>') inHead = false
      const real = m.match(/^<(q|blockquote)\b.*lang="en"/) // a real post stays as it was written
      if (real) quoted = `</${real[1]}>`
      if (m === quoted) quoted = ''
      return m
        .replace(/\b(aria-label|alt|data-t|content|placeholder)="([^"]+)"/g, (_, k, v) => `${k}="${say(v, l)}"`)
        .replace(/\b(href|src)="(?=(t|m|fonts|resume|style|plain|film)[/.])/g, `$1="${up}`)
    }
    const s = m.trim()
    if (!s || quoted) return m
    let t = say(s, l)
    if (!inHead) { if (l && !big) t = breaks(t, l); t = whole(t) }
    if (l && big) t = t.match(/[^，]+(，|$)/g).map((p) => `<span class="nb">${p}</span>`).join('<wbr>') // Safari needs to be told where
    t = m.replace(s, () => t)
    if (l && closed) t = t.trimStart() // a full-width mark brings its own space
    closed = l > 0 && /[，。、？！：；」）]\s*$/.test(t)
    return closed ? t.trimEnd() : t
  })
    .replace('<html lang="en"', `<html lang="${code}"`)
    .replace('<!--address-->', `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}t/share-${code.toLowerCase()}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`)
    .replace('<!--alternates-->', LANGS.map((o) => `<link rel="alternate" hreflang="${o.code}" href="${SITE}${o.dir}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${SITE}">`)
    .replace('<!--language-->', `<details class="lang"><summary><span class="sr">${say('Language', l)} </span>${short}</summary><ul>${LANGS.map((o, i) => `<li><a href="${up}${o.dir || (l ? '' : './')}" lang="${o.code}" hreflang="${o.code}"${i === l ? ' aria-current="true"' : ''}>${o.name}</a></li>`).join('')}</ul></details>`)
}
const src = fs.readFileSync('src/index.html', 'utf8')
LANGS.forEach(({ dir }, l) => { fs.mkdirSync(`${D}/${dir}`, { recursive: true }); fs.writeFileSync(`${D}/${dir}index.html`, page(src, l)) })
if (missing.size) { console.error('Not translated:\n' + [...missing].join('\n')); if (!process.env.DRAFT) process.exit(1) } // DRAFT=1 shows the page all the same
const idle = [...dict.keys()].filter((k) => !used.has(k))
if (idle.length) console.log('No longer on the page:\n' + idle.join('\n') + '\n')

/* ---- for search engines, and for addresses that do not exist ---- */
fs.writeFileSync(`${D}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`)
fs.writeFileSync(`${D}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${LANGS.map(({ dir }) => `<url><loc>${SITE}${dir}</loc></url>`).join('')}</urlset>\n`)
fs.copyFileSync('src/404.html', `${D}/404.html`)

/* ---- script and style ---- */
await build({ entryPoints: ['src/film.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: `${D}/film.js`, legalComments: 'none' })
for (const f of ['style.css', 'plain.css']) fs.writeFileSync(`${D}/${f}`, (await transform(fs.readFileSync('src/' + f, 'utf8'), { loader: 'css', minify: true, target: 'safari16' })).code)

/* ---- 3D: only what the page needs, positions rounded to a hundredth of a millimetre, packed ---- */
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready])
fs.mkdirSync(`${D}/m`)
const quietly = new Logger(Logger.Verbosity.ERROR), isScreen = (p) => /^screen/.test(p.getMaterial()?.getName() || '')
const io = new NodeIO().setLogger(quietly).registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
for (const f of fs.readdirSync('src/m').filter((n) => n.endsWith('.glb'))) {
  const doc = (await io.read('src/m/' + f)).setLogger(quietly), r = doc.getRoot(), glasses = f === 'glasses.glb'
  const names = () => r.listMaterials().map((m) => m.getName()).sort().join(), parts = () => r.listMeshes().flatMap((m) => m.listPrimitives()), before = names()
  for (const x of r.listExtensionsUsed()) x.dispose()
  for (const p of parts()) if (!isScreen(p)) for (const s of p.listSemantics()) if (s.startsWith('TEXCOORD')) p.setAttribute(s, null)
  await doc.transform(
    prune({ keepLeaves: true, keepAttributes: true }),
    dedup({ propertyTypes: [PropertyType.ACCESSOR] }), // materials that look alike have different names, and the page needs them
    weld(),
    ...(glasses ? [] : [simplify({ simplifier: MeshoptSimplifier, ratio: 0.35, error: 0.00035 })]), // the glasses are glossy: fewer triangles show as dents
    reorder({ encoder: MeshoptEncoder }),
    quantize({ pattern: /^(NORMAL|TEXCOORD_0)$/, quantizeNormal: glasses ? 12 : 8, quantizeTexcoord: 14 }),
  )
  for (const p of parts()) { const v = p.getAttribute('POSITION').getArray(); for (let i = 0; i < v.length; i++) v[i] = Math.round(v[i] * 1024) / 1024 }
  if (names() !== before) throw Error(`${f} lost a material: ${before} -> ${names()}`)
  if (f !== 'poster.glb') for (const p of parts()) if (isScreen(p) && !p.getAttribute('TEXCOORD_0')) throw Error(f + ' lost its screen coordinates')
  doc.createExtension(KHRMeshQuantization).setRequired(true)
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER })
  await io.write(`${D}/m/${f}`, doc)
}

/* ---- all is well: put it in place ---- */
fs.mkdirSync(OUT, { recursive: true })
for (const f of fs.readdirSync(OUT)) fs.rmSync(`${OUT}/${f}`, { recursive: true })
for (const f of fs.readdirSync(D)) fs.renameSync(`${D}/${f}`, `${OUT}/${f}`)
fs.rmdirSync(D)
const size = (p) => (fs.statSync(p).isDirectory() ? fs.readdirSync(p).reduce((a, f) => a + size(path.join(p, f)), 0) : fs.statSync(p).size)
for (const f of fs.readdirSync(OUT)) console.log(f.padEnd(12), Math.round(size(`${OUT}/${f}`) / 1024) + ' KB')
