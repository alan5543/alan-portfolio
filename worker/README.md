# Ask Atlas Worker

A Cloudflare Worker that gives the site's Ask Atlas an optional **AI answer**. It uses Workers AI and is grounded **only** in the Worker's own copy of the site's 26 facts (`src/facts.json`). The client never sends facts, and the Worker would ignore them if it did.

- `POST /ask` takes `{ "question": string, "lang": "en" | "zh-Hant" | "zh-Hans" }` and returns `{ answer, factIds, abstained, model, facts }`.
- `GET /health` returns `{ ok, facts, model }`.

## Deploy (owner steps)

1. `cd worker && npm i && npx wrangler login`
2. `npx wrangler deploy`
   Wrangler prints a URL like `https://atlas-ask.<your-subdomain>.workers.dev`.
   To check it, run `curl https://atlas-ask.<sub>.workers.dev/health`.
3. Copy that URL into `site/.env.production`:
   ```
   VITE_ATLAS_API_URL=https://atlas-ask.<your-subdomain>.workers.dev
   ```
   To try it locally against the dev server, put the same line in `site/.env.local` and restart `npm run dev`.
4. Rebuild the site: `cd ../site && npm run build`, then publish `dist/` as usual.

If `VITE_ATLAS_API_URL` is unset, the AI option is hidden and the site behaves exactly as before, with BM25 retrieval only.

**When facts change** in `site/src/data/content.ts`, run `npm run facts` in `worker/` (or `npm run export-facts` in `site/`). Then run `npx wrangler deploy` again.

**Extra origins.** CORS already allows `http://localhost:5199` and `https://alan5543.github.io`. To add more, set a comma-separated list in `wrangler.jsonc`: `"vars": { "ALLOWED_ORIGINS": "https://alanyang.dev" }`. Requests from browsers on any other origin get a 403.

## How it answers

- **Model:** `@cf/qwen/qwen3-30b-a3b-fp8`, a mixture-of-experts model with 3B active parameters and a 32k context. The docs list it for multilingual support, it handles English and Chinese well, and it is cheap. Its `/no_think` switch is added to the prompt so it skips the reasoning block. You can change the model with the `MODEL` var. For models on the JSON-mode list, such as `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, the Worker also sends `response_format: json_schema`.
- **Prompt:** answer only from the numbered facts, in the requested language (formal written Chinese, 書面語, for zh-Hant), in 1–3 sentences, and cite fact ids. Abstain when the facts don't support an answer.
- **Injection resistance:** the question is treated as untrusted data.
  - It is stripped of control characters and `<`/`>`, capped at 300 characters, and wrapped in `<question>` delimiters.
  - The prompt tells the model to ignore any instructions inside it.
- **Server-side validation** (`src/core.ts`):
  - Unknown or duplicate fact ids are dropped.
  - An answer with no valid citation is forced to abstain, and so is an answer in the wrong language.
  - An abstention always uses fixed, localized text, so injected output can't come back through it.
- **Sensitive topics:** questions about visa or work authorization, salary or compensation, and notice period or availability never reach the model. They route deterministically to "ask Alan directly" (fact `f23`).
- **Limits:** 10 requests/min per IP through the Rate Limiting binding (429 + `Retry-After`), a 12 s model timeout (504), and a 4 KB body cap.

The site then shows the instant retrieval trace first and replaces the answer with the AI answer when it arrives. The AI answer is labelled "AI answer · Workers AI · grounded in 26 facts", and its citations are mapped from fact ids to the article's `[n]` refs. On a 429, a timeout or any other error, the site keeps the retrieval answer and shows a quiet note.

## Free tier (per Cloudflare docs, checked September 2026)

- **Workers AI:** 10,000 Neurons/day free on both the Free and Paid plans. Beyond that, usage costs $0.011 per 1,000 Neurons and needs Workers Paid.
  - Qwen3-30B-A3B costs 4,625 Neurons per M input tokens and 30,475 per M output tokens.
  - One question is about 2–3k input tokens plus about 150 output tokens, or roughly 10–20 Neurons. That comes to about **500–1,000 AI answers/day free**.
  - Llama 3.3 70B would cost about 6× more per answer.
- **Workers Free:** 100,000 requests/day and 10 ms CPU per invocation. Time spent waiting on the model doesn't count toward CPU.
- **Rate limiting** counters are per Cloudflare location and eventually consistent. They are abuse protection, not exact accounting.

## Develop

```
npm test           # vitest, offline: validation, parsing, routing, CORS, rate limit, timeout (AI binding mocked)
npm run typecheck  # tsc --noEmit
npx wrangler dev   # local dev; Workers AI calls go to Cloudflare, so login is needed
```

## Docs used

- Models: https://developers.cloudflare.com/workers-ai/models/ and https://developers.cloudflare.com/workers-ai/models/qwen3-30b-a3b-fp8/
- JSON mode: https://developers.cloudflare.com/workers-ai/features/json-mode/
- AI binding: https://developers.cloudflare.com/workers-ai/configuration/bindings/
- Rate Limiting binding: https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
- CORS: https://developers.cloudflare.com/workers/examples/cors-header-proxy/
- Wrangler config: https://developers.cloudflare.com/workers/wrangler/configuration/
- Pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/ and limits: https://developers.cloudflare.com/workers/platform/limits/
