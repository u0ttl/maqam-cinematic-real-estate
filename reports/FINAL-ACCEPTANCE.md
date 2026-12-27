# MAQAM V5.1.0 — Final Release Gate & Acceptance Decision

**التاريخ:** 2026-12-27  
**القرار النهائي:** **`PASS WITH CONDITIONS — READY FOR PRIVATE BETA / OWNER DEVICE TEST`**  
*(جاهز للاختبار التجريبي على هاتف المالك الحقيقي — **ولم يُدمج في `main` ولم يُنشر للعامة بعد** بانتظار موافقة المالك الصريحة.)*

## 1. ملخص معايير القبول
- **نجاح البناء والتوقيع:** **`PASS`** — `MAQAM-V5.1.0-native-release.apk` (`37 MB`, `sha256: c264aac13c2deeca717bdd5c469ca91230bdd082a01f260d282cbae9c1b09f37`) و`MAQAM-V5.1.0-native-release.aab` (`28 MB`, `sha256: 29e737c56cc7a763584464f4cb2a67e3cc94e263d15a3fcee007bc5f323d78cc`)، شهادة مطابقة `86c83112...24b0a` (`versionCode: 5`, `run.cloud.maqama.app`).
- **اختبارات الوحدات (`JUnit 4`):** **`PASS`** — `7/7` (`0 failures`, `0 errors`).
- **جودة 3D (`Google Filament 1.57.1` + `Blender 4.0.2`):** **`PASS`** — نموذج معماري حقيقي `maqam-estate.glb` (`1.4 MB`, 19 خامة PBR, 209 عقدة, 7 عقد طوابق, 15 مادة إضاءة)، وموثق صراحةً أنه تصور معماري. تم إثبات تشغيله فعلياً في محاكي Android API 34 (`06_filament_3d_front_elevation.png` و`07_filament_3d_aerial_34.png`).
- **جودة الواجهات الأصلية والخطوط وRTL/LTR:** **`PASS`** — `Amiri` / `IBM Plex Sans Arabic` / `Cormorant Garamond` / `Plus Jakarta Sans`، إصلاح قص زر `التالي`، تباين `#0C0C0B` فوق `#C29B5F`، صور كاملة الدقة ومميزة لكل وحدة، وإصلاح جميع ملاحظات `BiDi` (`م²`, `285–840`, `@u0ttl`).
- **استقلالية التطبيق الأصلي:** **`PASS`** — `WebViews: 0` مؤكدة في `meminfo.txt`.
- **سلامة الموقع الحي وقاعدة البيانات:** **`PASS`** — لم يتأثر `https://maqama.cloud.run` (`00004-lbg`) أو Firestore (`maqam-db`).
- **الميزانية الصفرية:** **`PASS`** — `$0.00 / شهر`.

## 2. الشروط المتبقية قبل اعتماد الإصدار كـ `Production Stable`
1. **اختبار يدوي على هاتف Android فعلي**: تثبيت `V5.1.0` فوق `V5.0.0-beta` والتحقق من: معدل إطارات Filament الحقيقي (60Hz مع الظلال وFXAA)، السحب والتكبير، تفكيك الطوابق، أزرار الإضاءة الأربع (الفجر/الظهيرة/الغروب/الليل)، الحجز والمفضلة والمقارنة، وضع انقطاع الإنترنت، وTalkBack.
2. **إضافة تحقق `Idempotency-Key` على مستوى الخادم** (`server/index.mjs` + Firestore) لمنع التكرار عبر عملاء متعددين.
3. **إضافة مؤشر تحميل لطيف** فوق شاشة Filament حتى لحظة `onFirstFrameRendered` على الأجهزة الأبطأ.
4. **موافقة المالك الصريحة** قبل: الدمج إلى `main`، رفع ملفات `V5.1.0` إلى `android-releases` وGitHub Release، وتحديث `public/release.json` على الموقع الحي `https://maqama.cloud.run/download`.
