# MAQAM — Security & Privacy Audit (`V5.1.0`)

**التاريخ:** 2026-12-27

## نتائج الفحص الفعلية

| الفحص | النتيجة | الدليل |
| :--- | :--- | :--- |
| **اتصال التطبيق عبر HTTPS فقط** | **PASS** | `usesCleartextTraffic="false"` + `network_security_config.xml` + اختبار `BuildConfig.API_BASE_URL.startsWith("https://")` |
| **حماية لوحة الإدارة (`/api/admin/overview`)** | **PASS** | إعادة `401 Unauthorized` بدون Firebase ID Token حتى مع `Origin: https://localhost` |
| **حماية CORS من الأصول غير الموثوقة** | **PASS** | إعادة `403 Forbidden` لـ `POST /api/inquiries` مع `Origin: https://evil.example` |
| **التحقق من المدخلات (`Zod`)** | **PASS** | إعادة `400 Bad Request` للمدخلات غير الصالحة في `/api/inquiries` و`/api/tours` دون كتابة أي سجل في Firestore |
| **حماية الأسرار في Git وAPK/AAB** | **PASS** | `SECRET_CHECK=PASS` قبل كل التزام؛ مفتاح التوقيع `maqam-release.jks` ونسخته المشفّرة `AES-256-CBC` وكلمات المرور محفوظة خارج المستودع في `/home/antigravity/maqam-keystore/` (`chmod 600`) |
| **عدم استخدام WebView للواجهات أو OAuth** | **PASS** | `WebViews: 0` في `meminfo.txt`؛ تسجيل دخول `/admin` يُفتح في متصفح النظام الخارجي |
| **منع تكرار الطلبات (العميل)** | **PASS** | تخزين `idempotencyKey` بحالة `"synced"` بعد التأكيد المتصل + حارس `inFlightKeys` في `MaqamRepository.kt` |
| **منع تكرار الطلبات (على مستوى الخادم)** | **PARTIAL** | الخادم يطبق `submitLimiter` (`30` طلباً / `15` دقيقة) لكن لا يتحقق بعد من ترويسة/حقل `Idempotency-Key` في Firestore (موصى به للإصدار الإنتاجي القادم) |
| **سلامة تبعيات Maven (`verification-metadata.xml`)** | **PASS** | `607/607` في `V5.0` مطابقة للمستودعات الرسمية؛ **اجتاز `Filament 1.57.1` فحص Gradle الصارم الرسمي في CI** (تشغيل `52119424310`) |
| **تطابق شهادة التوقيع** | **PASS** | `86c8311229c7b437754278bcd3a9c0f256b1ecd544b45fd5102bc7ef82424b0a` (`V4.2` = `V4.3` = `V5.0` = `V5.1`) |
| **تشفير محلي (`AndroidKeyStore`)** | **PASS** | `KeystoreHelper.kt` (`AES-256-GCM`) متاح لحماية أي بيانات حساسة مستقبلاً |
| **صلاحيات Android** | **PASS** | الصلاحيات المعلنة صراحة: `INTERNET`, `ACCESS_NETWORK_STATE` فقط (ويضيف `WorkManager` صلاحيات الخلفية القياسية تلقائياً) |
| **إعدادات `robots` والإفصاح** | **PASS** | `noindex, nofollow` + تنويه واضح بأن البيانات والصور والنموذج ثلاثي الأبعاد عرض تصوري تجريبي |
| **أمان `Service Worker v4`** | **PASS** | يستثني `/api/*`, `/__/auth`, `/videos/`, `/sw.js`؛ ويدعم إعادة الفتح دون إنترنت دون كسر `release.json` (`no-cache`) |

## ثغرات وملاحظات متبقية (غير حرجة للعرض التجريبي)
1. **عدم وجود `Idempotency-Key` على مستوى الخادم (`server/index.mjs`)**: الحماية الحالية ممتازة على مستوى التطبيق (`Room`) + `submitLimiter` على الخادم، لكن لحماية مطلقة ضد إعادة الإرسال عبر عملاء متعددين يُنصح بإضافة حقل `idempotency_key` في Firestore مستقبلاً.
2. **`backup_rules.xml`**: يسمح بنسخ `maqam_native.db` (البيانات العامة وطابور الطلبات فقط — لا توجد كلمات مرور أو توكنات داخل التطبيق).
3. **توزيع مباشر خارج المتجر**: APK موقّع بمفتاح تطوير/توزيع ذاتي، لذا سيعرض Android تحذير «التثبيت من مصدر غير معروف» عند التثبيت لأول مرة (أمر طبيعي خارج Google Play).
