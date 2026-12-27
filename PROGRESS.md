# MAQAM V5.1 — Progress Tracker

**Branch:** `feat/v5.1-cinematic-overhaul`  
**Restore Tag:** `pre-v5.1-backup` (`11daee2`)  
**Previous Live Site:** `https://maqama.cloud.run` (`maqam-real-estate-00004-lbg`, untouched)  
**Target Release:** `MAQAM V5.1.0` (`versionCode: 5`, `run.cloud.maqama.app`, same signing cert `86c83112...24b0a`)

## Phases
- [x] **Phase 0:** Backup tag `pre-v5.1-backup`, branch `feat/v5.1-cinematic-overhaul`, environment & tool audit.
- [/] **Phase 1:** Install Blender 4.0.2, download official OFL fonts (`Amiri`, `IBM Plex Sans Arabic`, `Cormorant Garamond`, `Plus Jakarta Sans`), verify Google Filament `1.57.1` compatibility.
- [ ] **Phase 2:** Author custom Blender architectural model (`assets/models/maqam-estate.blend` + `maqam-estate.glb`) with PBR textures, cliff terrain, 3 collections, pools, terraces, louvers, stairs, landscaping, named floor nodes, and Blender preview renders.
- [ ] **Phase 3:** Integrate **Google Filament (`1.57.1`)** into `native-android/` replacing Compose `Canvas` maquette with real PBR GLB viewer, dynamic Dawn/Noon/Dusk/Night sun/IBL/emissive lighting, touch orbit/zoom, building selection, exploded floor transforms, and aerial fallback.
- [ ] **Phase 4:** Complete Native Compose UI Overhaul across all screens (Onboarding, Home, Bottom Bar, Explore, Filter Sheet, Unit Detail, Masterplan, Saved/Compare, Book Tour, Virtual Tour, Video Reel, Investment Calc, Notifications, Settings) — fixing clipped button/WindowInsets, hardcoded typography color contrast, luxury fonts, high-res bundled imagery, smooth native animations, RTL/LTR.
- [ ] **Phase 5:** Build signed `MAQAM-V5.1.0-native-release.apk` & `.aab`, update strict Gradle verification metadata, run JUnit tests, verify signing & SHA-256.
- [ ] **Phase 6:** Push to feature branch & run **free GitHub Actions Android Emulator** (API 34 + screen recording MP4 + multi-screen real screenshots + memory/logcat verification). Visually inspect EVERY real screenshot and fix defects.
- [ ] **Phase 7:** Complete comprehensive audit reports (`MASTER-AUDIT.md`, `BUG-REGISTRY.md`, `TEST-MATRIX.csv`, `VISUAL-AUDIT.md`, `SECURITY-AUDIT.md`, `PERFORMANCE-AUDIT.md`, `NATIVE-ANDROID-AUDIT.md`, `3D-QUALITY-AUDIT.md`, `COST-AUDIT.md`, `SKILLS-USAGE.md`, `FINAL-ACCEPTANCE.md`).
- [ ] **Phase 8:** Final local delivery — **DO NOT deploy or publish publicly without user approval**.
