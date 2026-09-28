---
name: Alan Yang · Night Portfolio
description: A simple, stylish one-scroll portfolio under Atlas's night sky. Who Alan is in ten seconds, four products with one or two outcomes each, and depth only for visitors who open a case study.
# Color values are the DEFAULT dark theme (tokens.css). Light alternates are listed under ## Colors.
colors:
  paper: "#0a0e14"
  chrome: "#10161f"
  chrome-2: "#18202b"
  rule: "#3a4452"
  rule-soft: "#252e3a"
  ink: "#e9edf2"
  ink-2: "#aeb6c1"
  ink-3: "#8a94a1"
  link: "#8fb0ff"
  link-hover: "#b3caff"
  on-link: "#0a0e14"
  marker: "#c9f53f"
  marker-ink: "#0a0e14"
  glow-ai: "rgba(201, 245, 63, .55)"
  glow-mobile: "rgba(143, 176, 255, .55)"
typography:
  display:
    fontFamily: "'Libertinus Serif', 'Linux Libertine', 'Georgia', 'Times', serif"
    fontSize: "clamp(3.6rem, 1.6rem + 7vw, 7.4rem)"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "'Libertinus Serif', 'Linux Libertine', 'Georgia', 'Times', serif"
    fontSize: "clamp(2.3rem, 1.6rem + 2.4vw, 3.6rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.015em"
  title:
    fontFamily: "'Libertinus Serif', 'Linux Libertine', 'Georgia', 'Times', serif"
    fontSize: "1.9rem"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  role:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(1.5rem, 1.1rem + 1.4vw, 2.3rem)"
    fontWeight: 750
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(1.12rem, 1rem + .45vw, 1.34rem)"
    fontWeight: 400
    lineHeight: 1.55
  numeral:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.28rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  subhead:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 650
    lineHeight: 1.2
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  body-zh-hant:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang TC', 'Noto Sans TC', 'Microsoft JhengHei', 'Segoe UI', sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0"
  body-zh-hans:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', 'Segoe UI', sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0"
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.84rem"
    fontWeight: 400
  mono:
    fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace"
    fontSize: "0.74rem"
    fontWeight: 600
rounded:
  card: "20px"
  dialog: "24px"
  panel: "14px"
  control: "12px"
  pill: "999px"
spacing:
  wrap: "1180px"
  pad: "clamp(20px, 4vw, 40px)"
  nav-height: "64px"
  section-top: "clamp(80px, 11vw, 140px)"
  head-gap: "clamp(28px, 4vw, 48px)"
  bento-gap: "20px"
components:
  button-primary:
    backgroundColor: "{colors.link}"
    textColor: "{colors.on-link}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "46px"
  button-primary-hover:
    backgroundColor: "{colors.link-hover}"
    textColor: "{colors.on-link}"
  button-default:
    backgroundColor: "{colors.chrome}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "46px"
  button-default-hover:
    backgroundColor: "{colors.chrome-2}"
    textColor: "{colors.ink}"
  project-card:
    backgroundColor: "{colors.chrome}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "22px 24px"
  case-dialog:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.dialog}"
    padding: "0 clamp(20px, 4vw, 48px) 44px"
---

# Design System: Alan Yang · Night Portfolio

## Overview

**Creative North Star: "Clear in ten seconds, deep on request."** v4 is a simple, stylish one-scroll night portfolio. A visitor knows in ten seconds who Alan is (AI Engineer), sees four products he built end to end with one or two outcomes each, and goes deeper only if they choose, by opening a case-study dialog. The night sky is the single signature: dark paper, a faint fixed star field and the WebGL memory star map in the hero. Everything else is quiet type, cards and pills.

v4 replaced v3 (a Wikipedia/LLM-wiki article inside the "Atlas night world"), which the owner found too messy. The v3 source is archived in `backups/site-v3` (with its `DESIGN_BRIEF.md`) for reference only. The thesis lives in the `THESIS (v4)` comment in `site/index.html`; product truth lives in `PRODUCT.md`.

**Key Characteristics:**
- Dark by default, with the night sky as the only decoration. Light theme is a full alternate, one click away.
- Two palette roles: lime = AI, blue = mobile and actions. Ink carries everything else.
- Libertinus Serif for names of things (person, sections, projects); system sans for everything you read; mono only for data.
- Soft geometry: 20px cards, pill controls, a 24px dialog.
- One idea per section. Details live in case studies, never on the page.
- Everything is readable with no interaction, no WebGL and reduced motion. Everything is trilingual.

## Colors

Theme is `html[data-theme]`. The inline script in `index.html` sets `dark` before first paint unless `localStorage['atlas-theme']` says otherwise; the Nav toggle flips it and rewrites `theme-color` (`#0a0e14` / `#ffffff`). `prefers-color-scheme: dark` maps to the same dark values when no `data-theme="light"` is set. v4.css derives four page tokens: `--role` (lime in dark, ink in light), `--lane` / `--lane-glow` (set per card and per dialog) and `--card-bg` (a chrome-2→chrome top wash in dark, white→chrome in light).

### Palette roles
- **AI Lime** (`marker` `#c9f53f`, light `#d8f935`; text on it `marker-ink`): AI-lane cards (Beever Atlas, EduMate, BotOrNot), stat squares, the AY monogram, the hero role line in dark, the "now" live dot, the two current-role timeline dots, the Ask status dot, the EduMate waveform, the BotOrNot highlighted bar and `::selection`. In light, lime fills inside visuals darken to `#9dbf1c` for contrast, and the role line turns ink on a lime highlighter band.
- **Mobile / Action Blue** (`link` `#8fb0ff`, light `#3366cc`; hover `link-hover` `#b3caff`, light `#4b77d6`; text on it `on-link`): the Stamplx card and dialog lane, and every action: primary buttons, card CTAs, focus outlines, the input focus ring and source-link hover.
- **Glows** (`glow-ai` / `glow-mobile`, light `.35` / `.3` alpha): light emitted by a lane mark (stat squares, dots, monogram), the lane-tinted card hover shadow and the primary button's hover shadow. Never a flat fill.

### Neutral
- **Paper** (`#0a0e14`, light `#ffffff`): page ground, dialog, inputs, answer card.
- **Chrome** (`#10161f`, light `#f8f9fa`) / **Chrome 2** (`#18202b`, light `#eaecf0`): card wash, tiles, hovers.
- **Rule** (`#3a4452`, light `#a2a9b1`) / **Rule Soft** (`#252e3a`, light `#c8ccd1`): hairlines. Most borders use `rule-soft`.
- **Ink / Ink 2 / Ink 3** (`#e9edf2` / `#aeb6c1` / `#8a94a1`, light `#202122` / `#54595d` / `#656a70`): text in descending emphasis.
- **Legacy:** `link-visited`, `redlink`, `add`/`add-bg`/`del`, `--cjk-sans`, `--measure`, `--gutter` and the `--radius*` tokens remain in `tokens.css` from v3. The v4 page does not use them (`add` survives inside the BotOrNot chart). Don't build new UI on them.

### The night sky (dark only)
`body` carries two faint radial washes (blue ≤10% alpha top right, lime ≤5% top left) with `background-attachment: fixed`, and `body::before` tiles five sparse star layers at .45 opacity. The hero name gets a faint 60px blue starlight shadow and the role line a lime glow. The hero's right half is open sky for the StarMap.

### Named Rules
**The Palette-Role Rule.** Two saturated hues, each with a job. A card's lane (`ai` or `mobile` in `copy.ts`) sets `--lane` for its squares, hover border and dialog. Never mint a third hue.

**The Frame/Face Split.** Visuals may keep the palette of the thing shown: the Atlas screenshot sits in GitHub-dark chrome (`#0d1117` / `#161b22`) and the Stamplx wallet keeps its demo card colors in both themes. Face palettes never leak into tokens.

## Typography

**Display:** Libertinus Serif (self-hosted via @fontsource, 400/600/700 plus 400 italic). **Body / UI:** the system sans stack. **Mono:** JetBrains Mono Variable.

### Hierarchy
- **Display** (serif 400, `clamp(3.6rem, 1.6rem + 7vw, 7.4rem)`/.92, -.03em): the name "Alan Yang" only, as real HTML for LCP. "Let's talk" uses a sibling size, `clamp(3rem, 2rem + 4vw, 5.6rem)`/1.
- **Headline** (serif 400, `clamp(2.3rem, 1.6rem + 2.4vw, 3.6rem)`/1.05): section `h2`s.
- **Title** (serif 400): card titles 1.9rem (featured `clamp(2.2rem, 1.6rem + 1.4vw, 2.8rem)`), the case title `clamp(2.2rem, 1.6rem + 2vw, 3.2rem)`, "More projects" 1.7rem, the asked question 1.35rem.
- **Role** (sans 750, `clamp(1.5rem, 1.1rem + 1.4vw, 2.3rem)`, -.02em): the hero role line, colored by `--role`.
- **Lead** (sans 400): hero tagline at `clamp(1.12rem, 1rem + .45vw, 1.34rem)`/1.55 capped at 34ch; section intros 1.12rem with `text-wrap: balance`; case summary 1.16rem/1.65 at 62ch.
- **Numeral** (sans 700, 1.28rem, featured 1.6rem, case results 1.55rem, `.tnum`): stat values. v3's serif numerals are retired.
- **Subhead** (sans 650, 1.05–1.12rem): timeline roles, side headings (Education, Toolbox) and case section heads.
- **Body** 16px/1.65. **Label** (.8–.88rem, `ink-3`): card roles, dates, stat captions, meta.
- **Mono** (600, .74rem): only data, such as the EduMate `VAD → ASR → LLM → TTS` stage chips and readouts inside case-study figures.

### Chinese, per script
- The body stack puts the script's families first: zh-Hant `PingFang TC → Noto Sans TC → Microsoft JhengHei`, zh-Hans `PingFang SC → Noto Sans SC → Microsoft YaHei`, with `line-break: strict`.
- Serif headings (section `h2`, card and case titles, the asked question) use Libertinus Serif for Latin, then Noto Serif TC/SC 600 (loaded only for Chinese readers, about 260 kB), then Songti.
- Letter-spacing is 0 on the name, role, `h2`, card and case titles. `h2` line-height opens to 1.2, lead text to 1.75, and the tagline measure is 24em.
- **No italics in Chinese.** `html[data-lang^='zh'] i, em { font-style: normal }` keeps every figure's italic hints upright.

### Named Rules
**The Mono-Is-Data Rule.** Mono appears only on data (stages, ids, scores, measured values). It is never a "techy" UI font.

## Layout

One scroll, five stops: Hero `#top` → Selected work `#works` (bento, then More projects) → Experience `#experience` (timeline, with Education and Toolbox beside it) → Ask `#ask` → Contact `#contact`, then the footer. Every section is `max-width: calc(var(--wrap) + 2 * var(--pad))`, centered, with `--section-top` padding. Section heads cap at 720px with a `clamp(28px, 4vw, 48px)` gap below. `scroll-padding-top` is `nav-h + 16px`.

- **Hero:** `min-height: min(820px, 100svh - nav-h)`, a `1.15fr / .85fr` grid with a 40px gap. The right half (`.intro__sky`, min 520px) is open sky.
- **Bento:** 3 columns, 20px gap. The featured card spans the row as a `1.35fr / 1fr` split (visual left). The other three share the next row.
- **More projects:** hairline rows with a 90px year column and a `340px / 1fr` name-blurb grid.
- **Experience:** `1.3fr / 1fr` with a `clamp(40px, 6vw, 88px)` gap. **Ask:** centered head and an 820px panel. **Contact:** centered.

Breakpoints:
- **≤1000px:** bento goes to 2 columns, the featured card stacks (visual on top, min 300px) and an odd last card spans. Experience goes to one column. Nav section links hide; tools stay.
- **≤900px:** the hero goes to one column and the sky column hides. StarMap runs its low-power profile.
- **≤760px:** `--nav-h` 58px, the nav name hides (the monogram stays) and the nav hides while scrolling down past 320px. The Ask form stacks and its chips scroll sideways. The case dialog goes full-screen. Inputs are 16px.
- **≤640px:** bento is one column, card visuals 220px, hero photo 76px, and CTAs and contact buttons go full width.
- **≤420px:** nav menus become 44px icon buttons and card stats go to one column.

## Elevation & Depth

The page is flat. Depth is reserved for things you open or use. **`--panel-edge`** (a hairline inset top highlight) sits on cards, the Ask panel and the dialog.
- **Card hover:** lifts 4px, the border mixes 45% of `--lane`, and a `0 24px 60px -30px var(--lane-glow)` shadow appears.
- **`--shadow-lift`:** Résumé and Language menus. The Ask panel uses `0 40px 90px -60px rgba(0,0,0,.7)`; the dialog uses `0 40px 120px -30px rgba(0,0,0,.7)`.
- **Blur:** only the scrolled nav (`paper` at 86%, `saturate(1.4) blur(12px)`) and the dialog backdrop (`rgba(4,7,11,.7)`, 6px).
- The hero photo carries a 6px chrome ring; the Atlas screenshot tilts in perspective with a deep drop shadow.

**The Openable Rule.** Lift, glow and lane borders mean "this opens or acts". Prose, headings and lists never get shadow or blur.

## Shapes

- **20px `--r-card`:** project cards. **24px:** the case dialog and the Ask panel (the dialog goes square when full-screen). **14–16px:** menus and case result tiles (14px), the Ask answer (16px). **12px:** the screenshot frame and case note. Menu items use 9px, the monogram 10px, the hero photo 22px (18px on phones).
- **Pill (999px):** every button, nav link, tool, chip, the Ask input, source pills and the contact address.
- **Circles:** timeline and status dots, and the 44px close button. Stat squares are 7px with a 2px radius. Borders are 1px hairlines.

## Components

- **Nav:** sticky, 64px, transparent until `scrollY > 8`, then a blurred paper surface with a hairline. Brand is a lime serif "AY" monogram (34px) plus a serif name. Pill section links (Work, Experience, Ask AI, Contact) sit before a hairline divider, then tools: LangMenu (EN / 繁 / 简), a 44px theme toggle and the ResumeMenu (AI or software résumé PDF). A skip link targets `#works`.
- **Hero (`.intro`):** portrait, `h1` name, role line, tagline, two CTAs (primary "Get in touch" with an arrow, Résumé menu as a button) and meta (a pulsing live dot with the current role, then place). StarMap (three.js) loads lazily after first paint; without WebGL the hero is complete.
- **Project card (`.card`):** a lane-tinted visual (230px) over a body with serif title, role label, one line, two stats above a hairline (value plus lane square, caption) and a blue "Read the case study" CTA whose arrow nudges on hover. The title button's `::after` stretches over the card, so the card is one tab stop (`aria-haspopup="dialog"`) and `:has(:focus-visible)` outlines it. **Featured:** the first case, Beever Atlas, spans the row with a 380px visual and larger title and stats.
- **Card visuals (`.vis-*`):** Atlas is the one real screenshot, in a window frame, tilted and straightening on hover. Stamplx is the three-card WalletStack over a 16px dot grid. EduMate is a Cantonese question bubble, a lime waveform and the four stage chips. BotOrNot is a five-bar chart (4% → 34%) with the last bar lit. All are decorative next to the text, except the screenshot's alt text.
- **Case-study dialog (`.case`):** a native `<dialog>` via `showModal()`: focus is trapped, Esc and a backdrop click close it, and the page and Lenis stop scrolling. It has a sticky head (role, serif title, round close), then summary, result tiles (value with a 28×3px lane bar), "What I built" with lane markers, an optional honest note (pre-launch or in-house), a lazy demo (AtlasPipeline + BeeverBench, WalletDeck, BotOrNot chart or the voice visual) behind a 420px placeholder, stack chips and default-button links.
- **More projects:** every other project from `content.ts` as hairline rows: tabular year, name (with an external icon when public), role label, one-line blurb.
- **Experience timeline:** 11px dots on a fading 1px rail. The two current roles are lime with glow; the compact Education variant stays neutral. Each row has a date, "role · org" and one line. Job rows carry the anchor ids the star map's stars jump to.
- **Toolbox:** a `dl` of five skill groups filtered to a curated `KEEP` set (about 20 small pill chips). It shows the core, not every keyword.
- **Ask panel:** a pill search input (56px, blue focus ring) plus a primary "Ask" button, then suggested-question chips (the active one inverts to ink). Submitting runs client-side retrieval over the site's facts. With AI on, the answer card waits for the grounded answer behind a **skeleton** (three shimmer bars, a pulsing dot, "Writing an answer from the sources…") instead of flashing the keyword match. It is labelled AI or instant, abstains honestly ("it won't guess"), routes work-authorization, availability and pay questions to direct contact, and falls back to the instant answer with a note on error. **Sources** show as up to four publisher pills, linked when public. ⌘K / Ctrl+K jumps here. `aria-live="polite"`. A language switch clears the answer.
- **Contact:** a serif "Let's talk", one line, a large primary mailto button beside a pill that copies the address ("Copied" for 1.8s), then pill links for LinkedIn, GitHub, phone and the Résumé menu.
- **Footer:** a hairline, then "© 2026 Alan Yang · Built by Alan with React, three.js and Cloudflare Workers AI" at .86rem in `ink-3`.

### Motion
- **Easing:** exponential ease-out `--ease-out` `cubic-bezier(.16,1,.3,1)` for everything: buttons (.2s), card lift (.45s), arrow nudges (.3s), the screenshot (.8s), nav hide (.38s), the dialog (`caseIn` .5s: 18px rise, .985 scale) and the Ask answer swap (Motion, .35s). `--ease-in-out` is used only for the voice wave.
- **Scroll-driven rise:** `.card`, `.timeline__item`, `.more__item` and `.ask__panel` rise 22px and fade in over `animation-timeline: view()` (entry 0–55%), only inside `@supports (animation-timeline: view())` and `prefers-reduced-motion: no-preference`. Elsewhere they are simply visible.
- **Loops:** only on status: the live dot (2.4s), busy dot (1.2s), skeleton shimmer (1.3s) and waveform (1.4s).
- **Smooth scroll:** Lenis (lerp .12) only with a fine pointer and no reduced motion. It stops while a dialog is open.
- **Star map:** lazy three.js after first paint, DPR ≤1.5, a low-power profile on narrow or low-memory devices. It pauses offscreen (IntersectionObserver) and in hidden tabs, and draws one static frame under reduced motion.
- **Reduced motion:** global CSS collapses durations to .001ms, Motion skips its transitions and ⌘K jumps without smooth scrolling.

### Languages
English (primary), 繁體中文 in **書面語** (formal written Chinese, never Cantonese colloquial) and 简体中文. Language comes from `?lang=`, then `localStorage['atlas-lang']`, then the browser (zh-TW/HK/MO → Hant). It sets `html[lang]` and `html[data-lang]`. All page copy lives in `src/v4/copy.ts`, one plain dictionary per language, and its facts must match `src/data/content.ts`.

## Do's and Don'ts

### Do:
- **Do** make the first viewport answer "who is this" in ten seconds: name, role, one sentence, two actions.
- **Do** keep one idea per section and one or two outcomes per card. Put details in the case study.
- **Do** follow the palette roles (lime = AI, blue = mobile and actions) and design dark first, then verify light.
- **Do** label pre-launch as pre-launch and in-house benchmarks as in-house (the case `note`).
- **Do** keep the page complete with no interaction, no WebGL and reduced motion. Lazy-load heavy figures and pause loops offscreen.
- **Do** keep 44px touch targets, visible focus, real HTML text and 16px inputs on mobile.
- **Do** ship every string in all three languages, with Chinese letter-spacing 0 and no italics.
- **Do** make AI answers cite retrieved facts or abstain, and show their sources.

### Don't:
- **Don't** bring back wiki chrome: no citation numbers, infobox, Contents rail, hatnotes, red links or revision cruft on the page.
- **Don't** invent facts: no user counts, customers, testimonials or public benchmark wins. `copy.ts` adds nothing that isn't in `content.ts` and `PRODUCT.md`.
- **Don't** list more than about 20 toolbox tags, or dump every keyword.
- **Don't** add decoration beyond the night sky: no gradient text, eyebrow labels, glass cards, emoji icons or typewriter effects.
- **Don't** mint a third lane hue, glow text other than the hero name and role, or blur anything but the nav and dialog backdrop.
- **Don't** use mono as UI costume, set subheads in serif or italicize Chinese.
- **Don't** let the star map cover the text column or become required to understand the page.
