# v8: "I put AI into ＿＿."

A plain page, no framework, in English, 繁體中文 and 简体中文.

- `src/index.html`: the page, written in English. `src/words.txt`: every sentence as three lines, English, Traditional, Simplified. `build.mjs` stops if a sentence has no translation; `DRAFT=1 npm run build` shows it in English until it has one.
- `src/style.css`: one colour per project (`[data-k]`), then three layouts: wide, `tall` (phones and tablets held upright) and `low` (a phone held sideways). The scripts read `--layout` from here.
- `src/plain.css`: the same page for devices that cannot run 3D, and for no JavaScript.

The scripts, from `src/film.js`, which runs every frame:

| File | What |
|---|---|
| `things.js` | the products, the order of the chapters, where each thing stands |
| `scene.js` | light, materials, shadows, loading the models |
| `move.js` | turning, following the pointer, one thing becoming the next |
| `rooms.js` | the colour of the page, and how the next one opens |
| `hero.js`, `list.js`, `story.js`, `details.js` | first screen, pictures of the short version, long version, Details panels |
| `play.js` | everything to try in a chapter |
| `screens.js` | what a screen shows, and how it turns to its next picture |
| `flock.js` | the apps and files around the laptop that fly into it |
| `memory.js` | the answers about Alan on the laptop, written letter by letter |
| `shop.js` | the stamp card and the pack on the Stamplx phone |

- First screen: one product at a time follows the pointer and turns into the next. The page takes its colour.
- The short version: who, what, links and résumés on one page, for people in a hurry.
- The long version: eight chapters on one sticky stage. Each has something to try, and all but the last have a Details panel with its own address (`#atlas-details`). Atlas and Stamplx go through steps; on a phone one step shows at a time, under a row of short bars.
- Works with reduced motion, the keyboard and touch.

## Look at it

```bash
cd v8 && npm install && npm run build && npm run serve   # http://127.0.0.1:5194
```

`dist/` is the finished site: `/`, `/zh-hant/` and `/zh-hans/`.

## Check it

With the page served, and Google Chrome installed. `AT` picks the language, and a word at the end picks one part:

```bash
AT=http://127.0.0.1:5194/zh-hant/ node test/story.mjs         # chapters, things to try, details, axe, reduced motion, phone
AT=http://127.0.0.1:5194/zh-hant/ node test/first-screen.mjs  # turning, keyboard, axe, pause
AT=http://127.0.0.1:5194/zh-hant/ node test/layout.mjs        # every chapter and its details in 15 windows: nothing overlaps or sticks out, every button can be pressed
AT=http://127.0.0.1:5194/ node test/languages.mjs             # language switch, slow line, no 3D, no JavaScript
HEAD=1 AT=http://127.0.0.1:5194/ node test/smoothness.mjs     # in a real window
```

`ENGINE=webkit` runs them in the engine of Safari (`npx playwright install webkit` first). Three windows are open at a time; `JOBS=6` is faster, and makes the computer slow.

## Where things come from

- `resume/`: the source of the two résumés on the site, without a phone number. After a change, run `tectonic` on the file and move the PDF to `src/resume/`.
- `art/`: Blender scripts for the 3D models, and the basketball's skin. Models hold shapes only; materials are in `scene.js`.
- Beever Atlas on the laptop (`laptop.webp`, `atlas-*.webp`): the enterprise version, photographed with a made-up coffee company. Nothing in it comes from a real workspace. The answers about Alan are written by hand in `index.html`; no model runs on the page.
- Stamplx: the phones on stamplx.com, taken apart so that the stamps and the pack can move.
- Lalamove: drawn again after the pictures of both apps on Google Play, with one made-up order that goes from the customer to the driver.
- McGill UAsk: its own front end with sample courses and questions.
- 60AI: the questions and answers are samples. The refusal is the one the device says.
- BotOrNot numbers: the CSVs in alan5543/BotOrNot. 34% is the 100k-tweet model with clean-up and without the day's news.

The pictures shown when a link is shared are made by `test/share.mjs`. The turning pictures of the list are made by `test/strips.mjs`. `site/` holds the version before this one.
