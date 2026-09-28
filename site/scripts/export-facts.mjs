#!/usr/bin/env node
/**
 * Export the Ask Atlas corpus (facts, their refs and entity names) from src/data/content.ts
 * into ../worker/src/facts.json, so the Worker holds its own copy and never trusts the client.
 *
 * content.ts only has type-level imports, so Node's built-in TypeScript type stripping
 * (Node >= 22.18 / 23.6) can import it directly. No tsx or esbuild needed.
 * Usage: npm run export-facts
 */
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const src = resolve(here, '../src/data/content.ts')
const out = resolve(here, '../../worker/src/facts.json')

const { facts, refs, entities } = await import(pathToFileURL(src).href)

const LANGS = ['en', 'zh-Hant', 'zh-Hans']
const all = (v) => Object.fromEntries(LANGS.map((l) => [l, typeof v === 'string' ? v : (v[l] ?? v.en)]))

const data = {
  source: 'site/src/data/content.ts',
  exportedAt: new Date().toISOString(),
  facts: facts.map((f) => ({
    id: f.id,
    text: all(f.text),
    refs: f.refs,
    entities: f.entities.map((id) => {
      const e = entities.find((x) => x.id === id)
      return { id, name: e ? all(e.name).en : id }
    }),
  })),
  refs: refs.map((r) => ({ id: r.id, title: r.title, publisher: r.publisher })),
}

writeFileSync(out, JSON.stringify(data, null, 2) + '\n')
console.log(`export-facts: ${data.facts.length} facts, ${data.refs.length} refs -> ${out}`)
