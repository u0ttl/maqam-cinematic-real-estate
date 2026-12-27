# MAQAM V5.0.0-beta — Native Android Beta Report & Verification

**التاريخ:** 2026-12-27  
**الحالة:** **إصدار تجريبي (Beta)** — جاهز للتثبيت والاختبار اليدوي على الهاتف الحقيقي، **وليس إصدار إنتاج مستقر بعد** حتى اجتياز اختبار الجهاز الفعلي.  
**الفرع ونقاط الاستعادة المحفوظة:** `main` (سابقاً `b16f115`)، `v3-baseline`، `v4.1-cloud-live`، `v4.2-pwa-capacitor`، `pre-app-backup`، `pre-v4.3-backup`، `pre-v5-backup`، `feat/v4.3-distribution` (`5db39c4`)، ومراجعة Cloud Run السابقة `maqam-real-estate-00003-gq6`.

---

## 1. ملخص الإصلاحات الهندسية والبصرية المنفَّذة في المراجعة الشاملة

تمت مراجعة جميع ملفات `native-android/` و`src/pages/DownloadPage.tsx` و`src/components/UpdatePrompt.tsx` و`public/sw.js`، وإصلاح النقاط التالية فعلياً:

1. **منع تكرار الطلبات عند الإرسال المتصل (`MaqamRepository.kt`):**
   - تم إصلاح ثغرة عدم حفظ `idempotencyKey` في قاعدة Room عند نجاح الإرسال عبر الإنترنت؛ الآن يُسجَّل كل طلب مؤكد من الخادم بحالة `"synced"` مع حارس `inFlightKeys` متزامن لمنع النقر المزدوج.
2. **معالجة أخطاء HTTP 4xx في المزامنة الخلفية (`PendingSyncWorker.kt`):**
   - بدلاً من إعادة المحاولة اللانهائية عند أخطاء التحقق (`400..499` باستثناء `408`/`429`)، تُعلَّم كـ `"failed"` ويُرسل إشعار واضح للمستخدم.
3. **مسار التنقل والروابط العميقة (`MainActivity.kt`):**
   - استبدال `book_tour/{code}` بـ `book_tour?code={code}` لتفادي مشاكل Navigation Compose مع المعامل الفارغ، وتوحيد حالة أحرف رمز الوحدة عند فحص المفضلة والمقارنة عبر الروابط العميقة.
4. **واجهات أصلية محسَّنة (`OnboardingAndHomeScreens.kt`, `ExploreAndDetailScreens.kt`, `FormsAndUtilityScreens.kt`):**
   - جعل شرائح الإضاءة في الرئيسية قابلة للتمرير أفقياً على الشاشات الضيقة (`360dp`)، وإعطاء كل اختصار أيقونة دلالية مستقلة (`ViewInAr`, `Panorama`, `CalendarMonth`).
   - إضافة زر إزالة فردي لكل وحدة داخل المقارنة.
   - إضافة حالة `busy` وتلوين دلالي للنجاح/الخطأ ومسح الحقول عند التأكيد في نموذجي الحجز والتواصل، ووسم واضح بـ **`Beta`** وملاحظة ترحيل Capacitor الصريحة.
5. **إصلاح الفتح دون إنترنت في الويب PWA (`public/sw.js` v4):**
   - اكتشف اختبار Playwright الفعلي شاشة بيضاء عند إعادة فتح `/download` في تبويب جديد دون إنترنت بسبب عدم تطابق `caches.match(request)` مع ملفات Vite `crossorigin`. تم الإصلاح باستخدام `ignoreVary: true` والتخزين بمفتاح `url.pathname` وإعادة الاختبار (`OFFLINE_REOPEN_OK: True, LEN: 3648, ERRS: []`).
6. **تحديث مركز التحميل (`DownloadPage.tsx`, `UpdatePrompt.tsx`, `public/release.json`):**
   - عرض **Native V5.0.0-beta** بوضوح كإصدار تجريبي مع خيار **PWA**، وعرض بصمة **APK وAAB وCert SHA-256**، وملاحظة **عدم النقل التلقائي لـ `localStorage` من Capacitor**، وملاحظة **عدم السماح بتنزيل `versionCode` أقدم فوق أحدث على Android**.

---

## 2. نتائج البناء والتوقيع والتحقق من سلامة التبعيات

- **Gradle Build:** `BUILD SUCCESSFUL in 2m 43s` (`minifyReleaseWithR8`, `shrinkReleaseRes`, `lintVitalRelease`: **0 أخطاء**).
- **اختبارات الوحدات (`JUnit 4`):** `MaqamLogicUnitTest` — **`7 tests, 0 failures, 0 errors`** (`0.231s`).
- **فحص التوقيع:**
  - APK (`3,615,551 B` / `3.5 MB`): `apksigner verify` → **`Verifies`**.
  - AAB (`7,132,473 B` / `6.8 MB`): `jarsigner -verify` → **`jar verified.`** (شهادة التوقيع الذاتية المعتادة).
  - شهادة التوقيع SHA-256: **`86c8311229c7b437754278bcd3a9c0f256b1ecd544b45fd5102bc7ef82424b0a`** (مطابقة 100% لـ V4.2.0 وV4.3.0).
- **سلامة تبعيات Maven (`scripts/verify_maven_checksums.py` + `native-android/gradle/verification-metadata.xml`):**
  - **`607 / 607` (`100.0%`, 0 mismatches)** تم التحقق منها مباشرة مقابل المستودعات الرسمية:
    - **`600`** ملفاً عبر بصمات `.sha1` الرسمية من `dl.google.com` و`repo.maven.apache.org`.
    - **`7`** ملفات Kotlin `1.9.20` عبر مطابقة SHA-256 مباشرة من `repo1.maven.org`.

### بصمات SHA-256 المعتمدة للإصدار `V5.0.0-beta`
```text
b1778a0ce5f3f42103a95a3ae3adc061eb7e2539f6e1aad91c5edc532f9ec76e  releases/MAQAM-V5.0.0-native-release.apk
a6504c4d3f0f8573f73a6ba8f4b76cdea4ed304a26603122d97a9b021f6cc25d  releases/MAQAM-V5.0.0-native-release.aab
```

---

## 3. فحص الاتصال الحي بالخادم والأمان والتكلفة السحابية

- **اختبار API الحي (`https://maqama.cloud.run`):**
  - `GET /api/projects` (`3`)، `/api/units` (`9`)، `/api/amenities` (`4`)، `/api/materials` (`4`) → جميع مفاتيح DTO مطابقة 100%.
  - `GET /api/health` → `200`, `firestore-enterprise` (`maqam-db`), `conceptualDemo: true`.
  - `POST /api/inquiries` و`POST /api/tours` ببيانات خاطئة → `400` (تحقق Zod، دون كتابة أي سجل في Firestore).
  - `POST /api/inquiries` بـ `Origin: https://evil.example` → `403`.
  - `GET /api/admin/overview` بدون توكن ومع `Origin: https://localhost` → `401` (`Origin` وحده لا يمنح صلاحية إدارة أبداً).
- **التكلفة السحابية (`gcloud`):**
  - Cloud Run: مراجعة `maqam-real-estate-00003-gq6` (`512Mi`, `1000m`, `startup-cpu-boost: false`, `--max=1`).
  - Firestore: `maqam-db` مع `freeTier: true` و`POINT_IN_TIME_RECOVERY_DISABLED`.
  - حساب الفوترة: `01400A-193CC1-29BA63` (حساب Google Starter Tier الداخلي — **`$0.00 / شهر`** على المستخدم).

---

## 4. التحقق الفعلي على محاكي Android مجاني (GitHub Actions API 34)

- رغم عدم توفر `/dev/kvm` داخل بيئة السحابة المحلية، نجحنا في تشغيل **محاكي Android 14 (API 34, Pixel 6, x86_64)** مجاناً عبر GitHub Actions (`.github/workflows/android-v5-emulator-test.yml`، التشغيل [`52062028778`](https://github.com/u0ttl/maqam-cinematic-real-estate/actions/runs/52062028778)):
  - **فحص التبعيات الصارم داخل CI (مباشرة من Maven Central وGoogle Maven):** **`PASS`** (تمت مطابقة `junit-bom`, `kotlinx-coroutines-bom`, و`guava-parent-33.3.1-android.pom` بنجاح 100%).
  - **التثبيت والتشغيل:** `Performing Streamed Install -> Success` · `Status: ok` · `LaunchState: COLD` · `TotalTime: 5034 ms` (بناء Debug على محاكي SwiftShader).
  - **الاستقرار (`crashes.txt`):** **`0 bytes` (صفر انهيارات / صفر استثناءات فادحة)**.
  - **إثبات الأصلية 100% (`meminfo.txt`):** **`WebViews: 0`** · قاعدة بيانات `maqam_native.db` نشطة (`80 KB`) · قاعدة بيانات `WorkManager` نشطة (`104 KB`) · إجمالي الذاكرة `TOTAL PSS: 107.4 MB` (`Java Heap: 10.6 MB`, `Native Heap: 12.3 MB`).
  - **اللقطة الحقيقية المحفوظة:** `reports/screenshots_v5_android/01_onboarding.png` (تظهر الهوية الداكنة والبرونزية واتجاه RTL العربي بوضوح تام).
  - **ملاحظة بصرية واقعية مُكتشَفة لنسخة `V5.0.1`:** نص زر `التالي` على خلفية البرونز يظهر أبيض بدلاً من الأسود البازلتي الداكن بسبب تعيين `color` صريح داخل `MaqamTypography` في `MaqamTheme.kt`؛ إزالته في التحديث القادم سترفع التباين (WCAG AA) بوضوح. *(أُبقيَت حزمة `V5.0.0-beta` المنشورة دون تغيير للحفاظ على تطابق البصمة `b1778a0c...`.)*
  - **سبب خروج خطوة السكربت برمز `2` في ذلك التشغيل:** خطأ صياغة `if/fi` متعدد الأسطر داخل `reactivecircus/android-emulator-runner@v2` **بعد** التقاط الصور وفحص `crashes.txt` (تم إصلاحه الآن).

---

## 5. مقارنة Capacitor V4.2.0 / V4.3.0 مقابل Native V5.0.0-beta

| المعيار | Capacitor V4.2.0 | Capacitor V4.3.0 | Native V5.0.0-beta |
| :--- | :--- | :--- | :--- |
| البنية | WebView | WebView | **Kotlin + Jetpack Compose + M3** |
| حجم APK | `8.5 MB` | `8.6 MB` | **`3.5 MB`** *(أصغر بـ **58.8%**)* |
| حجم AAB | `8.3 MB` | `8.4 MB` | **`6.8 MB`** |
| `versionCode` | `2` | `3` | `4` |
| الحد الأدنى | API `23` | API `23` | API `24` (Android 7.0+) |
| نقل المفضلة المحلية من Capacitor | — | مدعوم (نفس WebView) | **غير تلقائي (`localStorage` → DataStore)** |

---

## 6. خطة التراجع وحفظ مفتاح التوقيع

- **تراجع الموقع الحي (فوري):**
  ```bash
  gcloud run services update-traffic maqam-real-estate \
    --region europe-west2 --project reverberant-hall-m8spf \
    --to-revisions maqam-real-estate-00003-gq6=100
  ```
- **تراجع تطبيق Android:** ملفات `V4.2.0` (`versionCode 2`) و`V4.3.0` (`versionCode 3`) محفوظة في فرع `android-releases`، لكن **Android يمنع تثبيت `versionCode` أقدم فوق `4` مباشرة**؛ يلزم إلغاء التثبيت أولاً أو إعادة بناء نسخة أقدم برقم `versionCode` أكبر من `4`.
- **مفتاح التوقيع والنسخة الاحتياطية المشفرة (خارج Git تماماً):**
  - المفتاح الأصلي: `/home/antigravity/maqam-keystore/maqam-release.jks`
  - النسخة المشفّرة (`AES-256-CBC PBKDF2-200k`): `/home/antigravity/maqam-keystore/maqam-release.jks.enc` (`KEYSTORE_SHA256=3f6977bd01e523f91e3954a21b2bfb4631e585e5bf4a13b039e83047863111a0`)
  - **طريقة التسليم الخاصة والآمنة (دون رفعها إلى GitHub أو الدردشة):** انقل `maqam-release.jks.enc` و`backup-passphrase.txt` و`keystore.env` إلى مدير كلمات مرور مشفّر (Bitwarden / 1Password) أو تخزين محلي غير متصل بالإنترنت عبر جهازك مباشرة؛ لا تُرسل كلمة المرور والمفتاح في القناة نفسها.

---

## 7. قائمة الاختبار اليدوي على هاتف Android حقيقي

1. **التثبيت والتحديث:** ثبّت `MAQAM-V5.0.0-native-release.apk` (تجربة التثبيت النظيف، وتجربة الترقية فوق V4.2/V4.3 وتأكد من عدم الانهيار — لاحظ أن المفضلة المحلية من WebView لن تنتقل تلقائياً).
2. **الإقلاع واللغات:** اختبر Splash Screen الداكنة، وOnboarding (تخطي/متابعة)، والتبديل بين العربية (RTL) والإنجليزية (LTR).
3. **الرئيسية (`DaylightStage`):** اختبر تمرير شرائح الفجر/الظهيرة/الغروب/الليل، السحب للتحديث، وتشغيل الفيلم المعماري عبر **Media3 ExoPlayer**.
4. **الاستكشاف والتفاصيل:** اختبر البحث، Bottom Sheet الفلاتر، حفظ المفضلة، مقارنة حتى 3 وحدات وحذف عنصر منفرد، وزر المشاركة الأصلي.
5. **المجسم ثلاثي الأبعاد والجولة الداخلية:** اختبر التدوير باللمس، التكبير، تفكيك الطبقات، تغيير الإضاءة، ووضع الصورة الجوية البديل.
6. **الحجز ومنع التكرار:** أرسل حجز جولة أو استفسار، ثم حاول إرسال **نفس البيانات فوراً** وتأكد من ظهور رسالة **"تم منع التكرار"** دون تكرار السجل في الخادم.
7. **عدم الاتصال والمزامنة:** أوقف الإنترنت، افتح التطبيق وتأكد من عمل الكتالوج والصور المحفوظة، أرسل استفساراً وتأكد من ظهوره كـ `PENDING` في الإشعارات، ثم أعد الإنترنت وتأكد من مزامنته تلقائياً عبر **WorkManager**.
8. **التحديث والأمان:** تحقق من زر "تحقق من التحديث" وفتح `/admin` في المتصفح الخارجي.

---

## 8. القيود المتبقية

- لم يُختبر APK على جهاز Android فعلي أو محاكي محلي بعد (غياب `/dev/kvm`)؛ يُصنَّف التطبيق **Beta** حتى يجتاز قائمة الاختبار أعلاه ونتائج GitHub Actions Emulator.
- المجسم ثلاثي الأبعاد إجرائي في Compose `Canvas` وليس ملف `Filament`/`GLB` فوتوغرافي لعدم توفر نموذج `.glb` أصلي.
- لم تُدمَج خطوط عربية مخصصة `.ttf` داخل APK بعد (يعتمد حالياً على خطوط النظام للحفاظ على صغر الحجم `3.5 MB`).
- لقطات الشاشة داخل صفحة `/download` مأخوذة من نسخة الويب/PWA ومُوضَّح ذلك بصراحة أسفل الهاتف حتى تتوفر لقطات الهاتف الحقيقي.
