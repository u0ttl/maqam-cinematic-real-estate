# GSAP USAGE REPORT — تقرير هندسة الحركة في MAQAM V4

## 1. الإصدار والترخيص الفعلي
- **GSAP Version**: **`3.15.1`** (تم التحقق داخل `node_modules/gsap/package.json`)
- **الترخيص**: Standard 'no charge' license (`https://gsap.com/standard-license`) — يشمل جميع الإضافات مجاناً.
- **ملاحظة**: المكتبة كانت مثبتة مسبقاً ولم يُستخدم منها أي استدعاء في V3؛ أُعيدت هندستها في V4 لتكون المحرك الرئيسي الموحد للحركة.

## 2. الإضافات والواجهات المستخدمة فعلياً
| الأداة / الملحق | الملف | الاستخدام والهدف الإخراجي |
|---|---|---|
| `gsap.ticker` + `Lenis` | `src/App.tsx` | حلقة توقيت موحدة واحدة (صفر حلقات `requestAnimationFrame` متضاربة!) تربط `Lenis` بـ `ScrollTrigger.update` على الحاسوب ذي المؤشر الدقيق فقط، وتستخدم التمرير الأصلي على الهواتف |
| `gsap.quickSetter` + `ScrollTrigger` | `src/components/Layout.tsx` | شريط تقدم التمرير العلوي (`scaleX`) دون إعادة تصيير React |
| `gsap.matchMedia()` | `src/App.tsx`, `src/pages/HomePage.tsx` | فصل الحركة حسب الحاسوب (`>=1024px`)، الهاتف، و`prefers-reduced-motion` |
| `gsap.timeline()` + `ScrollTrigger` | `src/pages/HomePage.tsx` | افتتاحية Hero (LCP-safe)، بارالاكس صورة الغلاف، قناع فتح بانورامي `clip-path` للمشهد 02، تباين عمق أعمدة المشاريع (المشهد 04)، وعمق الخلفية الليلية (المشهد 09) |
| `SplitText` | `src/lib/motion.ts`, `src/pages/HomePage.tsx` | تقسيم **الأسطر فقط** للعربية (`type: 'lines', mask: 'lines', aria: 'auto'`) حمايةً لاتصال الحروف العربية في خط `Amiri` |
| `gsap.quickTo()` | `src/pages/HomePage.tsx` | حركة عمق خافتة تتبع المؤشر في الافتتاحية على الحاسوب فقط |
| `ScrollTrigger.batch()` | `src/pages/HomePage.tsx` | ظهور متدرج خفيف (مرة واحدة) لعناصر الفصول والوحدات |
| `Flip` | `src/pages/UnitsPage.tsx` | انتقالات تخطيط انسيابية عند إعادة ترتيب وتصفية الوحدات العقارية |
| `gsap.to()` + `CatmullRomCurve3` | `src/components/Maqam3DScene.tsx` | جولة كاميرا سينمائية مع تسليم فوري لتحكم `OrbitControls` عند السحب اليدوي |
| `gsap.fromTo()` | `src/pages/VirtualTourPage.tsx`, `src/components/Layout.tsx`, `src/pages/HomePage.tsx` | انتقال الغرف في الجولة الافتراضية، القائمة السفلية/الكاملة على الهاتف، وتبديل صور الغرف والخامات |

## 3. لماذا استُبعد `ScrollSmoother`؟
استُبعد `ScrollSmoother` لأن لفه للمستند داخل حاوية `transform` يتعارض مع العناصر الثابتة (`position: fixed` للرأس وشريط المقارنة والنوافذ) وقد يُثقل تمرير RTL على الهواتف. ربط `Lenis` داخل `gsap.ticker` أعطى النتيجة نفسها على الحاسوب مع الحفاظ التام على التمرير الأصلي على الهواتف.

## 4. التنظيف وإمكانية الوصول
- جميع الحركات محاطة بـ `gsap.context()` أو `gsap.matchMedia()` مع `.revert()` عند مغادرة المسار.
- دعم كامل لـ `prefers-reduced-motion: reduce` لضمان ظهور كل المحتوى فوراً دون إعاقة.
