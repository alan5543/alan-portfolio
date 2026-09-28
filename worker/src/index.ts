/**
 * Ask Atlas Worker: POST /ask answers a question about Alan with Workers AI, grounded ONLY in
 * the Worker's own copy of the site's facts (facts.json, exported from site/src/data/content.ts).
 */
import corpusJson from './facts.json'
import {
  RESPONSE_SCHEMA, ROUTED, ROUTE_FACT, buildMessages, isLang, isSensitive, modelText, parseModelJson, sanitizeQuestion, validate,
  type AskResult, type Corpus,
} from './core'

/** Minimal shapes of the bindings we use (the real bindings satisfy them). */
export interface AiBinding { run(model: string, inputs: Record<string, unknown>): Promise<unknown> }
export interface RateLimiter { limit(opts: { key: string }): Promise<{ success: boolean }> }

export interface Env {
  AI: AiBinding
  ASK_LIMITER?: RateLimiter
  /** comma-separated extra CORS origins */
  ALLOWED_ORIGINS?: string
  MODEL?: string
  TIMEOUT_MS?: string
}

export const corpus = corpusJson as unknown as Corpus
export const DEFAULT_MODEL = '@cf/qwen/qwen3-30b-a3b-fp8'
/** Models listed as JSON-mode capable in https://developers.cloudflare.com/workers-ai/features/json-mode/ */
const JSON_MODE = new Set([
  '@cf/meta/llama-3.3-70b-instruct-fp8-fast', '@cf/meta/llama-3-8b-instruct', '@cf/meta/llama-3.1-8b-instruct',
  '@hf/nousresearch/hermes-2-pro-mistral-7b', '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b',
])
const BASE_ORIGINS = ['http://localhost:5199', 'https://alanyang.pages.dev', 'https://alan5543.github.io']
const MAX_BODY = 4096

function allowedOrigin(origin: string | null, env: Env): string | null {
  if (!origin) return null
  const extra = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean)
  return [...BASE_ORIGINS, ...extra].includes(origin) ? origin : null
}

function cors(origin: string | null): Record<string, string> {
  if (!origin) return {}
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}

function json(body: unknown, status: number, origin: string | null, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...cors(origin), ...extra },
  })
}

class Timeout extends Error {}
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let t: ReturnType<typeof setTimeout> | null = null
  return Promise.race([
    p.finally(() => { if (t !== null) clearTimeout(t) }),
    new Promise<never>((_, reject) => { t = setTimeout(() => reject(new Timeout()), ms) }),
  ])
}

export async function answer(question: string, lang: Parameters<typeof validate>[1], env: Env): Promise<AskResult> {
  // Deterministic route: never let the model speculate about visa, salary or notice period.
  if (isSensitive(question)) return { answer: ROUTED[lang], factIds: [ROUTE_FACT], abstained: true }

  const model = env.MODEL || DEFAULT_MODEL
  const inputs: Record<string, unknown> = {
    messages: buildMessages(question, lang, corpus),
    max_tokens: 400,
    temperature: 0.2,
  }
  if (JSON_MODE.has(model)) inputs.response_format = { type: 'json_schema', json_schema: RESPONSE_SCHEMA }
  const res = await withTimeout(env.AI.run(model, inputs), Number(env.TIMEOUT_MS) || 12000)
  return validate(parseModelJson(modelText(res)), lang, corpus, false)
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const originHeader = request.headers.get('Origin')
    const origin = allowedOrigin(originHeader, env)

    if (request.method === 'OPTIONS') {
      return origin ? new Response(null, { status: 204, headers: cors(origin) }) : new Response(null, { status: 403 })
    }

    if (url.pathname === '/health' && request.method === 'GET') {
      return json({ ok: true, facts: corpus.facts.length, model: env.MODEL || DEFAULT_MODEL }, 200, origin)
    }

    if (url.pathname !== '/ask') return json({ error: 'not_found' }, 404, origin)
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, origin, { Allow: 'POST, OPTIONS' })
    // A browser on a site that isn't on the allowlist gets a hard no (non-browser callers send no Origin).
    if (originHeader && !origin) return json({ error: 'origin_not_allowed' }, 403, null)

    if (env.ASK_LIMITER) {
      const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown'
      const { success } = await env.ASK_LIMITER.limit({ key: ip })
      if (!success) return json({ error: 'rate_limited' }, 429, origin, { 'Retry-After': '60' })
    }

    const len = Number(request.headers.get('Content-Length') ?? 0)
    if (len > MAX_BODY) return json({ error: 'too_large' }, 413, origin)
    let body: { question?: unknown; lang?: unknown }
    try {
      const raw = await request.text()
      if (raw.length > MAX_BODY) return json({ error: 'too_large' }, 413, origin)
      body = JSON.parse(raw)
    } catch {
      return json({ error: 'bad_json' }, 400, origin)
    }
    const question = sanitizeQuestion(body?.question)
    const lang = isLang(body?.lang) ? body.lang : 'en'
    if (!question) return json({ error: 'empty_question' }, 400, origin)

    try {
      const result = await answer(question, lang, env)
      return json({ ...result, model: env.MODEL || DEFAULT_MODEL, facts: corpus.facts.length }, 200, origin)
    } catch (e) {
      if (e instanceof Timeout) return json({ error: 'timeout' }, 504, origin)
      console.error('ask failed', e instanceof Error ? e.message : e)
      return json({ error: 'upstream' }, 502, origin)
    }
  },
}
