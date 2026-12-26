# TEST REPORT — تقرير الاختبارات والتحقق

تاريخ الاختبار: 2026-12-26

## 1. فحص البناء والأنواع
- `npm run build` (`tsc --noEmit && vite build`): **نجاح (0 أخطاء، 3.02 ثانية)**.

## 2. اختبارات الخادم والـ API والأمن (`curl`)
- `GET /api/health` → `200 OK`
- `GET /api/projects` → `200 OK` (3 مشاريع: `cliff-pavilions`, `light-terraces`, `panorama-crown`)
- `GET /api/units?status=available` → `200 OK` (6 وحدات متاحة)
- `GET /api/admin/overview` (بدون جلسة) → `401 Unauthorized` ✅
- `POST /api/inquiries` (بيانات غير صالحة) → `400 Bad Request` ✅
- رؤوس الأمان: `Content-Security-Policy`، `X-Content-Type-Options: nosniff`، `X-Frame-Options: SAMEORIGIN`، بدون `X-Powered-By`.

## 3. اختبارات Playwright عبر Chromium (`tests/verify_app.py`)
- أخطاء JavaScript (`page_errors`): **0**
- تجاوز عرض الشاشة (`overflow`) على `360px`، `390px`، `768px`، `1024px`، `1440px`، `1920px`: **0 مشاكل** ✅
- الصور المكسورة على صفحات `/projects`, `/units`, `/units/CP-01`, `/virtual-tour`, `/masterplan`, `/amenities`, `/book-tour`: **0** ✅
- تبديل اللغة العربية RTL ⇄ الإنجليزية LTR: **نجاح** (`dir="ltr"`) ✅
- تصفية الوحدات المباشرة (`status=available`): **نجاح** (6 بطاقات) ✅
- تبديل الإضاءة الليلية داخل Three.js: **نجاح** ✅
- تسجيل الدخول إلى لوحة الإدارة `/admin`: **نجاح** ✅

*ملاحظات صادقة حول البيئة*:
- ظهرت تحذيرات شهادة SSL في Chromium فقط للاتصال الخارجي بخطوط Google Fonts عبر بروكسي البيئة المعزولة (`net::ERR_CERT_AUTHORITY_INVALID`)، ولن تظهر في المتصفحات العادية المتصلة بالإنترنت.
- تعذر تشغيل Lighthouse CLI لأنه غير مثبت في البيئة ولم يتم ادّعاء أي درجة Lighthouse رقمية غير مقاسة.
