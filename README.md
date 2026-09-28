# Alan Yang · AI Engineer

Personal website of Alan Yang — **https://alanyang.pages.dev**

A one-scroll "night portfolio": an interactive WebGL memory star map, five case studies
(Beever Atlas, Stamplx, Lalamove Driver, EduMate · 60AI, BotOrNot), and **Ask my AI**,
a grounded Q&A that answers only from cited facts about Alan. English, 繁體中文 and 简体中文.

## Structure

| Path | What |
|---|---|
| `site/` | React 19 + TypeScript + Vite front end (`src/v4` is the current design; `src/data/content.ts` holds every fact) |
| `worker/` | Cloudflare Worker for Ask my AI (Workers AI, Qwen3-30B), with prompt rules and server-side validation: citations, language and numeric grounding |
| `DESIGN.md`, `PRODUCT.md` | Design system and product notes |

## Develop

```bash
cd site && npm install && npm run dev          # http://localhost:5199
cd worker && npm install && npx vitest run      # worker tests
```

## Deploy

```bash
cd site && npm run build && npx wrangler pages deploy dist --project-name alanyang
# after editing facts in site/src/data/content.ts:
cd site && npm run export-facts && cd ../worker && npx wrangler deploy
```
