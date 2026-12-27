# MAQAM V4.2 — PWA & Capacitor Mobile App Verification Report

**التاريخ:** 2026-12-27  
**الإصدار:** `4.2.0` (`versionCode: 2`)  
**معرّف الحزمة:** `run.cloud.maqama.app`  
**الموقع الحي:** https://maqama.cloud.run (إصدار Cloud Run: `maqam-real-estate-00003-gq6`)  
**نقطة الاستعادة (Backup Tag):** `pre-app-backup` (`016925e`)

---

## 1. المخرجات المبنية والمتحقَّق منها

| المخرج | المسار / الرابط | الحجم | الحالة |
| :--- | :--- | :---: | :---: |
| **Android Signed Release APK** | `releases/MAQAM-v4.2.0-release.apk` | `8.5 MB` | ✅ مبني وموقّع ومتحقَّق بـ `apksigner` (v1 + v2) |
| **Android Signed Release AAB** | `releases/MAQAM-v4.2.0-release.aab` | `8.3 MB` | ✅ مبني وموقّع (جاهز لـ Google Play) |
| **PWA Live Web App** | https://maqama.cloud.run | — | ✅ `manifest.webmanifest` + `sw.js` + 5 أيقونات + زر التثبيت |
| **iOS Capacitor Project** | `ios/` | — | ⚠️ جاهز للبناء على Mac/Xcode (لا يمكن تجميع `.ipa` على Linux) |
| **Android Capacitor Project** | `android/` | — | ✅ مهيّأ بالكامل (`minSdk 23`, `targetSdk 35`) |
| **المصدر الكامل** | `releases/MAQAM-v4.2.0-source.zip` + GitHub | — | ✅ نظيف بدون `node_modules` أو مفاتيح التوقيع |

### بصمات SHA-256
```text
62dac50e6bf6a1fff286853b2c640f445152fbe65c1d6d18e92f282234c32eeb  MAQAM-v4.2.0-release.apk
97049042b1949951bc2dbfef05a5e55696feae07c291c1c69983a99e8d2057c0  MAQAM-v4.2.0-release.aab
```

---

## 2. نتائج الاختبارات الفعلية

### أ) اختبار الموقع الحي وPWA (Playwright Mobile `390×844` + `curl`)
- `GET https://maqama.cloud.run/manifest.webmanifest` → **`HTTP/2 200`** (`application/manifest+json`, `cache-control: no-cache`).
- `GET https://maqama.cloud.run/sw.js` → **`HTTP/2 200`** (`cache-control: no-cache, no-store, must-revalidate`).
- تسجيل Service Worker → **`swCount: 1`** بنطاق `https://maqama.cloud.run/`.
- تحميل أيقونات Manifest (`192×192`, `512×512`, `maskable-512×512`) → **`HTTP 200`** جميعها.
- روابط التذييل (`@u0ttl` وواتساب `+967 776 776 381`) → ظاهرة وصالحة.
- تبديل اللغة (`rtl` ↔ `ltr`) → ناجح.
- محاكاة انقطاع الإنترنت → ظهر شريط التنبيه العربي `.offline-banner`.
- أخطاء Console أو Page Errors → **`[]` (صفر)**.

### ب) اختبار المزامنة والأمان (CORS & CSRF)
- `OPTIONS /api/inquiries` مع `Origin: https://localhost` (نطاق Capacitor Android) → **`HTTP/2 204`** مع السماح الدقيق بالنطاق.
- `GET /api/projects` مع `Origin: https://localhost` → **`3` مشاريع حية من Firestore `maqam-db`** (`cliff-pavilions`, `light-terraces`, `panorama-crown`).
- `POST /api/inquiries` من نطاق غير موثوق (`https://evil.example`) → **`HTTP 403`** (حماية CSRF فعّالة).
- فحص محتويات `MAQAM-v4.2.0-release.apk` → **خالي من `.env` أو `.jks` أو `.sqlite` أو كلمات المرور**.

### ج) التحقق من بناء وتوقيع Android
- **Toolchain:** OpenJDK `21.0.13`, Android SDK `compileSdk/targetSdk 35`, `minSdk 23`, Build Tools `35.0.0`, Gradle `8.8`/Wrapper `8.11.1`, Capacitor `7.6.11`.
- **النتيجة:** `BUILD SUCCESSFUL in 1m 19s` (`273 actionable tasks`).
- **التوقيع:** RSA `2048-bit` (v1 JAR + v2 APK Signature Scheme)، شهادة `CN=MAQAM Studio, OU=Digital Architecture, O=MAQAM, L=Sanaa, C=YE`.
- **مفتاح التوقيع (`maqam-release.jks`):** محفوظ خارج المستودع في `/home/antigravity/maqam-keystore/` (`chmod 700`/`600`) ولا يُرفع أبداً إلى GitHub أو ZIP.
- **الصلاحيات:** `INTERNET` و`ACCESS_NETWORK_STATE` فقط (`usesCleartextTraffic="false"`).
- **ملاحظة شفافة حول مستودعات Gradle:** أعاد `repo.maven.apache.org` خطأ `429 Too Many Requests` على عنوان IP المشترك للبيئة، فتم التحقق المتقاطع من بصمة **SHA-1** لمرآة Maven Central للقراءة فقط عبر مصدرين مستقلين وتمريرها مؤقتاً عبر `--init-script` خارج المستودع (مع بقاء `build.gradle` نظيفاً على `google()` + `mavenCentral()`).

---

## 3. الميزات الأصلية المضافة
- **الأيقونات وشاشة الإقلاع:** أيقونات عالية الدقة `4×` supersampled بهوية مَقَام (`#B8935A` على `#0E0E0D`) مع Adaptive Icon لـ Android وSplash Screens بجميع المقاسات و`AppIcon-512@2x.png` لـ iOS (`1024×1024` RGB).
- **زر الرجوع الأصلي (Android):** مدعوم في `src/components/NativeBridge.tsx` لإغلاق النوافذ المنبثقة أولاً ثم التنقل للخلف داخل المسارات ثم الخروج النظيف من `/`.
- **حالة الاتصال:** مراقبة فورية عبر `@capacitor/network` وأحداث المتصفح `online`/`offline`.
- **زر التثبيت (PWA):** `src/components/InstallAppButton.tsx` (تثبيت بنقرة واحدة على Android/Chrome/Desktop، ودليل Safari على iOS، ومخفي تلقائياً عند التشغيل كتطبيق مثبّت).
- **الأداء والبطارية:** عدم تسجيل Service Worker داخل WebView الأصلي، تجميع `Three.js` عند الطلب، واستمرار تحسينات V4 على الهاتف.

---

## 4. القيود الصريحة المتبقية
- لم يُختبَر ملف APK على هاتف Android حقيقي أو محاكي Android داخل هذه البيئة السحابية (التحقق شمل البناء، التوقيع، Badging، وفحص المحتويات، إضافةً إلى Playwright الحي على `https://maqama.cloud.run`). يُنصح بتثبيت `MAQAM-v4.2.0-release.apk` على جهاز Android وتجربة زر الرجوع والمخطط ثلاثي الأبعاد والتواصل قبل النشر العام في Google Play.
- بناء ملف **`.ipa` لنظام iOS** يتطلب جهاز **macOS + Xcode + CocoaPods**؛ مشروع `ios/` جاهز ومزامَن بالكامل بانتظار `pod install && open App.xcworkspace` على Mac.
- تسجيل الدخول بحساب **Google Sign-In داخل `/admin` أو `/favorites`** في تطبيق WebView الأصلي قد يتطلب إضافة SHA-1 ومكوّن Google Auth أصلي (`@codetrix-studio/capacitor-google-auth` أو Firebase Native SDK) لأن Google تحظر بعض نوافذ OAuth popup داخل WebViews. يُنصح باستخدام `https://maqama.cloud.run/admin` لإدارة المحتوى حالياً.
