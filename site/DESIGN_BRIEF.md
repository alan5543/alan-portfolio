# Build brief for figure agents

The site is Alan Yang's personal site. The whole page is designed as **the Wikipedia/LLM-Wiki article "Alan Yang", compiled by his own product, Atlas**. Read `index.html` (the direction contract in the HTML comment), `src/styles/tokens.css`, `src/styles/site.css`, `src/components/wiki.tsx`, `src/components/icons.tsx` and `src/data/content.ts` before writing code.

## World rules (non-negotiable)
- **Palette:** use only the CSS variables in `tokens.css`: `--paper`, `--chrome`, `--chrome-2`, `--rule`, `--rule-soft`, `--ink`, `--ink-2`, `--ink-3`, `--link`, `--redlink`, `--marker`, `--marker-ink`, `--add`, `--add-bg`, `--del`, `--shadow`, `--shadow-lift`.
  - The **fluorescent `--marker`** is the ONE accent. It means "verified / Atlas / the highlight". Use it with total commitment, but sparingly.
  - Both light and dark themes must work. Theme is `html[data-theme]` or the system preference. Test both: `localStorage.setItem('atlas-theme','light'|'dark')`, then reload.
  - Text on `--marker` uses `--marker-ink`.
- **Type:** serif titles use `var(--serif)`. Body and UI use `var(--sans)`. `var(--mono)` is ONLY for data, code, hashes, sources and measurements, never as a "techy" costume. Numbers in data use `font-variant-numeric: tabular-nums` (class `tnum`).
- **Wiki grammar:** square corners (`--radius: 2px`) on page objects. Soft radius (`--radius-float`) only on floating UI (popovers, palette). 1px hairline borders. Grey `--chrome` panels.
- **Banned:** gradient text, glassmorphism/backdrop blur used as decoration, a kicker/eyebrow label above a heading, identical icon+heading+text cards, hard offset shadows, colored border-left > 1px, emoji or unicode used as icons (use `components/icons.tsx` or author an SVG in the same 1.6-stroke style), sparklines/progress rings standing in for content, typewriter text.
- **Motion:**
  - Exponential ease-out: `cubic-bezier(.16,1,.3,1)` or real springs from `motion/react`. Nothing bounces cartoonishly.
  - Every animation respects `prefers-reduced-motion`: use `useReducedMotion()` from `motion/react`, and show the final state instantly.
  - Animations that start on scroll use an IntersectionObserver or `useInView` from motion, and run once.
- **Accessibility:**
  - Full keyboard operation and visible focus.
  - Interactive canvas/SVG gets an accessible DOM equivalent: a visually hidden list with `className="sr-only"`, or `aria-live` for changing output.
  - Touch works; no hover-only affordances.
  - Minimum 44px touch targets on controls.
- **Responsive:** must look intentional from 360px to 1440px. The figure body width is the article text column (up to ~1000px; wide figures fill it).
- **Honesty:** never invent facts. Use the numbers given in your task or in `content.ts`. Illustrative demo content (chat messages, shop names) is allowed only if the figure caption or an in-figure note labels it illustrative or demo.

## Engineering rules
- Stack: React 19 + TypeScript + Vite. Installed libs you may use: `motion` (`import { motion, AnimatePresence, useReducedMotion, useInView, animate } from 'motion/react'`), `gsap`, `d3-force`. **Do not add dependencies.**
- **Only edit the files you own** (listed in your task). Put your CSS in a sibling file you own, e.g. `src/figures/WalletDeck.css`, imported from your component. Prefix every class with your figure prefix (e.g. `.deck-`). Do not edit `site.css`, `tokens.css`, `content.ts` or any other shared file. If you need a shared change, write it in your final report instead.
- Keep the exported component name and signature exactly as the stub has it (no required props).
- A dev server is already running at **http://localhost:5199** with hot reload. Do NOT start another dev server or kill that one. Before finishing:
  - `cd /Users/alanyang/Desktop/alan-portfolio/site && npx tsc -b && npx vite build` must pass.
  - Verify visually with the browser CLI through the helper: `/tmp/ab.sh <your-session-name> set viewport 1440 900`, `/tmp/ab.sh <s> open http://localhost:5199/#<anchor>`, `/tmp/ab.sh <s> screenshot /tmp/<name>.png`. Then read the PNG.
  - Also check 390px wide and both themes. Use `/tmp/ab.sh <s> eval "..."` to click or scroll if needed.
  - Use your OWN session name so you don't fight other agents.
- Keep tool output small: don't cat huge files, and don't `find` inside node_modules.
- Performance: pause rAF loops and simulations when offscreen (IntersectionObserver). No layout thrash in animation loops.
- Final report (under 200 words): what you built, the files you touched, how you verified it (screenshots taken), and any shared-file change you need from the lead.
