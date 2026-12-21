---
name: Alan Yang · The Card
description: A blue table with the things Alan has built lying on it, and Alan's business card in the middle. The back of the card is a coffee stamp card. Each project has its own colour, its own object and one thing to try.
colors:
  ink: "#14161b"
  paper: "#fdfdfb"
  table: "#2f5bff"
  lemon: "#ffc21f"
  atlas: "#ffb52b"
  stamplx: "#124324"
  edumate: "#c9baff"
  botornot: "#8ed8ff"
  lalamove: "#ff6a1f"
  solos: "#e8ecf2"
  more: "#ffc4d3"
typography:
  display:
    fontFamily: "'Special Gothic Expanded One', 'Alan Hei HK', 'PingFang HK', 'Arial Black', sans-serif"
    fontSize: "clamp(46px, 8.3vw, 132px)"
    fontWeight: 400
    lineHeight: 0.88
    letterSpacing: "-0.03em"
  heading:
    fontFamily: "'Special Gothic Expanded One', 'Alan Hei HK', 'PingFang HK', 'Arial Black', sans-serif"
    fontSize: "clamp(26px, 2.5vw, 38px)"
    fontWeight: 400
    lineHeight: 0.96
    letterSpacing: "-0.03em"
  lead:
    fontFamily: "'Special Gothic Variable', 'PingFang HK', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(20px, 1.75vw, 27px)"
    fontWeight: 500
    lineHeight: 1.3
  body:
    fontFamily: "'Special Gothic Variable', 'PingFang HK', 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(17px, 0.55vw + 11px, 20px)"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  control: "9px"
  card: "0.42 cm on the table's own scale"
spacing:
  pad: "clamp(20px, 5vw, 88px)"
  scene: "clamp(88px, 11vw, 170px)"
  measure: "1320px"
---

# Design system: The Card

## The idea

**You sit down at Alan's table.** A business card lies in the middle of a blue table, among the things Alan has built: a book (Beever Atlas), a phone (Stamplx), a pocket tutor (EduMate), a robot with a "Hello my name is HUMAN" sticker (BotOrNot), a parcel (Lalamove), a pair of smart glasses (Solos). Scroll, and the card turns over. The back is a coffee stamp card, like the ones Stamplx replaces. It slides into the corner, becomes the menu, and gets a stamp for every project you stop at. On the last screen the card is back on the table, next to a coffee.

The idea does three jobs. It says who this is in the first second, it makes "look at my work" a small game with an end, and the end is the thing the site is for: meeting for a coffee.

## Rules

1. **Objects, not illustrations of software.** Every project is one physical thing you would recognise with the text covered up. If a project needs a diagram to be understood, find a better object.
2. **One colour per place.** The table is blue. Each project fills the screen with one flat colour, and nothing else uses it. No gradients behind text, no cards on a grey ground, no dark mode.
3. **One thing to try per project.** Turn the book's pages. Feel a 550 ms stall and then the 43 ms fix. Hold the button and ask. Guess who wrote the post. Watch the parcel collect its stickers. Tilt the glasses.
4. **Show the real thing.** The four BotOrNot posts are exact model outputs. The wallet is the real product's layout with demo shops. What is a drawing or a toy says so in small print next to it.
5. **Reading never needs playing.** Every claim is plain text on the page. The demos prove it; they do not hide it.

## The table, in centimetres

Everything rendered is laid out in real centimetres. `--u` is the size of one centimetre on screen. Each picture is stored as two layers, the object and its shadow, with their size and offset in `src/v5/table.json`, so an object can be lifted by moving the two layers apart. All shadows fall the same way (down and to the right), because every object was lit by the same sun.

| Where | `--u` |
|---|---|
| The table | `min(max(100vw / 46, 100svh / 29), 100svh / 21)` |
| The table on a tall screen | `max(100vw / 19.4, 100svh / 42)`; the card stands upright |
| A phone held sideways | `100svh / 17.5`; the name goes on one line |
| Each scene | its own `clamp()`, next to the object it sizes |

The Blender scripts, textures and the packing step are in `art/`.

## Colour

| Place | Colour | Text on it |
|---|---|---|
| Table, menu, contact | `#2f5bff` with a soft light from the top left | white |
| Beever Atlas | `#ffb52b` | ink |
| Stamplx | `#124324` | white, lemon numbers |
| EduMate | `#c9baff` | ink |
| BotOrNot | `#8ed8ff` | ink |
| Lalamove Driver | `#ff6a1f` | ink |
| Solos AirGo | `#e8ecf2` | ink |
| Smaller things | `#ffc4d3` | ink |
| Career | `#fdfdfb` | ink |
| Ask | `#ffc21f` | ink |

Neighbours always differ strongly in hue or lightness. Sections meet at a perforated edge, like a torn strip of coupons. Stamp inks are darker versions of the project colours (`INK` in `src/v5/bits.tsx`), because they have to read on white.

## Type

- **Special Gothic Expanded One** for names and numbers: wide, heavy, a little like lettering on a parcel or a shop front. Always tight (`-0.03em`), never in paragraphs.
- **Special Gothic** for everything you read, 400 to 700. Body text is 17 to 20 px.
- **Chinese display** is Chiron Hei HK 900 for 繁體 and Noto Sans SC 900 for 简体, cut down to the characters the page uses (about 100 KB each). After changing Chinese copy run `npm run cjk-font`, or a new character will fall back to the system font.
- Chinese headings get more line height (1.02 to 1.16) and almost no tracking. Lines break between words, not inside them (`<Zh>` in `bits.tsx`, with BudouX). No italics.
- No small caps, no letter-spaced labels above headings, no monospace.

## Movement

- The card is the only thing that moves by scroll in the hero: it turns over between 4% and 36%, and goes to the corner between 50% and 80%.
- A stamp lands with one thunk. Pages turn in one second. Objects lift 2 to 3 mm when you point at them.
- One easing for things that settle: `cubic-bezier(0.16, 1, 0.3, 1)`.
- Reduced motion: the hero is one still screen, nothing plays by itself, and every demo shows its end state or works without animation.

## The corner card

It is the menu, the progress bar and the souvenir. It comes in at full height, then rests half under the edge so it does not cover what you are reading. It comes up for a new stamp. It hides on the last screen, because the card is back on the table there. Stamps are kept in this browser (`localStorage`, key `alan-card`) and nowhere else.

## Writing

- First person, short, plain. Say what was built and what it changed.
- Numbers come from `src/data/content.ts` and `PRODUCT.md`. Do not round up, and say when a benchmark is in-house or a figure belongs to an earlier version.
- Three languages, all in `src/v5/copy.ts`: English, 繁體中文 (書面語) and 简体中文. A change to one is a change to three.
- No invented users, customers or quotes. Demo shops and sample chats are labelled.

## Access

- WCAG 2.2 AA contrast, 44 px targets, visible focus (ink, or lemon on dark), a skip link, one `h1`.
- The faces of the card and the pages of the book that you cannot see are `inert` and hidden.
- The English page is in the HTML before any script runs. Chinese loads its own words and font.
- Without WebGL the glasses are a picture. Without the Ask service the page answers from its own facts.

## Do not

- Do not add a second accent colour to a scene, or a card with a border and a shadow around text.
- Do not put two objects in one project.
- Do not let the corner card cover a button.
- Do not use stock photos, AI pictures or fake screenshots.
