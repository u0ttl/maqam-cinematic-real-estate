# CREATIVE RESEARCH V4 — المرجعيات العالمية وهندسة الحركة السينمائية

تاريخ الإعداد: 2026-12-26  
القاعدة الصارمة: استلهام المبادئ الإخراجية والهندسية فقط دون نسخ أي تصميم أو علامة أو أصل محمي، وبدون استخدام Mobbin.

## 1. المراجع الرسمية والتصميمية المعتمدة
- **GSAP v3 Official Documentation** — https://gsap.com/docs/v3/
  - *مبادئ مطبقة في V4*: استخدام `gsap.fromTo()` مع `easeReverse` (المضافة في GSAP 3.15)، `gsap.context()` للتنظيف التلقائي عند مغادرة المسار، `gsap.matchMedia()` لفصل سلوك الحاسوب والهاتف و`prefers-reduced-motion`، و`quickSetter`/`quickTo` لتحديث `transform` دون إعادة تصيير React.
- **Three.js Official Documentation** — https://threejs.org/docs/
  - *مبادئ مطبقة في V4*: مسار كاميرا `CatmullRomCurve3`، فصل تحكم `OrbitControls` اليدوي عن مسارات الكاميرا السينمائية، والتعامل مع فقدان السياق `webglcontextlost`/`webglcontextrestored`.
- **Awwwards Real Estate & Architecture (دراسة V1–V4)** — https://www.awwwards.com/websites/real-estate/ — https://www.awwwards.com/websites/architecture/
  - **111 West 57th Street (SOTD)**: الإيقاع الهادئ، إبعاد الكاميرا لإظهار التكوين المعماري قبل إقحام النصوص، ربط الانتقال بين الفصول بالتمرير لا بالبطاقات المكدّسة.
  - **K11 ARTUS & Elyse Residence**: جمالية المعرض الفني (Gallery Editorial)، شرائط المؤشرات المفصولة بخطوط شعرية، واستبدال بهرجة التأثيرات بجودة الصورة والخامة.
- **Codrops — Scroll-driven Three.js & GSAP**: https://github.com/JosephASG/codrops-cinematic-scroll-animations
  - *مبدأ محوري*: حلقة توقيت واحدة (Unified Tick Conductor) تمنع تعارض `Lenis` و`ScrollTrigger` و`requestAnimationFrame`.

## 2. القرارات التصميمية والهندسية المستخرجة لـ MAQAM V4
1. **اختيار محرك التمرير (Lenis + `gsap.ticker` مقابل `ScrollSmoother`)**: استُبعد `ScrollSmoother` لتفادي لف الصفحة داخل حاوية `transform` قد تكسر العناصر الثابتة (`position: fixed`) وتُثقل التمرير العربي `RTL` على الهواتف. اعتُمد **Lenis مربوطاً مباشرة داخل `gsap.ticker`** على أجهزة الحاسوب ذات المؤشر الدقيق فقط، مع **تمرير أصلي 100%** على الهواتف والأجهزة التي تفعّل `prefers-reduced-motion`.
2. **حماية الخط العربي المتصل في `SplitText`**: تقسيم الحروف (`chars`) يدمّر اتصال الحروف العربية ويفقد خط `Amiri` جماله. لذلك يقسم النظام العناوين العربية بالأسطر فقط (`type: 'lines'`, `mask: 'lines'`, `aria: 'auto'`).
3. **مسرح النهار والليل + المجسم الكتلي**: يبقى `DaylightStage` الفوتوغرافي محور المشهد 07 حفاظاً على الواقعية البصرية، بينما يحصل مجسم `Three.js` في `/masterplan` على **جولة كاميرا سينمائية عبر `CatmullRomCurve3`** مع تسليم سلس وفوري للمستخدم عند السحب.
