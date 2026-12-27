# Release Management & Rollback Plan — مَقَام | MAQAM

## 1. Unified Version Source of Truth
Every release updates:
1. `src/lib/appVersion.ts` (`APP_VERSION_NAME`, `APP_VERSION_CODE`)
2. `android/app/build.gradle` (`versionCode` strictly incremented, `versionName`)
3. `public/release.json` (automatically stamped by `python3 scripts/update_release_manifest.py` using real built APK/AAB bytes, SHA-256 digests, and `apksigner` cert SHA-256)

Both the `/download` page and the in-app `UpdatePrompt` read directly from `https://maqama.cloud.run/release.json` (with `Cache-Control: no-cache, no-store, must-revalidate`).

## 2. Publishing a Future Release (V4.4+)
1. Create a restore tag: `git tag pre-v4.4-backup && git push origin pre-v4.4-backup`
2. Bump `versionCode` (+1) and `versionName` in `src/lib/appVersion.ts` and `android/app/build.gradle`.
3. Keep the **exact same `applicationId` (`run.cloud.maqama.app`)** and **exact same keystore (`maqam-release.jks`)** so Android updates cleanly over existing installs without wiping user data.
4. Build & sync web: `npm run build && npx cap sync`
5. Build signed APK & AAB:
   ```bash
   source /home/antigravity/maqam-keystore/keystore.env
   cd android && ./gradlew assembleRelease bundleRelease --no-daemon
   ```
6. Copy to `releases/MAQAM-vX.Y.Z-release.{apk,aab}` and run:
   ```bash
   python3 scripts/update_release_manifest.py
   ```
7. Verify signatures (`apksigner verify --verbose` & `jarsigner -verify`) and confirm signing cert SHA-256 matches `86c8311229c7b437754278bcd3a9c0f256b1ecd544b45fd5102bc7ef82424b0a`.
8. Move the previous version entry into `previousVersions` inside `public/release.json`.
9. Test APK upgrade on a physical Android device **over the previous version** and verify favorites/language persist.
10. Push new binaries to `android-releases` branch (or GitHub Release assets if upload host is authenticated), then deploy updated Cloud Run web bundle so `release.json` points only to live verified files.

## 3. Signing Keystore Security & Encrypted Backup
- Live keystore path (OUTSIDE Git): `/home/antigravity/maqam-keystore/maqam-release.jks`
- Encrypted backup (AES-256-CBC, PBKDF2 200,000 iterations): `/home/antigravity/maqam-keystore/maqam-release.jks.enc`
- Move `maqam-release.jks.enc` and `backup-passphrase.txt` into **two separate secure offline locations** (e.g., encrypted password manager + offline drive).
- To decrypt when restoring on another machine:
  ```bash
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 \
    -in maqam-release.jks.enc -out maqam-release.jks
  ```
- **Never commit `.jks`, `.enc`, `keystore.env`, or `backup-passphrase.txt` to GitHub.**

## 4. Rollback Plan
### Rollback Web / Cloud Run
1. List previous revisions:
   `gcloud run revisions list --service=maqam-real-estate --project=reverberant-hall-m8spf --region=europe-west2`
2. Route 100% traffic instantly to a healthy previous revision (e.g. `maqam-real-estate-00003-gq6`):
   `gcloud run services update-traffic maqam-real-estate --to-revisions=maqam-real-estate-00003-gq6=100 --region=europe-west2`
3. Restore source from Git tag (`pre-v4.3-backup` or `v4.2-pwa-capacitor`).

### Rollback Android Distribution
1. Previous verified APK remains permanently available on `android-releases`:
   `MAQAM-v4.2.0-release.apk` (SHA-256: `62dac50e6bf6a1fff286853b2c640f445152fbe65c1d6d18e92f282234c32eeb`).
2. Note: Android OS blocks downgrading `versionCode` in-place; if a bad release goes out, **ship a hotfix with `versionCode + 1`** containing the reverted web code, rather than asking users to uninstall (which clears `localStorage`).
