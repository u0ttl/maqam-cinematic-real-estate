# مَقَام | MAQAM — Cinematic Real Estate Studio Showcase

[![Live Demo](https://img.shields.io/badge/Live-maqama.cloud.run-B8935A?style=flat-square)](https://maqama.cloud.run)
[![Cloud Run](https://img.shields.io/badge/Hosted%20on-Google%20Cloud%20Run-4285F4?style=flat-square)](https://maqam-real-estate-109764585141.europe-west2.run.app)
[![CI](https://img.shields.io/github/actions/workflow/status/u0ttl/maqam-cinematic-real-estate/ci.yml?branch=main&style=flat-square&label=Build)](https://github.com/u0ttl/maqam-cinematic-real-estate/actions)

موقع عقاري سينمائي تصوري متكامل (**عربي RTL أساسي + إنجليزي LTR**) يجمع بين الإخراج التحريري الفاخر، ومكتبة صور معمارية متسقة، ومحرك حركة موحّد عبر **GSAP 3.15** (`ScrollTrigger` / `Flip` / `SplitText` / `Observer`)، ومجسم **Three.js** ثلاثي الأبعاد تفاعلي بمسار كاميرا `CatmullRomCurve3`، وقاعدة بيانات **Firestore Enterprise** مع مصادقة **Firebase Auth (Google Sign-In)**، واستضافة سحابية حية على **Google Cloud Run**.

> **إفصاح مهم:** هذا المشروع نموذج عرض تجريبي تصوري (*Conceptual Showcase*). جميع المشاريع والوحدات والأسعار والمخططات والصور خيالية لأغراض العرض التقني ولا تمثل عروضاً عقارية حقيقية للبيع (مُهيّأ بوسم `noindex, nofollow`).

---

## الروابط المباشرة | Live Links

- **النطاق المخصّص:** https://maqama.cloud.run
- **رابط Cloud Run الافتراضي:** https://maqam-real-estate-109764585141.europe-west2.run.app
- **تطبيقات الهواتف (Android APK / AAB + PWA):** https://github.com/u0ttl/maqam-cinematic-real-estate/releases/tag/v4.2-pwa-capacitor
- **مستودع GitHub:** https://github.com/u0ttl/maqam-cinematic-real-estate
- **تقرير اختبارات التطبيقات:** [`reports/MOBILE-APP-REPORT.md`](reports/MOBILE-APP-REPORT.md)

---

## أبرز المميزات والتقنيات

| الطبقة | التقنيات |
| :--- | :--- |
| **الواجهة الأمامية** | React 19 · Vite 6 · TypeScript · React Router 7 · Vanilla CSS Design System |
| **الإخراج والحركة** | GSAP 3.15 (`ScrollTrigger`, `Flip`, `SplitText`, `Observer`, `quickTo`, `quickSetter`) · Lenis (سطح المكتب فقط عبر `gsap.matchMedia()`) |
| **العمارة ثلاثية الأبعاد** | Three.js `0.177` · مسار كاميرا `CatmullRomCurve3` · نظام إضاءة ديناميكي (فجر/ظهيرة/غروب/ليل) · اختيار مباني وطوابق ووحدات |
| **الخطوط والوسائط** | `@fontsource` محلية (`Amiri`, `IBM Plex Sans Arabic`, `Cormorant Garamond`, `Plus Jakarta Sans`) · 34 صورة WebP محسّنة · مقطع حركة فوتوغرافي H.264 MP4 |
| **الخادم الخلفي** | Express 5 · Zod · Helmet (CSP + HSTS + COOP) · `express-rate-limit` · حماية CSRF عبر التحقق من `Origin`/`Referer` |
| **قاعدة البيانات والمصادقة** | Cloud Firestore (**Enterprise Edition** — قاعدة `maqam-db`) · Firebase Auth (**Google Sign-In**) · قواعد أمان `firestore.rules` (نتيجة التدقيق المستقل: `4/5`) |
| **الاستضافة** | Google Cloud Run (`europe-west2`, Node.js 22, حزمة تشغيل خفيفة `.cloudrun-dist`) |

---

## الصفحات والمسارات (16 مساراً)

- `/` — الصفحة الرئيسية السينمائية (رحلة بصرية من 9 مشاهد + `DaylightStage` الفوتوغرافي + نافذة الفيلم المعماري)
- `/projects` و `/projects/:slug` — المجموعات المعمارية وتفاصيلها
- `/units` و `/units/:id` — استكشاف الوحدات (بحث، تصفية، ترتيب متحرك بـ `Flip`، مخطط SVG تفاعلي)
- `/virtual-tour` — الجولة التفاعلية متعددة الغرف ونقاط استكشاف الخامات
- `/amenities` — المرافق ونمط الحياة
- `/masterplan` — المخطط العام الجوي التفاعلي + وضع المجسم ثلاثي الأبعاد (`Three.js` عند الطلب)
- `/about` — عن مَقَام والفلسفة المعمارية
- `/investment` — ملخص الاستثمار وحاسبة الدفعات التوضيحية
- `/contact` — نموذج التواصل (يُحفظ في Firestore عبر API محمي)
- `/book-tour` — طلب حجز جولة خاصة أو افتراضية (يُحفظ في Firestore)
- `/favorites` — المفضلة ومصفوفة المقارنة (حتى 3 وحدات) مع مزامنة سحابية اختيارية عبر Google Sign-In
- `/privacy` و `/terms` — سياسة الخصوصية وشروط الاستخدام
- `/admin` — لوحة إدارة المحتوى والوحدات والاستفسارات والجولات (محمية بـ Firebase Auth Google Sign-In والتحقق من ID Token في الخادم)

---

## مؤشرات الأداء المقاسة (MAQAM V4 — قبل الترحيل إلى Cloud Run)

القيمة الوسيطة لـ 3 تشغيلات **Lighthouse** محلية (التفاصيل في [`reports/lh_v4_final/summary.json`](reports/lh_v4_final/summary.json) و[`reports/PERFORMANCE-BEFORE-AFTER.md`](reports/PERFORMANCE-BEFORE-AFTER.md)):

| المؤشر | سطح المكتب (Desktop) | الهاتف (Mobile) |
| :--- | :---: | :---: |
| **Performance** | `100` | `93` |
| **Accessibility** | `97` | `97` |
| **Best Practices** | `100` | `100` |
| **SEO** | `66` *(بسبب `noindex` المقصود)* | `66` |
| **FCP** | `251 ms` | `912 ms` |
| **LCP** | `251 ms` | `2,037 ms` |
| **CLS** | `0.0151` | `0.1221` |
| **TBT** | `0 ms` | `47 ms` |

---

## التوثيق والملفات الهندسية

- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — دليل النشر على Google Cloud Run وFirestore Enterprise وFirebase Auth
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — المعمارية العامة
- [`docs/CREATIVE-DIRECTION.md`](docs/CREATIVE-DIRECTION.md) — الإخراج الإبداعي
- [`docs/CREATIVE-RESEARCH-V4.md`](docs/CREATIVE-RESEARCH-V4.md) — البحث الإبداعي للنسخة V4
- [`docs/VISUAL-BIBLE.md`](docs/VISUAL-BIBLE.md) — دليل الاتساق المعماري والبصري
- [`docs/STORYBOARD.md`](docs/STORYBOARD.md) — السيناريو البصري (9 مشاهد)
- [`docs/DESIGN-SYSTEM.md`](docs/DESIGN-SYSTEM.md) — نظام التصميم والألوان والخطوط
- [`reports/GSAP-USAGE.md`](reports/GSAP-USAGE.md) — تقرير استخدام GSAP
- [`reports/THREEJS-OPTIMIZATION.md`](reports/THREEJS-OPTIMIZATION.md) — تحسينات Three.js
- [`reports/FINAL-REPORT-V4.md`](reports/FINAL-REPORT-V4.md) — التقرير النهائي للنسخة V4
- [`licenses/ASSET-LICENSES.md`](licenses/ASSET-LICENSES.md) — سجل تراخيص الأصول والخطوط

---

## التشغيل المحلي

### المتطلبات
- Node.js 22+
- npm

### الأوامر
```bash
npm install
npm run typecheck
npm run build
npm start
```

يعمل الخادم على `process.env.PORT` (الافتراضي `8080` لتوافق Cloud Run). لقراءة/كتابة قاعدة Firestore محلياً عبر `firebase-admin` يلزم توفر Application Default Credentials مرتبطة بالمشروع المهيّأ في `firebase-applet-config.json`.

> **وضع التطوير (Vite + Express):** `npm run dev:all`

---

## قيود وملاحظات شفافية

- المقطع المرئي `public/videos/maqam-motion-reel.mp4` هو مونتاج حركة تصويرية (*Ken Burns*) من الصور المعمارية الأصلية وليس تصوير درون حقيقي.
- المجسم التفاعلي في `/masterplan` مبني إجرائياً في `Three.js` لعرض الكتل والطوابق والتفاعل، وليس ملف GLB/Blender مطابقاً فوتوغرافياً.
- الجولة في `/virtual-tour` هي جولة غرف تفاعلية متعددة النقاط وليست صوراً بانورامية 360° حرة.
- قواعد [`firestore.rules`](firestore.rules) الحالية تمثل نموذجاً أولياً مدقّقاً بدرجة `4/5` (دون ثغرات حرجة أو رئيسية أو متوسطة)؛ يُوصى بمراجعة التحسينات الطفيفة المسجّلة قبل أي إطلاق تجاري واسع.
- القياسات أعلاه أُجريت مخبرياً في بيئة افتراضية وليست قياسات ميدانية (CrUX) على أجهزة حقيقية.

---

## التواصل المباشر

- **إنستغرام:** [@u0ttl](https://instagram.com/u0ttl)
- **واتساب:** [+967 776 776 381](https://wa.me/967776776381)
