# ASSET LICENSES — سجل تراخيص الأصول والمكتبات

تاريخ التحقق: 2026-12-26

## 1. الأصول البصرية المعمارية (Photorealistic Renders)
| المجموعة | العدد | المصدر | طريقة الإنتاج | حالة الاستخدام |
|---|---|---|---|---|
| الافتتاحية والخارجية (`hero-*.webp`, `ext-*.webp`) | 9 صور رئيسية + 9 نسخ هاتف `800w` | توليد داخل Antigravity (`generate_image` / Nano Banana) | أصول مولّدة خصيصاً لمشروع MAQAM باستخدام المرجع المعماري الموحد | أصول تصورية لعرض الاستوديو التجريبي |
| الداخلية (`int-*.webp`) | 4 صور رئيسية + 4 نسخ هاتف `800w` | توليد داخل Antigravity (`generate_image` / Nano Banana) | توليد مشروط بالصورة المرجعية الرئيسية للمبنى | أصول تصورية لعرض الاستوديو التجريبي |
| الخامات والمرافق الماكرو (`mat-*.webp`, `amenity-*.webp`) | 8 صور (`960×720`) | اقتصاص ومعالجة `Pillow` من الصور المرجعية الأصلية | قص دقيق للخامات الحقيقية من نفس المبنى لضمان اتساق ١٠٠٪ | أصول تصورية لعرض الاستوديو التجريبي |

*ملاحظة صادقة حول الحصة*: تم توليد ١٣ صورة معمارية فائقة الجودة ومتسقة بالكامل قبل بلوغ حد حصة أداة التوليد المؤقت (`quota exceeded — retry ~5h`)، ولذلك تم اشتقاق لوحات الخامات والمرافق الـ٨ باحترافية من نفس الصور المرجعية لضمان عدم وجود أي صورة غريبة أو متناقضة مع المعمار.

## 2. الخطوط والأيقونات والمكتبات مفتوحة المصدر
| العنصر | المصدر | الترخيص |
|---|---|---|
| `Amiri` | Google Fonts | SIL Open Font License 1.1 |
| `IBM Plex Sans Arabic` | Google Fonts | SIL Open Font License 1.1 |
| `Cormorant Garamond` | Google Fonts | SIL Open Font License 1.1 |
| `Plus Jakarta Sans` | Google Fonts | SIL Open Font License 1.1 |
| `React`, `React DOM`, `React Router` | npm | MIT License |
| `Three.js` | npm | MIT License |
| `GSAP` | npm | Standard No-Charge GreenSock License |
| `Lenis` | npm | MIT License |
| `Lucide React` | npm | ISC License |
| `Express`, `Helmet`, `express-rate-limit`, `Zod` | npm | MIT License |
| الخامات ثلاثية الأبعاد (PBR) | مولّدة برمجياً محلياً (`CanvasTexture`) | أصلية ١٠٠٪ للمشروع — صفر اعتماد خارجي |
