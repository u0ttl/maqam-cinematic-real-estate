# MAQAM V5.1 — Progress Tracker

**Branch:** `feat/v5.1-cinematic-overhaul` (HEAD: `4b9d070` + final docs commit)  
**Restore Tag:** `pre-v5.1-backup` (`11daee2`)  
**Previous Live Site:** `https://maqama.cloud.run` (`maqam-real-estate-00004-lbg`, untouched)  
**Target Release:** `MAQAM V5.1.0` (`versionCode: 5`, `run.cloud.maqama.app`, same signing cert `86c83112...24b0a`)

## Phases
- [x] **Phase 0:** Backup tag `pre-v5.1-backup`, branch `feat/v5.1-cinematic-overhaul`, environment & tool audit.
- [x] **Phase 1:** Installed Blender `4.0.2`, downloaded 8 official OFL fonts (`Amiri`, `IBM Plex Sans Arabic`, `Cormorant Garamond`, `Plus Jakarta Sans`), integrated **Google Filament `1.57.1`**.
- [x] **Phase 2:** Authored custom Blender architectural model (`assets/models/maqam-estate.blend` `4.9 MB` + `maqam-estate.glb` `1.4 MB`) with 19 PBR textures, cliff terrain, 3 collections, pools, terraces, louvers, stairs, landscaping, named floor nodes, and Cycles preview renders.
- [x] **Phase 3:** Replaced Compose `Canvas` maquette with real **Google Filament `1.57.1`** PBR GLB viewer (`FilamentMaquetteView.kt`) — fixed `Manipulator.jumpToBookmark`, adaptive software-GPU throttling, closer hero framing, sky/IBL presets, exploded floor transforms, and aerial fallback.
- [x] **Phase 4:** Complete Native Compose UI Overhaul — fixed clipped `التالي` button (`WindowInsets`), obsidian-on-bronze contrast, OFL luxury fonts, per-unit bundled full-res imagery (`localDrawableForImage`), and all RTL/BiDi isolates (`م²`, `285–840`, `@u0ttl`).
- [x] **Phase 5:** Built signed `MAQAM-V5.1.0-native-release.apk` (`37 MB`, `sha256: c264aac1...`) & `.aab` (`28 MB`, `sha256: 29e737c5...`), verified strict Maven metadata, `7/7` JUnit tests, `apksigner`, and `jarsigner`.
- [x] **Phase 6:** Ran **free GitHub Actions Android API 34 Emulator** (`52118503732`, `52119424310`), captured & visually inspected real screenshots (`01`..`07`), `maqam_v51.mp4` (`130 KB`), `filament_and_crashes.txt` (`0` crashes, `Loaded 209 entities`), `meminfo.txt` (`WebViews: 0`, `206.2 MB PSS`), and `gfxinfo`.
- [x] **Phase 7:** Completed all 11 audit reports (`MASTER-AUDIT.md`, `BUG-REGISTRY.md`, `TEST-MATRIX.csv`, `VISUAL-AUDIT.md`, `SECURITY-AUDIT.md`, `PERFORMANCE-AUDIT.md`, `NATIVE-ANDROID-AUDIT.md`, `3D-QUALITY-AUDIT.md`, `COST-AUDIT.md`, `SKILLS-USAGE.md`, `FINAL-ACCEPTANCE.md`).
- [x] **Phase 8:** Final local delivery ready — **NOT merged to `main`, NOT published publicly, live site untouched pending explicit user approval**.
