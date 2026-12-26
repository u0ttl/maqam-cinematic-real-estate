# ENVIRONMENT SETUP — تقرير اكتشاف وتجهيز البيئة (V4)

تاريخ التدقيق: 2026-12-26

## 1. الأدوات الموجودة مسبقاً والمُختبرة
| الأداة | الإصدار / الحالة | المصدر / المسار | الاستخدام الفعلي |
|---|---|---|---|
| Node.js | `v22.23.5` (مع `node:sqlite`) | نظام البيئة | تشغيل Vite، Express 5، وقاعدة البيانات SQLite |
| pnpm / npm | `pnpm 12.21.0` / `npm` | نظام البيئة | إدارة الاعتماديات (`package-lock.json`) |
| Git | `2.56.1` | `/usr/bin/git` | حفظ نقطة `v3-baseline` وفرع `v4/cinematic-gsap` |
| Python 3 + Pillow + PyAV | `3.12.16` | `/opt/pyenv/shims/python3` | تحسين WebP وتوليد فيلم `maqam-motion-reel.mp4` |
| Google Chrome + Playwright | مثبت ويعمل | `/usr/bin/google-chrome` | التصوير البصري، تسجيل WebM، وبروفايل FPS/Memory |
| Lighthouse | عبر `npx --yes lighthouse` | npm الرسمي | قياسات 3× قبل وبعد على Desktop & Mobile |

## 2. مكتبات الحركة والواجهة المثبتة (تحقق فعلي دون تكرار تثبيت)
| المكتبة | الإصدار | الترخيص | الاستخدام |
|---|---|---|---|
| `gsap` (يشمل `ScrollTrigger`, `Flip`, `SplitText`, `Observer`, `ScrollSmoother`, `MotionPathPlugin`) | **`3.15.1`** | Standard 'no charge' license | **المحرك الرئيسي** للحركة والسرد والتفاعل (موجود مسبقاً — لم يُعَد تثبيته) |
| `lenis` | `^1.3.4` | MIT | تمرير سلس على الحاسوب فقط ومربوط بـ `gsap.ticker` |
| `three` | `^0.177.0` | MIT | المجسم الكتلي التفاعلي بمسار كاميرا `CatmullRomCurve3` |
| `@fontsource/amiri`, `ibm-plex-sans-arabic`, `cormorant-garamond`, `plus-jakarta-sans` | مثبتة محلياً | SIL OFL 1.1 | خطوط محلية ١٠٠٪ بدون طلبات شبكة خارجية |

## 3. المهارات المتوفرة والمفعلة فعلياً
- **`design-taste-frontend` (Taste Skill 2.6)**: تم استدعاؤها وقراءة `SKILL.md` بالكامل — استُخلصت منها مبادئ التكوين الهادئ، إبعاد الكثافة والبطاقات المكررة، احترام التمرير الأصلي، والتحقق بالصور الفعلية.
- **`web-app-development`**: استُخدمت في V1–V3 لبناء Vanilla CSS Design System ومنع الأنماط المبتذلة.
- **`Creative Director Browser Auditor` (`browser` subagent)**: نُفّذت فعلياً لمراجعة الموقع الحي في V3 وستُنفَّذ مجدداً للتحقق النهائي من V4.

## 4. أدوات غير متوفرة/غير مطلوبة وتم استبدالها بحلول مجانية عاملة
- **`ffmpeg`**: غير مثبت على النظام → استُبدل بنجاح بـ **PyAV (`av`) + Pillow** لترميز `public/videos/maqam-motion-reel.mp4` (`H.264 / 1280×720 / faststart`).
- **`blender`**: غير مثبت → استُخدم `Three.js` إجرائي بوضع دراسة معمارية اختياري (`Study Maquette`) حفاظاً على الواقعية الفوتوغرافية في المشاهد الرئيسية.
- **`axe` CLI / مهارات غير موجودة (`UI/UX Pro Max`, `Impeccable`, `Frontend Design`, `Web App Testing`)**: غير مثبتة محلياً؛ لم يُدَّعَ استخدامها ونُفذت فحوصات إمكانية الوصول عبر **Lighthouse Accessibility + مراجعة يدوية/Playwright**.
