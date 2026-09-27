---
name: Alan Yang · Atlas
description: The encyclopedia article Alan's own memory system would write about him — a reference page, not a portfolio.
colors:
  paper: "#ffffff"
  chrome: "#f8f9fa"
  chrome-2: "#eaecf0"
  rule: "#a2a9b1"
  rule-soft: "#c8ccd1"
  ink: "#202122"
  ink-2: "#54595d"
  ink-3: "#656a70"
  link: "#3366cc"
  link-hover: "#4b77d6"
  on-link: "#ffffff"
  link-visited: "#6b4ba1"
  redlink: "#d73333"
  marker: "#dcff3d"
  marker-ink: "#202122"
  add: "#006400"
  add-bg: "#d8f5d0"
  del: "#b32424"
typography:
  display:
    fontFamily: "'Libertinus Serif', 'Linux Libertine', Georgia, Times, serif"
    fontSize: "clamp(2.9rem, 1.6rem + 4.2vw, 5.4rem)"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Libertinus Serif', 'Linux Libertine', Georgia, Times, serif"
    fontSize: "clamp(1.6rem, 1.2rem + 1vw, 2rem)"
    fontWeight: 400
    lineHeight: 1.2
  title:
    fontFamily: "'Libertinus Serif', 'Linux Libertine', Georgia, Times, serif"
    fontSize: "1.2rem"
    fontWeight: 400
    lineHeight: 1.15
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 700
    letterSpacing: "0.02em"
  mono:
    fontFamily: "'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace"
    fontSize: "0.84em"
    fontWeight: 400
    letterSpacing: "-0.01em"
rounded:
  wiki: "2px"
  float: "10px"
spacing:
  gutter: "clamp(16px, 3vw, 32px)"
  measure: "68ch"
  section-gap: "44px"
components:
  button-primary:
    backgroundColor: "{colors.link}"
    textColor: "{colors.on-link}"
    rounded: "{rounded.wiki}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.link-hover}"
    textColor: "{colors.on-link}"
  button-default:
    backgroundColor: "{colors.chrome}"
    textColor: "{colors.ink}"
    rounded: "{rounded.wiki}"
    padding: "0 16px"
    height: "40px"
  button-default-hover:
    backgroundColor: "{colors.chrome-2}"
    textColor: "{colors.ink}"
  chip:
    backgroundColor: "{colors.chrome}"
    textColor: "{colors.ink}"
    rounded: "6px"
    padding: "9px 11px"
---

# Design System: Alan Yang · Atlas

## Overview

**Creative North Star: "The Living Wiki"**

The site is the reference page Alan's own agent-memory system would compile about him: a Wikipedia-shaped article, not a portfolio grid. It refuses the dark dev-portfolio hero and card-of-projects layout on principle — every surface is reference white (or night-wiki slate in dark mode), wiki ink, wiki-link blue, and one fluorescent highlighter reserved for the moment a claim is verified. Libertinus Serif carries titles the way an encyclopedia would set them; a system sans body carries prose; mono is rationed to sources, hashes, and tabular numbers. The tone is documentary, not promotional: claims are cited, unfinished pages are honest red links, and depth is proven by evidence sitting right next to the sentence that makes the claim, never by adjectives alone.

Density follows Wikipedia's own: a sticky Contents rail, a wide flowing article column, floated thumbnail figures, an infobox fact table, a References section in newspaper columns. Motion is restrained and citational rather than decorative — text reveals as sources "compile" into it, citations pop once when they resolve, and the highlighter draws itself across a claim the first time it scrolls into view. The one deliberate exception is the Stamplx figure, which imports its host app's own interaction physics (its signature spring) because that spring *is* the evidence being cited.

**Key Characteristics:**
- Reference-page chrome: white paper, grey infobox/table backgrounds, hairline rules, square corners.
- One accent, doctrinally: the fluorescent marker, never a second "brand" color.
- Serif display type over a sans body, with a sans-bold (not serif) third tier for subsection headings.
- Mono is a citation device, not a UI font.
- Every claim is cited (`<Cite>`) and every load-bearing number or phrase is highlighted (`<Mark>`) the first time it's read.
- Unbuilt or unlaunched things stay honestly red-linked rather than hidden or oversold.

## Colors

The palette is a Wikipedia reference page's own: near-white paper and warm-grey chrome, wiki-ink text in three weights of emphasis, wiki-link blue for navigation, and exactly one saturated color — the fluorescent marker — held in reserve for verification. Every token flips to a "night-wiki slate" dark equivalent under `prefers-color-scheme: dark` or `[data-theme="dark"]`; hues and roles carry over unchanged, only lightness moves.

### Primary
- **Wiki Link Blue** (`link` `#3366cc`, dark `#88a3e8`): all navigation — wikilinks, citation markers' default color inheritance, the solid topbar action, form focus rings. This is a *navigational* color, not the system's accent.
- **Verified Marker** (`marker` `#dcff3d`, dark `#c6ec1f`): the system's one committed accent — a literal fluorescent highlighter. Never used for navigation or brand decoration; used only to mean "this claim is verified" or "this is live/active right now" (see The One Marker Rule).

### Neutral
- **Paper** (`paper` `#ffffff`, dark `#101418`): page background.
- **Chrome** (`chrome` `#f8f9fa`, dark `#161b21`): infobox, table, and panel fill — the "grey box" surfaces.
- **Chrome 2** (`chrome-2` `#eaecf0`, dark `#202630`): table-head fill, hover backgrounds, borders between chrome and paper.
- **Rule** (`rule` `#a2a9b1`, dark `#54595d`) / **Rule Soft** (`rule-soft` `#c8ccd1`, dark `#3a3f46`): hairline dividers and borders — the wiki's only line-work, never a shadow standing in for a border.
- **Ink** (`ink` `#202122`, dark `#eaecf0`) / **Ink 2** (`ink-2` `#54595d`, dark `#b1b5ba`) / **Ink 3** (`ink-3` `#656a70`, dark `#8f959c`): body text, secondary text (captions, meta), tertiary text (placeholders, hints), in descending emphasis.
- **Link Visited** (`link-visited` `#6b4ba1`, dark `#a48fd6`): reserved for visited-link semantics; not otherwise used decoratively.

### Semantic (reserved — not general-purpose accents)
- **Redlink** (`redlink` `#d73333`, dark `#fd7865`): means one thing only — "this wiki page does not exist yet." Applied to `W` (wikilink) when the target entity is `missing`.
- **Add / Add-bg** (`add` `#006400`/`add-bg` `#d8f5d0`, dark `#7fd67a`/`#173a1a`) and **Del** (`del` `#b32424`, dark `#ff8a80`): revision-diff green/red, scoped to the Revision History figure. They read as "diff," not as generic success/error — don't reuse them for form validation or toasts.

### Named Rules
**The One Marker Rule.** The palette carries exactly one saturated, attention-grabbing color: `marker`. It is spent on verified claims (the `<Mark>` highlighter), the live "compiling" pulse dot, the active-Contents indicator, and confidence/status dots inside figures — never on a second brand hue, a CTA glow, or a decorative gradient. If a future component wants "pop," the answer is to spend the one marker, not mint a new accent.

**The Frame/Face Split.** Interactive figures (WalletDeck, AtlasPipeline, KnowledgeGraph, …) render their *frame* — stage chrome, legends, buttons, readouts — entirely in root tokens (`paper`/`chrome`/`rule`/`ink`/`marker`) so a figure never looks like a foreign embed. Inside that frame, a figure may render a *face* that is a literal reproduction of the thing being cited — e.g. WalletDeck's card faces keep Stamplx's own brand colors (`--deck-bg`, `--deck-fg`, its gold "ready" badge), because the face's fidelity to the real product is the evidence. Never let a face's local palette leak outward into the frame.

## Typography

**Display / Headline Font:** Libertinus Serif (with Linux Libertine, Georgia, Times fallback)
**Body / UI Font:** system sans stack (`-apple-system`, `Segoe UI`, `Inter`, `Helvetica Neue`, Arial)
**Mono Font:** JetBrains Mono Variable

**Character:** An editorial serif for the two headline tiers reads as "this is a compiled reference document"; everything else — including the sans-bold third heading tier — reads as UI chrome. The pairing deliberately does *not* put the serif on every heading: h3 subsection headers are sans-bold, matching Wikipedia's own typographic hierarchy where only the top levels get the serif treatment.

### Hierarchy
- **Display** (400, `clamp(2.9rem, 1.6rem + 4.2vw, 5.4rem)`, line-height .95, letter-spacing -.02em): the page title only (`.page-title`, "Alan Yang"). Set as real HTML text for LCP, never an image.
- **Headline** (400, `clamp(1.6rem, 1.2rem + 1vw, 2rem)`, line-height 1.2): `h2` section titles; carries a `1px solid var(--rule)` bottom border — the wiki's section-break convention.
- **Title** (400, ~1.2–1.5rem serif): infobox caption (1.5rem), talk-page title (1.2rem), hover-preview titles (1.3rem/1.08rem). A smaller sibling of Headline used inside boxed chrome rather than in page flow.
- **Subhead** (700, 1.12rem, sans, *not* serif): `h3`. Deliberately breaks from the serif ladder — subsections read as structure, not as editorial voice.
- **Body** (400, 16px/1.65, sans): article prose, capped at `--measure` (68ch); the lead paragraph runs slightly larger (1.14rem/1.75) and its follow-on at 1.02rem.
- **Label** (700, .68–.86rem, sans, letter-spacing .02–.06em, sometimes uppercase): kbd hints, TOC numbers, feed timestamps, compile-stage counters. Numeric labels use `.tnum` (`font-variant-numeric: tabular-nums`) so numbers don't jitter.
- **Mono** (JetBrains Mono, .7–.86em): citation hashes, source metadata, readouts, spring/physics call-outs (e.g. "spring: stiffness 195 · damping 22 · ≈290 ms"). Never used for headings or body prose.

### Named Rules
**The Mono-Is-Evidence Rule.** Mono only appears next to something verifiable — a hash, a timestamp, a measured number, a source. It never substitutes for a UI font or a "techy" label.

## Layout

The shell is a fixed-max-width (1480px) document: a 60px sticky topbar, then a two-column page grid — a 208px sticky Contents rail and a fluid article column, 44px gap — that collapses to one column under 1100px (Contents becomes a bottom-sheet reached via a floating action button). The article column itself caps at 1040px, and prose within it caps again at `--measure` (68ch), so line length stays reference-book comfortable even on a wide monitor.

The lead ("first viewport") is its own grid: a fluid text column beside a fixed 316px infobox column, collapsing to a single column under 900px. Side padding everywhere is `--gutter`, a fluid `clamp(16px, 3vw, 32px)`.

Figures follow Wikipedia's own float rule: at ≥1180px, a normal (`.thumb`) figure floats right at `min(46%, 440px)` with text wrapping its left edge; a `.thumb--wide` figure (the interactive ones — pipeline, wallet, graph) spans the full article column instead. This float/wide split is a real editorial decision per figure, not a responsive accident — reserve `--wide` for figures that need room to be interactive.

## Elevation & Depth

The wiki is flat at rest: article body, infobox, and tables carry no shadow at all, only 1px `rule`/`rule-soft` borders. Depth is spent only on things that detach from the page flow — floating menus, hover-preview cards, the mobile Contents sheet, and lifted chips in the live source feed. Two shadow tokens cover every case:

### Shadow Vocabulary
- **`--shadow`** (`0 1px 2px rgba(32,33,34,.06), 0 8px 24px -8px rgba(32,33,34,.18)`): resting lift for small floating elements (feed chips).
- **`--shadow-lift`** (`0 2px 4px rgba(32,33,34,.08), 0 24px 48px -16px rgba(32,33,34,.28)`): heavier lift for popovers, dropdown menus, hover previews, and the mobile Contents sheet.

### Named Rules
**The Flat-Chrome Rule.** If it's part of the reference page (infobox, tables, article body, figure frames), it's flat and bordered. If it floats above the page (menu, preview, sheet, a lifted wallet card), it takes a shadow token. Never add a shadow to at-rest wiki chrome to "give it presence" — presence there comes from the border and the grey fill.

## Shapes

Two radii, deliberately unequal: `--radius` (2px) for the wiki itself — infobox, tables, buttons, search field, thumb frames all read as square, because "the wiki is square." `--radius-float` (10px) is the one place corners soften: menus, hover-preview cards, and the mobile Contents sheet. Borders are always 1px hairlines in `rule`/`rule-soft`; the wiki never clips content with heavy rounding or diagonal cuts.

Figures are allowed their own scoped form language when it's mimicking a real product rather than decorating the wiki: WalletDeck's cards use an 18–26px radius (with a `corner-shape: squircle` progressive enhancement) because they're a faithful render of Apple Wallet–style passes. That local shape language stays inside the figure's frame and never migrates to site chrome.

## Components

### Buttons
- **Shape:** square-ish, `--radius` (2px).
- **Default (`.btn`):** `chrome` background, `rule` border, `ink` text; hover moves to `chrome-2` fill and `ink-3` border. 40px min-height, 16px horizontal padding, 600 weight.
- **Primary (`.btn--primary`, `.tool--solid`):** `link` background/border, `on-link` text; hover moves to `link-hover`. This is the only button variant that carries the navigational blue as a fill rather than as text.
- **Active/press:** `translateY(1px)` on `:active`, no shadow change.

### Chips (source feed)
- **Style:** `chrome` background, `rule-soft` border, 6px radius (an intentional exception to the 2px wiki radius — chips are transient, floating UI), `--shadow`.
- **Motion:** enter via `chipIn` (translateX + blur-in, `.5s var(--ease-out)`), stacked newest-first with `flex-direction: column-reverse`.

### Infobox
- Vertical Wikipedia-style fact table: `chrome` background, `rule` border, serif `infobox__title` caption, image at native aspect ratio (360:413) with `object-position: 50% 22%`, then label/value rows (`th`/`td`) with 1px `chrome-2` row rules.

### Wikitable
- Sortable data table: `chrome` header row, `paper` body rows, `rule`/`rule-soft` borders, a `.sorter` button per sortable header with an animated ascending/descending mask-icon. Expandable rows (`Works`) reveal a detail panel via a Motion height/opacity tween (`.36s`, `cubic-bezier(.16,1,.3,1)` — i.e. `var(--ease-out)`), not a hard show/hide.

### Wiki grammar (citations, wikilinks, highlighter, figures)
These five primitives (`src/components/wiki.tsx`) are the site's actual "design system" more than any visual component — they encode the THESIS itself:
- **`<Cite ids={[…]}>`** — superscript numbered citation(s) (`[1]`), hover/focus reveals a source preview, click jumps to `#ref-N`. First-resolve pop uses `marker` background at 1.9× scale settling to 1× (`citePop`, `.7s var(--ease-out)`).
- **`<W id>`** — internal wikilink. Renders `redlink` (color `redlink`, `cursor: help`, non-navigating, `aria-disabled`) when the target entity is `missing`; a real link otherwise. **Never fake a link for an unbuilt page** — an honest redlink is the contract.
- **`<Mark>`** — the fluorescent highlighter. Wraps the load-bearing phrase in a claim; paints in via `background-size` grow (`.9s var(--ease-out)`) the first time it scrolls into view (`IntersectionObserver`, 12% root-margin), or instantly (`instant` prop) for content revealed post-interaction.
- **`<Figure id n caption wide?>`** — numbered thumb: `.thumb` frame (`rule-soft` border, `chrome` padding), `.thumb__body` (paper, `chrome-2` border, `overflow: clip`), caption prefixed `Figure N.` in bold `ink`. Heavy interactive figures are lazy-loaded (`React.lazy`/`Suspense`) behind a `.stub` placeholder that reserves the figure's height to prevent layout shift.
- **`<Hatnote>`** — italic "Main article: …" note above a section, indented to match reference-page convention.

### Talk page
- The contact section is styled as a literal Wikipedia Talk page (`Talk:Alan Yang`), not a generic "contact form": a `talkpage` box with a title bar, a "start a new topic" form (topic select + name + message), and a `mailto:` submit (no backend — static-hosting constraint from PRODUCT.md). A `reach` list of direct channels (email, phone, LinkedIn, GitHub, résumés) sits beside it.

### Navigation (Contents / TOC)
- Sticky rail, numbered entries (`1`, `1.1`, …) via `.tnum`, active section marked by a small `marker`-colored dot + bold ink text — the same accent doctrine as everywhere else. Collapses under 1100px to a floating round FAB that opens a bottom sheet (focus-trapped, Escape-to-close, restores focus to the FAB).

### Signature figures
- **WalletDeck** ("Figure 3"): rebuilds the Stamplx app's card-stack interaction using the app's *actual* spring — see Motion below. Frame in site tokens; card faces in the app's own brand colors (see The Frame/Face Split).
- **AtlasPipeline** ("Figure 1"): a stepped, numbered compile animation (its own spring, `stiffness 240, damping 32, mass .9`) showing raw messages becoming cited facts across vector/graph/wiki memory.

## Do's and Don'ts

### Do:
- **Do** spend the one `marker` accent for "verified" / "live" meaning only (highlighter, compile pulse, active-TOC dot, figure confidence dots) — never introduce a second saturated color.
- **Do** keep wiki chrome flat and square (`--radius` 2px, borders not shadows); reserve `--radius-float` (10px) and shadow tokens for floating layers only.
- **Do** cite every factual claim with `<Cite>` and highlight the load-bearing phrase with `<Mark>` the first time it's read.
- **Do** render unbuilt/unlaunched things as honest `redlink`s (or, in prose, explicit "pre-launch"/"in-house" labelling per PRODUCT.md) rather than omitting or overselling them.
- **Do** give each interactive figure its own scoped CSS file and local custom properties for figure-specific chrome, while still inheriting root tokens for the frame.
- **Do** respect `prefers-reduced-motion` at both the global CSS layer (durations collapsed to `.001ms`) and inside Motion-driven figures (an explicit `reduce` branch with `duration: 0` transitions), matching the pattern in `BeeverBenchChart`.

### Don't:
- **Don't** add a second accent color (a "brand" hue, a CTA glow, a decorative gradient) — the marker is the only one, by doctrine.
- **Don't** repurpose `add`/`add-bg`/`del` as generic success/error colors; they mean "revision diff" and are scoped to Revision History.
- **Don't** put a shadow on at-rest wiki chrome (infobox, tables, article body) — depth there is a border, not a shadow.
- **Don't** promote a figure's local face palette (e.g. WalletDeck's Stamplx brand colors) into site-wide tokens — the face is a citation of the real product, not a new site accent.
- **Don't** set `h3` in the serif — the subsection tier is intentionally sans-bold, breaking the serif ladder on purpose.
- **Don't** invent kickers/eyebrows, icon fonts, or hard offset (neobrutalist) shadows — icons are hand-built inline SVGs (`src/components/icons.tsx`), and every shadow in the system is a soft ambient pair (`--shadow` / `--shadow-lift`).
