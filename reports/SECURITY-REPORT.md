# SECURITY REPORT — تقرير الأمن والحماية النهائي

تاريخ التدقيق: 2026-12-26

## الضوابط المُنفذة والمُختبرة فعلياً
1. **إلغاء بيانات الدخول الافتراضية في الإنتاج**: داخل `database/seed.mjs` لا يُنشأ مستخدم افتراضي عند `NODE_ENV=production` ما لم تُمرَّر متغيرات البيئة الصريحة `MAQAM_ADMIN_USER` و`MAQAM_ADMIN_PASS`. (تم اختبار التحقق: `Prod default password empty? true`).
2. **حماية الجلسات والأسرار**: تحذير فوري في الإنتاج عند غياب `SESSION_SECRET` بطول 24+ حرفاً، وجلسات موقّعة بـ `HMAC-SHA256` مع `HttpOnly` و`SameSite=Lax` و`Secure` عبر HTTPS، وتجزئة كلمات المرور عبر `crypto.scryptSync` بملح عشوائي 16 بايت ومقارنة `crypto.timingSafeEqual`.
3. **حماية CSRF**: فحص `Origin` و`Referer` على جميع طلبات `POST/PATCH/DELETE` القادمة إلى `/api/*`؛ **تم اختبار طلب عابر للمصادر (`Origin: https://evil.example`) وأعاد الخادم `403 Forbidden`**.
4. **حماية حقن SQL**: استعلامات معلمة بالكامل (`?`) في `node:sqlite`.
5. **رؤوس الأمان HTTP (`helmet`)**: CSP مقيّد محلياً بدون `fonts.googleapis.com` أو مصادر خارجية، مع إضافة `mediaSrc: ["'self'", 'blob:']` لتشغيل الفيديو المحلي، وتفعيل `HSTS` تلقائياً في الإنتاج.
6. **تحديد معدل الطلبات (`express-rate-limit`)**: حدود مستقلة للـ API العام (400/15m)، إرسال النماذج (30/15m)، ومحاولات الدخول (15/15m).
7. **التحقق من المدخلات (`zod`)**: جميع نقاط الكتابة ترفض الحمولات غير الصالحة برمز `400`.
8. **عدم فهرسة البيانات التجريبية**: `meta name="robots" content="noindex, nofollow"` و`robots.txt`.
9. **سلامة الصلاحيات**: استدعاء `/api/admin/inquiries` بدون جلسة أعاد **`401 Unauthorized`**.
