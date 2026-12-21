# Alan Yang · AI engineer

Personal website of Alan Yang: **https://alanyang.pages.dev**

A blue table with the things Alan has built lying on it, and a business card in the middle. Scroll and the card
turns into a coffee stamp card: stop at a project and it gets a stamp. Six projects, one thing to try in each,
and **Ask about me**, which answers only from cited facts. English, 繁體中文 and 简体中文.

## Structure

| Path | What |
|---|---|
| `site/` | React 19 + TypeScript + Vite |
| `site/src/v5/copy.ts` | Every word on the page, in three languages |
| `site/src/data/content.ts` | The facts and sources behind the Ask section |
| `site/src/v5/` | The design: `Table` (hero), `Card`, `Dock` (corner card and menu), `scenes/` (one file per project), then `More`, `Where`, `Ask`, `End` |
| `site/public/resume/` | The two résumé PDFs |
| `worker/` | Cloudflare Worker behind the Ask section (Workers AI), with server-side checks on citations, language and numbers |
| `art/` | Blender scripts and textures for the objects |
| `DESIGN.md`, `PRODUCT.md` | Design system and product notes |

## Develop

```bash
cd site && npm install && npm run dev          # http://localhost:5199
cd worker && npm install && npx vitest run      # worker tests
```

`npm run build` also writes the finished English page into `dist/index.html`, so it can be read before any script runs.

After a change:

| You changed | Then run |
|---|---|
| Chinese text in `copy.ts` | `cd site && npm run cjk-font` (cuts the Chinese display font to the characters in use) |
| Facts in `content.ts` | `cd site && npm run export-facts`, then deploy the worker |
| An object | see `art/README.md` |

## Deploy

```bash
cd site && npm run build && npx wrangler pages deploy dist --project-name alanyang
cd worker && npx wrangler deploy                # only when facts or the worker changed
```
