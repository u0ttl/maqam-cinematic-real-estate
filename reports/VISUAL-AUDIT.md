# MAQAM — Visual Audit (`V5.0` vs `V5.1.0` — Real Screenshots)

**التاريخ:** 2026-12-27  
**المصدر:** لقطات تشغيل حقيقية من محاكي **Android API 34 (Pixel 6, `1080×2400`)** عبر GitHub Actions (`52118503732` و`52119424310`) + رندرات **Blender 4.0.2 Cycles**. *(ليست صوراً مركبة أو Mockups.)*

## 1. مقارنة قبل (`V5.0.0`) وبعد (`V5.1.0`)
| العنصر | `V5.0.0` (قبل — `reports/screenshots_v5_android/`) | `V5.1.0` (بعد — `reports/screenshots_v51_android/`) |
| :--- | :--- | :--- |
| **زر `التالي` ومناطق الأمان** | مقصوص أسفل الشاشة مع شريط الإيماءات | ظاهر بالكامل بمساحة مريحة فوق Gesture Bar (`01_onboarding.png`) |
| **تباين الأزرار البرونزية** | نص باهت/غير متباين بسبب `color` صلب في `Typography` | حبر أوبسيديان **`#0C0C0B`** شديد الوضوح فوق البرونز **`#C29B5F`** |
| **الخطوط العربية والإنجليزية** | خطوط النظام الافتراضية | **`Amiri`** + **`IBM Plex Sans Arabic`** للعربية، و**`Cormorant Garamond`** + **`Plus Jakarta Sans`** للإنجليزية (رخص OFL محلية) |
| **بطاقات العقارات (`Explore`)** | صور بديلة مكررة + تشوّه BiDi (`m² · 2 BR · 3 BA 285`) | صور معمارية كاملة الدقة ومميزة لكل وحدة (`LT-101` تراسات الضوء، `LT-204` حمّام السبا البحري) + نص نظيف (`تراسات الضوء · 285 م² · 2 غرف · 3 حمامات`) (`03_explore.png`) |
| **الإحصائيات والمعرّف في `RTL`** | `840–285` و`u0ttl@` | **`285–840`** (`02_home.png`) و**`@u0ttl`** (`05_settings.png`) |
| **المخطط ثلاثي الأبعاد (`3D`)** | مربعات `Compose Canvas` 2D مسطّحة بدائية | **محرك Google Filament `1.57.1` الحقيقي** يعرض نموذج Blender `.glb` المخصص (`06_filament_3d_front_elevation.png` واجهة أمامية واسعة، و`07_filament_3d_aerial_34.png` زاوية جوية 3/4 عالية الدقة فوق الجرف والبحر) |

## 2. مراجعة اللقطات المؤرشفة فردياً
1. **[`01_onboarding.png`](file:///home/antigravity/cinematic-real-estate/reports/screenshots_v51_android/01_onboarding.png)** *(تشغيل `52119424310`)*: افتتاحية سينمائية بمستوى تحريري عالمي — العمارة واضحة، الخط `Amiri` أنيق، زر `تخطي` ومبدّل `EN` واضحان، وزر `التالي` واضح بالكامل.
2. **[`02_home.png`](file:///home/antigravity/cinematic-real-estate/reports/screenshots_v51_android/02_home.png)** *(تشغيل `52119424310`)*: شريط الإضاءة الزمني (`الفجر`/`الظهيرة`/`الغروب`/`الليل`) قابل للتمرير، `استكشف المساكن` + `الفيلم`، شريط الأرقام `44 | 285–840 | 270°` مضبوط، وأزرار الاختصار الثلاثة بأيقونات دلالية مستقلة.
3. **[`03_explore.png`](file:///home/antigravity/cinematic-real-estate/reports/screenshots_v51_android/03_explore.png)** *(تشغيل `52119424310`)*: صور كاملة الدقة ومختلفة لكل عقار، شارة `متاحة` خضراء هادئة، السعر `$2,680,000` بالذهبي، وتنسيق عربي RTL متوازن تماماً.
4. **[`04_favorites.png`](file:///home/antigravity/cinematic-real-estate/reports/screenshots_v51_android/04_favorites.png)** *(تشغيل `52119424310`)*: حالة فراغ فاخرة ونظيفة بدون تشويش بصري.
5. **[`05_settings.png`](file:///home/antigravity/cinematic-real-estate/reports/screenshots_v51_android/05_settings.png)** *(تشغيل `52119424310`)*: رأس `مَقَام V5.1.0` أنيق، مبدّل اللغة، توفير البطارية، `@u0ttl` و`WhatsApp` متوازيان، ونموذج التواصل نظيف.
6. **[`06_filament_3d_front_elevation.png`](file:///home/antigravity/cinematic-real-estate/reports/screenshots_v51_android/06_filament_3d_front_elevation.png)** *(تشغيل `52118503732` — قبل تقريب الكاميرا)*: واجهة أمامية كاملة للمجمعات الثلاثة فوق الجرف البحري عبر Google Filament.
7. **[`07_filament_3d_aerial_34.png`](file:///home/antigravity/cinematic-real-estate/reports/screenshots_v51_android/07_filament_3d_aerial_34.png)** *(تشغيل `52119424310` — بعد التقريب وضبط السماء)*: زاوية جوية 3/4 مذهلة تظهر طبقات الترافرتين، الجرف البازلتي، اللوفرز، سقف الحصى والفتحة السماوية، أشجار الزيتون، المسبح والبحر.

## 3. ملاحظة شفافية بصرية مهمة
- في تشغيل **`52119424310`** التُقطت `06_filament_3d_golden.png` لحظة تجميع شادرز SwiftShader قبل اكتمال الإطار الأول فظهرت الخلفية فقط، بينما التُقطت **`07_filament_3d_orbited.png`** بعد `4` ثوانٍ فظهر النموذج ثلاثي الأبعاد بالكامل (`628 KB`). يُوصى مستقبلاً بإضافة مؤشر تحميل شفاف حتى أول إطار فعلي (`onFirstFrameRendered`).
- الفيديو المسجّل **`maqam_v51.mp4`** (`130 KB`, `ISO Media MP4 v2`) مرفق في نفس المجلد.
