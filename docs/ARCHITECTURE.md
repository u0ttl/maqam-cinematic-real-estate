# ARCHITECTURE — البنية التقنية والهندسة البرمجية

## 1. نظرة عامة على النظام
- **Frontend**: React 19 + Vite 6 + TypeScript + React Router v7 + Vanilla CSS (Design Tokens & Logical RTL/LTR).
- **Motion & Smooth Scroll**: GSAP + ScrollTrigger + Lenis (مع إيقاف تلقائي عند `prefers-reduced-motion`).
- **Interactive 3D Engine**: Three.js (محمّل ديناميكياً عبر `import()` فقط عند الحاجة) لتقليل حجم الحزمة الأولية، يشمل:
  - نموذجاً معمارياً إجرائياً مفصلاً متعددة المستويات لمجمع مَقَام (ترافرتين كابولي، قاعدة بازلتية، شرائح برونز، زجاج عاكس، مسابح مرايا، أشجار زيتون منحوتة).
  - خامات PBR مولّدة إجرائياً (`CanvasTexture`: albedo + bump/normal + roughness) لضمان التحميل الفوري وصفر أخطاء CORS.
  - نظام إضاءة ديناميكي حقيقي بين الفجر والظهيرة والغروب والليل (شمس متغيرة الاتجاه واللون، قبة سماء تدرجية، توهج نوافذ 2700K، ظلال ناعمة).
  - وضع التفكيك المعماري (Exploded Floor View) واختيار المباني والوحدات عبر Raycasting.
  - إيقاف الرسم عند عدم الظهور أو إخفاء التبويب (`IntersectionObserver` + `visibilitychange`) والتخلص النظيف من الموارد (`dispose()`).
  - بديل بصري أنيق عالي الدقة عند غياب دعم WebGL.
- **Backend & Database**: Express.js + SQLite (`better-sqlite3` أو `node:sqlite`) مع Zod validation وRate Limiting ورؤوس أمان HTTP ومصادقة Admin بجلسات HttpOnly موقّعة بـ HMAC وكلمات مرور مجزّأة بـ `scrypt`.

## 2. المسارات الـ16 المطلوبة
1. `/` — الصفحة الرئيسية السينمائية (9 مشاهد مترابطة)
2. `/projects` — المشاريع العقارية
3. `/projects/:slug` — تفاصيل المشروع
4. `/units` — استكشاف الوحدات (بحث، تصفية، ترتيب، مقارنة)
5. `/units/:id` — تفاصيل الوحدة (مخطط تفاعلي، معرض، حجز)
6. `/virtual-tour` — الجولة الافتراضية البانورامية/متعددة الغرف ونقاط الخامات
7. `/amenities` — المرافق ونمط الحياة
8. `/masterplan` — المخطط العام التفاعلي (3D + خريطة SVG/Isometric مرتبطة بالبيانات)
9. `/about` — عن الشركة والفلسفة المعمارية
10. `/investment` — الاستثمار العقاري (ملاحظة صريحة بأن المؤشرات تصورية)
11. `/contact` — التواصل
12. `/book-tour` — طلب حجز جولة خاصة
13. `/favorites` — المفضلة ومقارنة الوحدات
14. `/privacy` — سياسة الخصوصية
15. `/terms` — شروط الاستخدام
16. `/admin` — لوحة إدارة المحتوى والعقارات وطلبات العملاء (محمية بمصادقة فعلية)

## 3. API Endpoints
- `GET /api/health`
- `GET /api/projects`, `GET /api/projects/:slug`
- `GET /api/units`, `GET /api/units/:id` (مع فلاتر حقيقية)
- `GET /api/amenities`, `GET /api/materials`, `GET /api/content`
- `POST /api/inquiries`, `POST /api/tours`
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- Admin (محمية): `POST/PATCH/DELETE /api/admin/projects`, `POST/PATCH/DELETE /api/admin/units`, `GET/PATCH /api/admin/inquiries`, `GET/PATCH /api/admin/tours`, `PATCH /api/admin/content`
