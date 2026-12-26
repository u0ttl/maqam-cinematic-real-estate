# AGENTS.md — MAQAM (مَقَام) Cinematic Real Estate Studio

## Project Identity
- **Brand**: مَقَام | MAQAM — *"حيث يسكن الضوء في الحجر"* / *"Where Light Inhabits Stone"*
- **Status**: Conceptual luxury real estate showcase (مشروع تجريبي تصوري). All properties, prices, units, and media are fictional demonstration assets.
- **Primary Language**: Arabic (RTL), with full English (LTR) support.

## Architectural & Creative Standards
- Visual direction: Monolithic coastal-highland sanctuary carved into dark basalt cliffs with warm honed Roman travertine cantilevered slabs, vertical fluted aged-bronze brise-soleil screens, smoked oak soffits, low-iron structural glass, and dark slate mirror infinity pools.
- Palette: Obsidian canvas `#0E0E0D`, Basalt surface `#171614`, Honed Travertine light `#F2ECE3`, Parchment ink `#F4EFE6`, Brushed Bronze `#B8935A`, Deep Espresso ink `#1B1917`.
- Typography: `Amiri` (Arabic editorial display), `IBM Plex Sans Arabic` (Arabic UI/body), `Cormorant Garamond` (English display), `Plus Jakarta Sans` (English UI/body).
- Strictly avoid clichés: no purple-on-dark gradients, no neon glows, no SaaS card-soup, no headline biscuit pills with pulsing dots, no fake testimonials or fabricated ROI claims.

## Engineering Rules
- Stack: React 19 + Vite + TypeScript + Vanilla CSS (design tokens) + GSAP/ScrollTrigger + Lenis + Three.js (dynamic import) + Express + SQLite (`node:sqlite` / `better-sqlite3`) + Zod.
- Every button, filter, route, favorite, comparison tool, form, and admin CMS action must work against real state and real backend API endpoints.
- WebGL must gracefully fall back to high-resolution architectural visuals on unsupported devices, respect `prefers-reduced-motion`, pause rendering when off-screen or hidden, and dispose resources cleanly on unmount.
- Zero external uncached hotlinked images in the final build; all visual assets stored locally under `public/images/` as optimized WebP.

## Security Rules
- Never commit secrets or credentials.
- Admin routes require server-verified HttpOnly signed sessions; passwords hashed with Node `crypto.scryptSync` + per-user salt.
- All user inputs validated with `zod` and written via parameterized SQL queries.
- Mark conceptual/demo site appropriately in metadata and UI notices.

## Directory Map
- `src/` — React frontend (pages, components, 3D engine, styles, i18n, API client)
- `server/` — Express API server, auth, validation, rate limiting, static production host
- `database/` — SQLite schema & seed script
- `public/images/` — Cohesive photorealistic WebP asset library
- `docs/` — Research, direction, visual bible, storyboard, architecture, design system
- `reports/` — Audits (skills, visual, performance, security, tests, final)
- `licenses/` — Asset & library licenses log
- `memory/` — Progress tracking, decisions log, master index
