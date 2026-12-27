# Deployment & Cloud Architecture — مَقَام | MAQAM

This document describes the live cloud architecture and deployment workflow for **MAQAM**.

## Live Production

| Item | Value |
| :--- | :--- |
| **Custom Domain** | https://maqama.cloud.run |
| **Default Cloud Run URL** | https://maqam-real-estate-109764585141.europe-west2.run.app |
| **Region** | `europe-west2` |
| **Runtime** | Node.js 22 (`--no-build --base-image=nodejs22 --run-upload`) |
| **Scaling (Starter Tier)** | `--max=1 --no-cpu-boost` |
| **Database** | Cloud Firestore Enterprise (`maqam-db`, `--free-tier-limited`) |
| **Auth** | Firebase Auth (Google Sign-In, ID token verified server-side) |

## Data Flow & Security Model

1. **Public Showcase Browsing**
   - Visitors browse all 16 routes without signing in.
   - Public catalog reads (`/api/projects`, `/api/units`, `/api/amenities`, `/api/materials`, `/api/content`) are served by Express 5 via `firebase-admin` against Firestore Enterprise (`maqam-db`).
   - Catalog documents auto-seed idempotently via `ensureSeeded()` on first request if `projects` is empty (no customer PII or fake leads are seeded).

2. **Public Lead Submissions**
   - `POST /api/inquiries` and `POST /api/tours` pass through CSRF `Origin`/`Referer` verification, `express-rate-limit` (`submitLimiter`), and strict Zod schema validation before writing to Firestore via `firebase-admin`.
   - Direct client creation on `/inquiries` and `/tour_requests` is blocked (`allow create: if false;`).

3. **Authenticated Shortlist Sync & Admin CMS**
   - Signed-in Google users persist personal `favorites` (max 50) and `compareList` (max 3) directly to `/users/{uid}` in Firestore (`isOwner(uid)` only, `list` denied).
   - `/admin` uses `signInWithPopup(auth, GoogleAuthProvider)` and sends `Authorization: Bearer <Firebase ID Token>` to `/api/admin/*`. The server verifies the token with `adminAuth.verifyIdToken()` and checks `email === MAQAM_ADMIN_EMAIL` (lowercase) and `email_verified === true`.
   - Helmet sets `crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' }` and Firebase-compatible CSP directives so Google Sign-In popups work cleanly.

4. **Firestore Security Rules (`firestore.rules`)**
   - Independently audited score: **`4 / 5`** (0 critical, 0 major, 0 moderate findings).
   - Prototype rules covering default deny, verified single-admin access on catalog/leads, server-only lead creation, and owner-only `/users/{uid}`.
   - Minor hardening backlog for future iteration: guard `'email' in request.auth.token` inside `isAdmin()`, bind path IDs (`slug`/`code`/`key`) on create and freeze identity fields on admin updates, use `request.time` or ISO regex for `updatedAt`, and add element-level bounds for `compareList`/`favorites`.

## Lean Cloud Run Bundle (`.cloudrun-dist/`)

Because frontend libraries (`firebase` Web SDK, `three`, `lucide-react`, `gsap`, `@fontsource/*`) are already compiled into `dist/`, full root `node_modules/` exceeds Cloud Run's 250 MiB `--no-build` upload limit (~466 MB).

To keep uploads lean and cold starts fast (~90 MB):

```bash
npm run build
rm -rf .cloudrun-dist && mkdir -p .cloudrun-dist
cp -r dist server firebase-applet-config.json .cloudrun-dist/
# Write .cloudrun-dist/package.json containing only:
# express, express-rate-limit, firebase-admin, helmet, zod
npm --prefix .cloudrun-dist install --omit=dev --no-audit --no-fund
```

Deploy with:

```bash
CLOUDSDK_CORE_INTERACTIVE_UX_STYLE=OFF gcloud alpha run deploy maqam-real-estate \
  --project=<PROJECT_ID> \
  --source .cloudrun-dist --no-build --base-image=nodejs22 --run-upload \
  --region=europe-west2 --allow-unauthenticated \
  --max=1 --no-cpu-boost \
  --set-env-vars NODE_ENV=production \
  --labels=managed-by=antigravity --quiet
```

## Release Rules & Auth Domains

- Release Firestore rules via:
  ```bash
  gcloud alpha firebase security-rules release "cloud.firestore/maqam-db" \
    --source=firestore.rules --project=<PROJECT_ID> --quiet
  ```
- After any new custom domain mapping (`.cloud.run`), ensure the domain and all `run.googleapis.com/urls` appear in Firebase Auth authorized domains (allow up to 60 seconds for propagation).

## Environment Variables

- `PORT` — HTTP port (defaults to `8080` on Cloud Run)
- `NODE_ENV` — `production` enables HSTS and `upgrade-insecure-requests`
- `MAQAM_ADMIN_EMAIL` — optional override for the verified admin Google email
