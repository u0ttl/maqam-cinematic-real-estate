# SECURITY REPORT — تقرير الأمن والحماية

تاريخ المراجعة: 2026-12-26

## الضوابط المطبّقة فعلياً في `server/index.mjs`
1. **رؤوس الأمان HTTP (`helmet`)**: CSP مقيّد، `X-Content-Type-Options: nosniff`، `X-Frame-Options: SAMEORIGIN`، `frame-ancestors 'none'`، إزالة `X-Powered-By`.
2. **التحقق الصارم من المدخلات (`zod`)**: جميع نقاط `POST/PATCH` (`inquiries`, `tours`, `login`, `admin/units`, `admin/content`) ترفض الحمولات غير الصالحة برمز `400`.
3. **حماية ضد حقن SQL**: جميع استعلامات `node:sqlite` تستخدم Parameters (`?`) دون دمج نصوص المستخدم داخل SQL.
4. **تحديد معدل الطلبات (`express-rate-limit`)**: حدود مستقلة للـ API العام (300/15m)، إرسال النماذج (30/15m)، ومحاولات تسجيل الدخول (15/15m).
5. **المصادقة وحماية لوحة الإدارة**:
   - كلمات المرور مجزأة عبر `crypto.scryptSync` مع `salt` عشوائي 16 بايت ومقارنة آمنة زمنياً `crypto.timingSafeEqual`.
   - جلسات Cookie موقّعة بـ HMAC-SHA256 مع `HttpOnly` و`SameSite=Lax` (و`Secure` تلقائياً عند HTTPS).
   - تم التحقق من إعادة `401` لأي استدعاء غير مصادق عليه لمسارات `/api/admin/*`.
6. **عدم وجود أسرار مضمنة للإنتاج**: دعم `SESSION_SECRET`, `MAQAM_ADMIN_USER`, `MAQAM_ADMIN_PASS` عبر متغيرات البيئة.
7. **عدم فهرسة البيانات التجريبية**: `meta name="robots" content="noindex, nofollow"` و`robots.txt` يحظر `/admin` و`/api/`.
