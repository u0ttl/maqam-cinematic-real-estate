# MAQAM — Bug Registry (`V5.1.0` & Comprehensive Quality Audit)

**التاريخ:** 2026-12-27  
**الفرع:** `feat/v5.1-cinematic-overhaul` (الالتزام `4b9d070`)

## 1. الأخطاء المكتشفة والمُصلَّحة فعلياً (`FIXED`)
| المعرّف | الخطورة | المجال | الوصف والسبب الجذري | الإصلاح والدليل |
| :--- | :--- | :--- | :--- | :--- |
| **BUG-001** | **P0 Critical** | Android UI / Visual | قص زر **`التالي`** في شاشة Onboarding أسفل الشاشة على هواتف Gesture Bar | تطبيق `statusBarsPadding()` + `navigationBarsPadding()` + `imePadding()` — مؤكد في `reports/screenshots_v51_android/01_onboarding.png` |
| **BUG-002** | **P0 Critical** | Android UI / Contrast | نص زر **`التالي`** والأزرار البرونزية غير واضح بسبب `color` صلب داخل `Typography` | إزالة جميع قيم `color` الصلبة من `MaqamTheme.kt` لاعتماد `#0C0C0B` فوق `#C29B5F` — مؤكد في `01_onboarding.png`, `02_home.png`, `05_settings.png` |
| **BUG-003** | **P0 Critical** | 3D Architecture | المجسم السابق مبني بصناديق `Compose Canvas` 2D بدائية لا تطابق مستوى المنتج الفاخر | استبداله بالكامل بمحرك **Google Filament `1.57.1`** ونموذج **Blender `4.0.2`** المخصص (`maqam-estate.glb`, `1.4 MB`, 19 خامة PBR) — مؤكد في `06_filament_3d_front_elevation.png` و`07_filament_3d_aerial_34.png` |
| **BUG-004** | **P0 Critical** | Filament / Emulator Stability | تعليق وانهيار محاكي `qemu` (`TCP 5554: Connection refused`) عند تشغيل Filament بدون تقييد على SwiftShader | إضافة كشف `isSoftwareEmulator()` وتقييد `Choreographer` بفاصل `280ms` وخفض `hdrColorBuffer`/`shadows` على المحاكيات البرمجية فقط مع إبقاء `60Hz PBR+PCF+FXAA` على الهواتف الفعلية — مؤكد في تشغيل `52118503732` و`52119424310` (`0` انهيارات) |
| **BUG-005** | **P1 High** | Filament Camera Control | `focusCollection()` كان ينادي `camera.lookAt()` فيُمحى في الإطار التالي بواسطة `Manipulator` | الاحتفاظ بمرجع `manipulator` واستدعاء `manipulator.jumpToBookmark(...)` — مؤكد في `filament_and_crashes.txt` (`Focused zone=all`) |
| **BUG-006** | **P1 High** | Explore Images | جميع بطاقات الوحدات في `03_explore.png` كانت تعرض نفس صورة الجرف كعنصر نائب | إضافة `localDrawableForImage(path)` في `MaqamTheme.kt` واستخدامه في الاستكشاف والتفاصيل والمفضلة والصفحة الرئيسية — مؤكد في `03_explore.png` (`LT-101` و`LT-204` لكل منهما صورته المميزة) |
| **BUG-007** | **P1 High** | RTL / BiDi Arabic | تشوّه ترتيب النصوص المختلطة (`m² · 2 BR · 3 BA 285` و`840–285` و`u0ttl@`) داخل الواجهة العربية | تعريب المقاييس (`م²`, `غرف`, `حمامات`) وعزل الرموز والأسعار والمدى والمعرّفات عبر `LRI/PDI (\u2066...\u2069)` — مؤكد في `02_home.png`, `03_explore.png`, `05_settings.png` |
| **BUG-008** | **P1 High** | Filament Visual Framing | الكاميرا الافتراضية كانت بعيدة جداً (`dist=2.35`) ولون السماء رمادياً بنياً داكناً، وسحب CI للأعلى كشف أسفل سطح البحر | تقريب `orbitHomePosition(-0.62, 0.42, 0.96)` وتوسيع الإضاءة بلون سماء أزرق-ذهبي وتعديل سحب CI للاتجاه الأفقي فوق البحر — مؤكد في `07_filament_3d_aerial_34.png` |
| **BUG-009** | **P1 High** | Blender Cycles Model | تداخل تضاريس الصخر داخل المسبح وتعريض مفرط وتداخل شجرة زيتون مع زاوية البرجولا | خفض ارتفاع الصخر عند `y < -5.2` وضبط `exposure = -1.55` وإزاحة الشجرة — مؤكد في `reports/blender_renders/` |
| **BUG-010** | **P1 High** | Data / Idempotency (V5.0) | عدم تخزين `idempotencyKey` في Room عند نجاح الطلب عبر الإنترنت | حفظ كل طلب مؤكد بحالة `"synced"` مع حارس `inFlightKeys` في `MaqamRepository.kt` |
| **BUG-011** | **P1 High** | Background Sync (V5.0) | إعادة محاولة لانهائية عند أخطاء `HTTP 4xx` في `PendingSyncWorker.kt` | تعليم `400..499` (ما عدا `408`/`429`) كـ `"failed"` وإظهار إشعار واضح للمستخدم |
| **BUG-012** | **P1 High** | PWA Offline Reopen (V4.3/V5.0) | شاشة بيضاء عند إعادة فتح `/download` في تبويب جديد دون إنترنت | إصلاح `public/sw.js` (`maqam-pwa-v4`) بـ `ignoreVary: true` والتخزين بمفتاح `url.pathname` (`OFFLINE_REOPEN_OK: True`) |
| **BUG-013** | **P2 Medium** | CI Emulator Script | نافذة `Pixel Launcher isn't responding` وتنفيذ `sh -c` لكل سطر من `android-emulator-runner` | نقل السكربت إلى `scripts/ci_emulator_capture.sh` مع فحص فوري عبر `dumpsys window` والنقر على `Close app` `(400, 1231)` |

## 2. بنود مفتوحة / قيود صادقة (`OPEN`)
| المعرّف | الخطورة | المجال | الوصف | التوصية |
| :--- | :--- | :--- | :--- | :--- |
| **OPEN-001** | **P2 Medium** | Backend Security | غياب تحقق `Idempotency-Key` على مستوى **الخادم** (`server/index.mjs` + Firestore) رغم وجوده على مستوى العميل (`Room`) و`submitLimiter` | إضافة حقل `idempotency_key` في Firestore عند الترقية للإنتاج العام |
| **OPEN-002** | **P2 Medium** | Real Device Testing | لم يُختبر التطبيق على هاتف Android فعلي بعد (الاختبار على محاكي API 34 SwiftShader فقط) | تنفيذ قائمة الاختبار اليدوي من قِبل المالك قبل الترويج له كإصدار مستقر |
| **OPEN-003** | **P3 Low** | Filament Shader Warmup | أول لقطة (`06`) في تشغيل `52119424310` التقطت قبل انتهاء تجميع شادرز SwiftShader فظهر الخلفية الفارغة بينما ظهرت اللقطة التالية (`07`) كاملة (`628 KB`) | إضافة مؤشر تحميل شفاف لطيف حتى يُرسل `onFirstFrameRendered` على الأجهزة البطيئة |
| **OPEN-004** | **P3 Low** | Migration | بيانات `localStorage` من `Capacitor V4.2/V4.3` لا تنتقل تلقائياً إلى `Jetpack DataStore` | موثق صراحةً في شاشة الإعدادات ومركز التحميل `/download` |
| **OPEN-005** | **P3 Low** | Filament Visuals | `IBL` مبني من SH-bands برمجياً وليس HDRI `.ktx` كامل، و`Mat_ArchGlass` شفاف بسيط بدون انكسار Ray-traced | تحسين اختياري لاحقاً إن لزم الأمر بعد قياس الأداء على هاتف فعلي |
