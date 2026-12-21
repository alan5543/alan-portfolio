# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the owner's brief and a full-day resume session (2026-09-27). The owner said "design yourself, I am not going to interrupt", so no interview round was run. Facts below come from verified sources (repos, git history, press, resume answers); anything unverified is marked.

## Platform

web

## Stack
Vite + React 19 + TypeScript and plain CSS, with three.js only for the glasses. It is a static single-page site on Cloudflare Pages (`alanyang.pages.dev`), plus one Cloudflare Worker for the Ask section. The old site lives at `alan5543.github.io/alan-yang-profilio-app`.

## Users
- Recruiters and hiring managers in Toronto/Canada skimming quickly, arriving from a resume link or LinkedIn. They want to know who this is, what he built, whether it's real, and how to contact him.
- Technical interviewers and founders who dig deeper. They want to verify depth (architecture, metrics, repos) and get a sense of taste.
- Managers and friends who get the link from Alan and want to see what he is up to.
- Two hiring lanes coexist: **AI Research / AI Engineer** (LLM memory, RAG, agents) and **Mobile / Full-Stack** (React Native, native iOS/Android).

## Product Purpose
This is Alan Yang's personal site. It should make him memorable and credible within 10 seconds, prove depth on inspection, and route the visitor to one of two resumes or to contact. Success means the visitor leaves with "the agent-memory guy who also builds beautiful native-feeling apps", having downloaded a resume or clicked email or LinkedIn. Since December 2026 the offer that ends the page is a coffee.

## Positioning
He builds memory for AI agents (Beever Atlas: team chat → a cited, self-updating LLM Wiki with graph + vector memory and per-fact ACLs) and ships product-grade mobile craft (Stamplx: a wallet of stamp cards). Few engineers own both agentic backend depth and mobile interaction polish.

## Operating Context
- Visited on desktop (recruiter laptops) and on phones (LinkedIn taps).
- Must load fast and read well with no interaction. Interaction rewards curiosity and is never required.

## Capabilities and Constraints
- Static hosting. The one live call is the Ask section (Workers AI, grounded in the site's facts). It must keep working from the local facts when that service is down. Every project demo runs in the page.
- Three languages: English (primary), 繁體中文 in 書面語, 简体中文.

## Brand Commitments
- Name: Alan Yang. GitHub alan5543, LinkedIn alanyang514, email kai.y.yang@mail.mcgill.ca, based in Toronto, ON.
- Titles: AI Research Engineer @ Beever AI (Votee AI's Toronto research lab, Feb 2026–present); Co-Founder & CTO @ Stamplx (Jan 2026–present); Research Assistant @ McGill (Aug 2024–Jan 2025); Mobile Software Engineer @ Lalamove (Jun 2022–Jul 2023); Machine Learning Engineer @ Solos (Sep 2021–May 2022).

## Evidence on Hand
- Beever Atlas OSS: 455 GitHub stars (December 2026); 573 of the repository's 678 commits are Alan's; PR Newswire release syndicated to Yahoo Finance (May 2026); Toronto Tech Week 2026; MCP server on the Official MCP Registry; BeeverBench (in-house, 92 questions): 72% vs 37% against reranked RAG, multi-hop 67% vs 10%; no leaks in permission tests; 15+ connectors.
- Stamplx: now a web app (v2), so customers install nothing; counter codes work once. The first version was React Native (New Arch) + Expo for iOS, Android, iPad and web: 86 screens, ~3,400 tests, gesture stalls 550→43ms, card-open 729→419ms. No launch, user or customer claims. stamplx.com, demo.stamplx.com.
- EduMate (with 60pins HK): Cantonese voice AI classroom assistant in HK secondary schools; extends open-source xiaozhi-esp32-server; textbook RAG + MCP tools.
- BotOrNot: Phi-3.5-mini 3.8B, 100k tweets, GPT-4o detector evasion 4% → 34%, Mila poster.
- Lalamove Android Driver app (Google Play, 20+ markets): Kotlin refactor, crashes −30%, 85% coverage.
- Solos AirGo (Google Play): Swift/Kotlin BLE native plugins; CES 2022 demo; IMU CNN at 80%.
- Also: ContentFarm (LangGraph, 6 agents), Telegram Travel Agent (4 sub-agents, 7 MCP servers), GroceryShare (Swift iOS), McGill UAsk (MERN), FLAN-Phi-2 (QLoRA).
- Education: McGill M.Sc. CS 3.92; CityU B.Eng. First Class, 2/80.
- Assets: old-site images (person.jpg portrait, project screenshots) at github.com/alan5543/alan-yang-profilio-app/src/images; resumes at ~/Desktop/RESUME/2026-09/*.pdf.
- **Do not fabricate:** user counts, customers, salaries, testimonials, or any public benchmark wins (LoCoMo results were unfavourable and are excluded).

## Product Principles
1. Proof over adjectives: every claim sits next to a number, a repo, or a press link.
2. Two lanes, one person: the AI and mobile identities reinforce each other and never compete.
3. Delight rewards curiosity; content never hides behind interaction.
4. Honest status: pre-launch is pre-launch, and in-house benchmarks are labelled in-house.

## Accessibility & Inclusion
WCAG 2.2 AA contrast; full keyboard access; `prefers-reduced-motion` gets a calm, fully readable version; real HTML text for the hero headline (LCP); touch-friendly on mobile.
