# MAQAM V5.0.0 — Premium Native Android Report & V4.2 Comparison

**التاريخ:** 2026-12-27  
**الفرع:** `feat/v5-native-android` (نقطة الاستعادة: `pre-v5-backup`)  
**الحالة:** مبني وموقّع ومتحقّق وحدوياً محلياً — **بانتظار موافقة المالك قبل الدمج في `main` أو النشر العام أو تحديث `https://maqama.cloud.run`**

---

## 1. مقارنة فعلية: Capacitor V4.2.0 مقابل Native V5.0.0

| المعيار | Capacitor V4.2.0 (`android/`) | Native V5.0.0 (`native-android/`) |
| :--- | :--- | :--- |
| **محرك الواجهات** | Chromium WebView (React/CSS/HTML) | **Kotlin `2.0.21` + Jetpack Compose + Material 3** (أصلي 100%) |
| **حجم APK الموقّع** | `8.5 MB` | **`3.5 MB`** *(انخفاض **58.8%** بفضل R8 و`shrinkResources`)* |
| **حجم AAB لـ Google Play** | `8.3 MB` | **`6.8 MB`** *(انخفاض **18.1%**)* |
| **معرّف الحزمة** | `run.cloud.maqama.app` | `run.cloud.maqama.app` *(مطابق للترقية المباشرة)* |
| **الإصدار (`versionCode`)** | `4.2.0` (`2`) | `5.0.0` (`4`) |
| **شهادة التوقيع SHA-256** | `86c83112...24b0a` | `86c83112...24b0a` *(مطابقة 100% — `CERT_MATCH_V42_TO_V5=YES`)* |
| **الحد الأدنى لـ Android** | API `23` (Android 6.0) | API `24` (Android 7.0) · Target API `35` |
| **التخزين المحلي** | Chromium `localStorage` | **Room Database** (كتالوج + طابور طلبات + إشعارات) + **DataStore** |
| **العمل دون إنترنت** | Service Worker / WebView assets | **Room + Coil Disk Cache (80 MB) + صور مدمجة للواجهة + WorkManager Retry** |
| **الرسومات ثلاثية الأبعاد** | Three.js inside WebView | **مجسم معماري إجرائي ثلاثي الأبعاد أصلي بـ Compose `Canvas`** (تدوير، تكبير، تفكيك طبقات، إضاءة شمسية، بديل جوي للبطارية) |
| **تشغيل الفيديو** | HTML5 `<video>` | **AndroidX Media3 ExoPlayer** |
| **الأمان المحلي** | Web Storage | **`AndroidKeyStore` AES-256-GCM** + `network_security_config.xml` (HTTPS فقط) |
| **الروابط العميقة (Deep Links)** | غير مفعّلة | `https://maqama.cloud.run/{units,projects,masterplan,book-tour,download,favorites}` + `maqam://` |

---

## 2. نتائج البناء والتحقق الفعلي

- **Gradle Build:** `BUILD SUCCESSFUL in 34s` (`assembleRelease`, `bundleRelease`, `lintVitalRelease`: **0 أخطاء**، `minifyReleaseWithR8`, `shrinkReleaseRes`).
- **الاختبارات الوحدوية (`JUnit 4`):** `MaqamLogicUnitTest` — **`5 tests, 0 failures, 0 errors`** (`0.161s`).
- **توقيع APK:** `apksigner verify` → **`Verifies`** (`v2: true`, RSA `2048-bit`, `CN=MAQAM Studio, OU=Digital Architecture, O=MAQAM, L=Sanaa, C=YE`).
- **توقيع AAB:** `jarsigner -verify` → **`jar verified.`**.
- **فحص المحتويات:** **لا يوجد WebView `assets/public/`**، ولا أي `.env` أو `.jks` أو كلمات مرور أو أسرار خادم.
- **الصلاحيات النهائية (من `aapt2 dump badging`):**
  - المعلنة صراحة: `INTERNET`, `ACCESS_NETWORK_STATE`.
  - المضافة تلقائياً بواسطة `WorkManager` (AndroidX): `WAKE_LOCK`, `RECEIVE_BOOT_COMPLETED`, `FOREGROUND_SERVICE` (لإعادة إرسال الطلبات المحفوظة عند عودة الشبكة بعد إعادة التشغيل).

### بصمات SHA-256
```text
b36be15dfa6cd714b6566e519eb2bd3d0c6d3310fd206a8c7607510e4542ca1d  MAQAM-V5.0.0-native-release.apk
fb03d0a3ee42783d86ff2a3f1d90762b5f186637cd137d9c6741515f0ff19967  MAQAM-V5.0.0-native-release.aab
```

---

## 3. ترحيل البيانات من Capacitor V4.2 إلى Native V5
- **ملاحظة تقنية مهمة:** إصدار Capacitor V4.2/V4.3 يخزّن المفضلة وقائمة المقارنة وتفضيل اللغة داخل Chromium WebView `localStorage` (`app_webview/Default/Local Storage/leveldb`)، بينما يستخدم V5 الأصلي **Jetpack DataStore + Room**.
- لا يستطيع DataStore قراءة قاعدة `leveldb` الداخلية لـ WebView مباشرة بصورة موثوقة، لذلك:
  - عند التثبيت فوق V4.2 (بنفس `run.cloud.maqama.app` ونفس الشهادة) **لا تنهار النسخة الجديدة**.
  - يعرض التطبيق داخل تبويب **المزيد / الإعدادات** إشعاراً واضحاً للمستخدم لإعادة حفظ الوحدات المفضلة أو مزامنتها عبر الموقع (`https://maqama.cloud.run/favorites`).
  - جميع البيانات السحابية في **Firestore Enterprise (`maqam-db`)** (المشاريع، الوحدات، المرافق، الخامات، الاستفسارات، طلبات الجولات) **تبقى مشتركة ومتزامنة بنسبة 100%**.

---

## 4. التكلفة والأمن
- **التكلفة الفعلية:** **`$0.00 / شهر`** (الموقع وFirestore على Google Cloud Starter Tier، ولا حاجة لأي قاعدة بيانات أو خدمة سحابية جديدة، وتوزيع APK/AAB مجاني عبر GitHub).
- **مفتاح التوقيع:** محفوظ خارج Git في `/home/antigravity/maqam-keystore/maqam-release.jks` مع نسخة احتياطية مشفّرة `AES-256-CBC` (`maqam-release.jks.enc`).
- **الاتصال الآمن:** `usesCleartextTraffic="false"` + `network_security_config.xml` (HTTPS فقط + شهادات النظام). لا يُستخدم `Origin` كوسيلة مصادقة؛ تسجيل دخول `/admin` يفتح بأمان في متصفح النظام الخارجي.

---

## 5. القيود الصريحة المتبقية (بكل شفافية)
1. **عدم توفر محاكي Android أو `/dev/kvm` أو هاتف فعلي في هذه البيئة السحابية:** لذلك لم تُلتقَط لقطات شاشة حقيقية أو فيديو تشغيل حقيقي للتطبيق الأصلي، ولم تُنفَّذ `Instrumentation / Compose UI Tests` أو قياسات FPS/ذاكرة/بطارية ميدانية. **لم نُدرج أي Mockup باعتباره دليلاً.**
2. **المجسم ثلاثي الأبعاد الأصلي (`Masterplan3DScreen`):** مجسم معماري إجرائي تفاعلي مبني بـ **Compose `Canvas`** (تدوير، تكبير، تفكيك طبقات، إضاءة فجر/ظهيرة/غروب/ليل، بديل جوي)، وليس نموذج `Filament`/`GLB` فوتوغرافي لعدم وجود ملف `.glb` معماري أصلي للمشروع.
3. **مرآة Maven:** استُخدمت مرآة `repo.huaweicloud.com` للقراءة فقط عبر `--init-script` خارج المستودع أثناء `429` من Maven Central و`502` من `aliyun` لإضافة KSP، وبقي `settings.gradle.kts` نظيفاً على `google()` + `mavenCentral()` الرسمية.
4. **النسخة الحية والموقع:** بقي **`https://maqama.cloud.run`** (الإصدار `00003-gq6`) وفرع `main` ومشروع `android/` (Capacitor) دون أي تعديل أو تعطيل بانتظار موافقتك.

## 6. قائمة الاختبار اليدوي المطلوبة على جهاز Android حقيقي
1. ثبّت `MAQAM-V5.0.0-native-release.apk` (تجربة التثبيت النظيف + تجربة الترقية فوق `V4.2.0`).
2. اختبر **Splash Screen** الداكنة، و**Onboarding** (تخطي/متابعة)، وتبديل اللغة **عربي (RTL) ↔ إنجليزي (LTR)**.
3. اختبر **الرئيسية** (`DaylightStage`، السحب للتحديث)، و**الاستكشاف** (بحث، Bottom Sheet فلاتر، حفظ المفضلة، مقارنة حتى 3 وحدات).
4. اختبر **تفاصيل الوحدة** (السحب بين الصور، **مشاركة Android**، المخطط، إرسال استفسار حي والتأكد من وصوله إلى Firestore).
5. اختبر **المجسم ثلاثي الأبعاد** (تدوير باللمس، تكبير بإصبعين، تفكيك الطبقات، تغيير الإضاءة، مفتاح البديل الجوي).
6. اختبر **الفيلم المعماري** (`Media3 ExoPlayer`) و**الجولة الداخلية** و**حاسبة الاستثمار** و**حجز جولة**.
7. أوقف الإنترنت وأعد فتح التطبيق، ثم أرسل استفساراً وتأكد من ظهوره في `Notifications -> Request Queue` كـ `PENDING` ثم مزامنته تلقائياً عبر **WorkManager** عند عودة الشبكة.
