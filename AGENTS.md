# AGENTS.md — MAQAM (مَقَام) Cinematic Real Estate Studio

## Project Identity
- **Brand**: مَقَام | MAQAM — *"حيث يسكن الضوء في الحجر"* / *"Where Light Inhabits Stone"*
- **Status**: Conceptual luxury real estate showcase (مشروع تجريبي تصوري). All properties, prices, units, media, and 3D models are fictional demonstration assets.
- **Primary Language**: Arabic (`RTL`), with full English (`LTR`) support.

## Architectural & Creative Standards
- Visual direction: Monolithic coastal-highland sanctuary carved into dark basalt cliffs with honed Roman travertine cantilevered slabs, vertical fluted aged-bronze brise-soleil screens, smoked oak soffits, low-iron glass, and mirror infinity pools.
- Palette: Obsidian canvas `#0C0C0B` / `#0E0E0D`, Basalt surface `#151412`, Honed Travertine `#F2ECE3`, Parchment ink `#F4EFE6`, Brushed Bronze `#C29B5F`, Deep Espresso ink `#1B1917`.
- Typography: `Amiri` (Arabic display), `IBM Plex Sans Arabic` (Arabic UI/body), `Cormorant Garamond` (English display), `Plus Jakarta Sans` (English UI/body). All bundled locally (SIL OFL 1.1).
- Avoid clichés: no purple gradients, no neon glows, no SaaS card-soup, no fake testimonials, no fabricated ROI claims, no unrequested removal of `noindex`.

## Actual Stack (Authoritative — Supersedes Legacy SQLite Docs)
- **Web Frontend**: React 19 + Vite + TypeScript + Vanilla CSS + GSAP/ScrollTrigger + Lenis + Three.js (lazy chunk, disposes Mesh/Points/Line/textures cleanly).
- **PWA**: `public/sw.js` (`maqam-pwa-v5`) requiring core HTML + entry JS/CSS bundles on install, `no-cache` for `release.json`.
- **Backend API**: Express (`server/index.mjs`) + **Cloud Firestore Enterprise (`maqam-db`)** via `firebase-admin` + Zod + Helmet + Rate Limit.
  - Pure transactional helpers in `server/lib/domain.mjs`: atomic `Idempotency-Key` (`idempotency_keys` collection, `409 IDEMPOTENCY_CONFLICT` on mismatched payload), `Asia/Riyadh` date/time checks, PII-redacted structured logs, cursor pagination.
  - **No auto-seeding in GET/POST handlers**: use explicit versioned CLI `node scripts/seed_firestore.mjs` (insert-only, never resets counters).
  - Probes: `/api/health/live` (liveness), `/api/health/ready` (readiness), `/api/health` (legacy summary).
- **Auth & Authorization**: Firebase Auth (Google Sign-In ID tokens verified server-side + verified email match with `MAQAM_ADMIN_EMAIL`, consistent with `firestore.rules`). Never rely on `Origin` alone for auth.
- **Native Android App (`native-android/`)**: Kotlin + Jetpack Compose + Material 3 + Navigation Compose + Room (`version = 2`, `exportSchema = true`, non-destructive `MIGRATION_1_2`) + DataStore + WorkManager (`MAX_ATTEMPTS = 6`, `Idempotency-Key` header) + Coil + Retrofit + **Google Filament `1.57.1` PBR** (`assets/models/maqam-estate.glb`, `1.4 MB`).
  - Legacy hybrid fallback (`android/`, `ios/` Capacitor) preserved independently without modification.

## Engineering & Safety Rules
- Never commit keystores, passwords, tokens, or personal credentials.
- Never write synthetic test bookings/inquiries into production Firestore; use in-memory transactional fakes or isolated emulators.
- All release artifacts must match `public/release.json` (`versionName`, `versionCode`, byte size, SHA-256, signing cert).
- Do not merge to `main`, deploy to Cloud Run, or publish public releases without explicit owner approval in the current session.

## Verification Commands
- Web & Server: `npm run typecheck && node --test tests/server/domain.test.mjs && npm run build`
- Android Unit Tests: `cd native-android && ./gradlew testDebugUnitTest --no-daemon`
- Explicit Firestore Seed (isolated/manual only): `node scripts/seed_firestore.mjs`
