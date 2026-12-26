# PERFORMANCE REPORT — تقرير الأداء الرسمي (Lighthouse + Bundle)

تاريخ القياس: 2026-12-26  
الأداة الرسمية: `lighthouse` عبر `npx` على خادم الإنتاج المحلي (`http://127.0.0.1:3001`, `--preset=desktop`).  
*(ملاحظة: هذه قياسات مخبرية محلية وليست بيانات ميدانية CrUX من مستخدمين حقيقيين).*

## 1. نتائج Lighthouse الفعلية (Desktop)
| الفئة | النتيجة |
|---|---|
| **Performance** | **100 / 100** |
| **Accessibility** | **97 / 100** |
| **Best Practices** | **100 / 100** |
| **SEO** | **66 / 100** *(مقصود تماماً بسبب `noindex, nofollow` لحماية البيانات التجريبية من الفهرسة كعقارات حقيقية)* |

## 2. مؤشرات Core Web Vitals المخبرية
- **First Contentful Paint (FCP)**: `0.3 s`
- **Largest Contentful Paint (LCP)**: `0.3 s`
- **Cumulative Layout Shift (CLS)**: `0.05`
- **Total Blocking Time (TBT)**: `0 ms`

## 3. أحجام حزمة الإنتاج والأصول
- `dist/` بالكامل (شاملاً الخطوط المحلية والصور والفيديو): **6.8 MB**
- `public/images/` (34 ملف WebP): **3.2 MB**
- `public/videos/maqam-motion-reel.mp4` (H.264 1280×720): **1.5 MB**
- الخطوط المحلية (`@fontsource`: `Amiri`, `IBM Plex Sans Arabic`, `Cormorant Garamond`, `Plus Jakarta Sans`): مضمنة داخل `dist/assets/` بدون أي طلب شبكة خارجي أو `ERR_CERT_AUTHORITY_INVALID`.
- حزمة `three.js`: منفصلة بـ `lazy import` (تُحمّل فقط عند فتح وضع المجسم الكتلي في `/masterplan`).
