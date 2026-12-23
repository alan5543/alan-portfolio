# Alan Yang · AI Engineer

Personal website of Alan Yang — **https://alanyang.pages.dev**

"I put AI into ＿＿.": one product at a time, a short version for people in a hurry, then the long
version in eight chapters with a Details panel per project. English, 繁體中文 and 简体中文.

## Structure

| Path | What |
|---|---|
| `v8/` | The current site: a plain page with three.js, built by `v8/build.mjs`. Start with `v8/README.md` |
| `site/` | The previous site (v4), React 19 + TypeScript + Vite. `src/data/content.ts` holds the facts for Ask my AI |
| `worker/` | Cloudflare Worker for Ask my AI, used by the previous site only |
| `DESIGN.md`, `PRODUCT.md` | Design and product notes for the previous site |

## Deploy

The Pages project `alanyang` is in Alan's personal Cloudflare account. Keep that login in its own profile,
so that it never mixes with another account on the same computer:

```bash
npx wrangler auth create alan      # once, in the browser, with the personal account
cd v8 && npm install && npm run build
npm run preview                    # a separate address to try on a phone
npm run live                       # https://alanyang.pages.dev
```
