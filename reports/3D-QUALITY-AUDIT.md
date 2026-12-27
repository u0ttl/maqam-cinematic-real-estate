# MAQAM — 3D Quality & PBR Architectural Audit (`V5.1.0`)

**التاريخ:** 2026-12-27  
**المحرك:** **Google Filament `1.57.1`** (`filament-android` + `gltfio-android` + `filament-utils-android`)  
**مصدر النموذج:** **Blender `4.0.2`** (`assets/models/maqam-estate.blend`, `4.9 MB`) → **`assets/models/maqam-estate.glb`** (`1.4 MB`, مضمّن في `app/src/main/assets/models/` مع `noCompress`)  
**التصنيف:** **تصور معماري ثلاثي الأبعاد (Conceptual Architectural Model)** مستوحى من صور المشروع (`hero-golden-hour.webp` و`hero-dawn-aerial.webp`) وليس مسحاً هندسياً لمبنى قائم.

## مقارنة: قبل (`V5.0.0`) مقابل بعد (`V5.1.0`)

| المعيار | `V5.0.0` (السابق) | `V5.1.0` (الحالي) |
| :--- | :--- | :--- |
| **محرك العرض** | رسم إجرائي بـ Compose `Canvas` (صناديق 2D مسقطة) | **Google Filament `1.57.1` PBR GPU Engine** |
| **الهندسة المعمارية** | 3 مكعبات مسطّحة فقط | **نموذج Blender مخصص**: تضاريس جرف ساحلي، جدران حجرية جافة، سلالم، مسبح انفينيتي معلق، مسبح فناء، 3 مجمعات (`أجنحة الجرف`، `تراسات الضوء`، `دار البانوراما`)، ألواح ترافرتين كابولية، لوفرز برونزية، جدران زجاجية مقسّمة، درابزين زجاجي، برجولات بلوط، أثاث خارجي، أعمدة إنارة، 14 شجرة زيتون وشجيرات ساحلية |
| **الخامات (PBR)** | ألوان مسطّحة | **19 خريطة PBR (`512×512` Albedo/Normal/Roughness)** للحجر الروماني، البازلت، الجدران الحجرية، البلوط المدخّن، البرونز المعتّق، صخور الجرف، والمياه |
| **الإضاءة والظلال** | تدرج لوني بسيط | **إضاءة شمسية اتجاهية + ظلال PCF ناعمة + IBL (SH-bands)** + توهّج نوافذ وأعمدة إنارة ديناميكي في الغروب والليل |
| **تفكيك الطوابق** | إزاحة رسم 2D | **تحويل فعلي لعقد GLB (`TransformManager`)** لـ `cliff_pavilions_f1/f2`, `light_terraces_f1`, `panorama_crown_f1` |
| **التفاعل** | `detectTransformGestures` فقط | **`ModelViewer` Orbit/Pinch-Zoom/Pan + التركيز على المجموعات + إعادة الكاميرا + وضع الصورة الجوية البديل** |
| **التحقق البصري في Blender** | غير متوفر | تم فحص `reports/blender_renders/01_golden_hour.png`, `02_aerial_overview.png`, `03_exploded_tiers.png` وإصلاح تداخل الصخر مع المسبح والتعريض الضوئي والشجرة المتداخلة مع البرجولا |

## قيود صادقة متبقية في البعد الثالث
- تُستخدَم إضاءة **IBL مبنية من Spherical Harmonics** داخل الكود بدلاً من ملف `.ktx` HDRI ضخم للحفاظ على استقرار الذاكرة وسرعة التحميل.
- `Mat_ArchGlass` شفافة بسيطة (`BLEND`) دون تتبّع أشعة انكساري حقيقي (Ray-traced Refraction غير مناسب للهواتف المتوسطة).
- شجر الزيتون بأسلوب معماري مبسّط (low-poly faceted clusters) لدعم الهواتف الضعيفة والمتوسطة بسلاسة.
- تم التحقق فعلياً من تشغيل Filament داخل محاكي Android API 34 عبر GitHub Actions (التشغيلان **`52118503732`** و**`52119424310`**):
  - `Loaded maqam-estate.glb entities=209, floorNodes=7, emissive=15`، `Rendered frame #1, #10, #30 size=1080x1050`، **`0` انهيارات**.
  - اللقطات الحقيقية المؤرشفة: `reports/screenshots_v51_android/06_filament_3d_front_elevation.png` و`07_filament_3d_aerial_34.png` (`628 KB`) وفيديو `maqam_v51.mp4` (`130 KB`).
- يُطبَّق تقييد تكيّفي (`280ms` + إيقاف الظلال/FXAA) **على المحاكيات البرمجية فقط (`softwareMode`)** مع إبقاء الجودة الكاملة (`60Hz PBR + PCF Shadows + FXAA`) على الهواتف الفعلية.
- تبقى قياسات GPU/البطارية على هاتف Android فعلي مطلوبة قبل الاعتماد الإنتاجي النهائي.
