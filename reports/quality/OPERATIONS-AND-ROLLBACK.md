# MAQAM — Operations, Testing, Release & Rollback Runbook

## 1. Local Isolated Verification
```bash
# Web & Server quality gates (zero production writes)
npm run typecheck
node --check server/index.mjs server/firestore.mjs server/lib/domain.mjs scripts/seed_firestore.mjs
node --test tests/server/domain.test.mjs
npm run build

# Native Android unit tests & Room schema export
cd native-android && ./gradlew testDebugUnitTest --no-daemon

# Explicit versioned Firestore catalog seed (run ONLY manually on fresh/target DB)
node scripts/seed_firestore.mjs
```

## 2. Health Probes (Cloud Run)
- **Liveness:** `GET /api/health/live` → `200 { status: "ok", probe: "liveness" }` (safe even during transient DB outage).
- **Readiness:** `GET /api/health/ready` → `200 { status: "ready" }` or `503 { status: "degraded" }` (bounded 4s Firestore probe).
- **Legacy summary:** `GET /api/health` → `200`.

## 3. Production Rollback Plan
1. **Cloud Run (Web + API):**
   - Previous healthy revision: **`maqam-real-estate-00004-lbg`** (current live: **`maqam-real-estate-00006-lxh`**).
   - Command (requires explicit owner approval):
     ```bash
     gcloud run services update-traffic maqam-real-estate \
       --to-revisions=maqam-real-estate-00004-lbg=100 \
       --region=europe-west2 --project=reverberant-hall-m8spf
     ```
2. **Git / Source Code:**
   - Restore tags preserved: `v3-baseline`, `v4.1-cloud-live`, `v4.2-pwa-capacitor`, `pre-v4.3-backup`, `pre-v5-backup`, `pre-v5.1-backup`.
3. **Android App (`android-releases`):**
   - Previous signed APKs preserved: `V5.0.0-beta` (`code 4`), `V4.3.0` (`code 3`), `V4.2.0` (`code 2`). Note: Android disallows installing a lower `versionCode` over a higher one without uninstalling first (or shipping a rolled-back rebuild with a higher `versionCode`).
4. **Room Database (`maqam_native.db`):**
   - `MIGRATION_1_2` is purely additive (`ALTER TABLE ... ADD COLUMN`) + status mapping (`pending→saved_local`, `synced→received`, `failed→needs_correction`), preserving every existing user record without destructive reset.
