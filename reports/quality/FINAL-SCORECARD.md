# MAQAM — 10-Axis Final Quality Scorecard (`feat/quality-v5.2-hardening`)

**Reference Baseline:** `main` (`2f0f71d`, `V5.1.0-beta`) · **Working Branch:** `feat/quality-v5.2-hardening`  
**Important:** *No unverified 10/10 claims.* Lab metrics, emulator captures, and unit tests are separated strictly from field/physical-device checks.

| Axis | Status | Verified Evidence | Honest Remaining Gaps / Limits |
| :--- | :---: | :--- | :--- |
| **1. Data Integrity, Idempotency & Migrations** | **PASS (Code + Unit/Concurrency)** | Atomic Firestore tx (`20` parallel dupes → `1` doc, `409` mismatch), explicit CLI seed (no counter reset), Android outbox-first + `Room v2` exported schema + `MIGRATION_1_2` | Live Firestore server deployment & physical-device Room `v1→v2` upgrade test pending owner approval/device |
| **2. End-to-End Journeys & State Isolation** | **PASS (Code + Build)** | `HomePage` `Promise.allSettled` + per-section retry, `AppContext` guest/account isolation + `remoteLoadedForUid` gate, strict tour date/time/ref checks, honest pending-review copy | Full multi-account Auth E2E test against Firebase Auth emulator not yet automated |
| **3. Regression-Preventing Tests & CI Gates** | **PASS (Upgraded)** | `final_audit.py` & `verify_app.py` now fail strictly (removed legacy password check); `ci.yml` runs `typecheck` + syntax + `node --test` + `build` | Branch protection rules require manual GitHub repo admin config; Firestore Rules unit test emulator pending |
| **4. Visual Identity & Editorial Craft** | **PASS (Verified V5.1)** | Verified V5.1 screenshots (`01`–`07`), OFL `Amiri`/`IBM Plex`/`Cormorant`/`Plus Jakarta`, obsidian-on-bronze contrast, distinct per-unit imagery, clean RTL/BiDi, conceptual demo notices intact | Human usability testing with target end-users not conducted |
| **5. 3D, Media & Resource Lifecycle** | **PASS (Hardened + Validator)** | `Maqam3DScene.tsx` disposes `Mesh`/`Points`/`Line`/textures + `webglcontextlost`; `FilamentMaquetteView.kt` adds `FilamentViewerState`, `ON_STOP`, no duplicate `Choreographer`, loading overlay; Khronos glTF Validator: **`0 errors`** | `125` tangent-space warnings (`export_tangents=True` follow-up) & 20x repeated open/close physical GPU soak test pending |
| **6. Measured Performance** | **PARTIAL (Lab Only)** | Archived Lighthouse `v4.3` (`Desktop 100`, `Mobile 93`, `/download 98`, `LCP 2.04s`) & API 34 emulator (`206.2 MB PSS` with GLB, `0` crashes) | No CrUX field CWV sample; no Android Macrobenchmark / Baseline Profile / physical GPU FPS yet; Lighthouse must be re-run on merged candidate |
| **7. Arabic RTL & Accessibility** | **PARTIAL (Improved)** | Cyclic `Tab` focus trap + `Escape` + focus restore on Film Reel modal; RTL BiDi isolates; `WindowInsets` | Full manual TalkBack & 1.5×–2.0× font-scale sweep on physical Android & formal WCAG 2.2 AA audit pending |
| **8. Security & Authorization** | **PASS (Code + Live V5.1)** | Server `400`/`401`/`403` verified live; `firestore.rules` aligned with `ADMIN_EMAIL`; `Idempotency-Key` validated; `redactForLog()` strips PII/tokens; `X-Request-Id` added | Dedicated Firebase Rules Emulator suite & formal OWASP ASVS checklist sign-off pending |
| **9. Operations, Scaling & Recovery** | **PASS (Hardened)** | `/api/health/live` vs `/api/health/ready`, cursor pagination (`limit <= 100`), redacted structured audit logs, `$0.00` Starter Tier verified | Full backup-restore drill in isolated project & load testing beyond demo traffic not executed |
| **10. Releases, PWA & Docs** | **PASS (Verified)** | `V5.1.0-beta` live on `/download` (`release.json`, `android-releases`, `SHA256SUMS.txt` matched byte-for-byte); `sw.js` bumped to `maqam-pwa-v5` requiring core bundles; `AGENTS.md` updated | `feat/quality-v5.2-hardening` is ready for Draft PR review; **not yet merged or deployed** (awaits explicit owner approval) |

## Official References Consulted
- Android Offline-first, Room Migrations, Core App Quality, Versioning, App Links (`developer.android.com`)
- Firestore Transactions, Query Cursors, Security Rules (`firebase.google.com/docs`)
- Khronos glTF Validator (`github.com/KhronosGroup/glTF-Validator`, `2.0.0-dev.3.10`)
- Google Filament (`google.github.io/filament/`), Three.js Resource Disposal (`threejs.org/manual`)
- Core Web Vitals & Service Worker Lifecycle (`web.dev`), WCAG 2.2 & W3C Modal Dialog Pattern (`w3.org`)
- Cloud Run Health Checks (`docs.cloud.google.com/run`), OWASP ASVS (`owasp.org`)

## Skills & Tools Actually Used
- **`design-taste-frontend`** & **`github`** skills were loaded earlier in this session; no unverified/missing skill usage is claimed.
- Tools executed directly: `node --test`, `tsc --noEmit`, `vite build`, `gltf-validator` (`2.0.0-dev.3.10`), `./gradlew testDebugUnitTest`, `git`, `gh`.
