# PERFORMANCE BEFORE / AFTER — مقارنة موثّقة بين MAQAM V3 وV4

تاريخ القياس: 2026-12-26  
المنهجية: القيمة **الوسيطة (Median)** لثلاث جولات متتالية من **Lighthouse الرسمي** (`scripts/run_lighthouse_3x.sh`) + بروفايل **Chrome/Playwright** (`tests/perf_profile.py`).  
*(ملاحظة صادقة: قياسات مخبرية على بيئة Linux + SwiftShader، وليست بيانات ميدانية CrUX من هاتف فعلي؛ لم يُعرض `TBT` بوصفه `INP`).*

## 1. Lighthouse (الوسيط من 3 جولات — Desktop)
| المقياس | V3 قبل (`39f21da`) | V4 بعد (`v4_final`) | التغير |
|---|---|---|---|
| Performance | `100` | **`100`** | مستقر |
| Accessibility | `97` | **`97`** | مستقر |
| Best Practices | `100` | **`100`** | مستقر |
| SEO (`noindex` مقصود) | `66` | **`66`** | مستقر |
| FCP | `297 ms` | **`251 ms`** | **`-15.5%`** |
| LCP | `297 ms` | **`251 ms`** | **`-15.5%`** |
| CLS | `0.0155` | **`0.0151`** | `-2.6%` |
| TBT | `0 ms` | **`0 ms`** | مستقر |

## 2. Lighthouse (الوسيط من 3 جولات — Mobile)
| المقياس | V3 قبل (`39f21da`) | V4 بعد (`v4_final`) | التغير |
|---|---|---|---|
| **Performance** | **`67`** | **`93`** | **`+26 نقطة`** |
| Accessibility | `97` | **`97`** | مستقر |
| Best Practices | `100` | **`100`** | مستقر |
| **FCP** | `1,214 ms` | **`912 ms`** | **`-24.9%`** |
| **LCP** | **`7,486 ms`** | **`2,037 ms`** | **`-72.8% (-5.45s)`** |
| **CLS** | `0.1947` | **`0.1221`** | **`-37.3%`** |
| **TBT** | `59 ms` | **`47 ms`** | **`-20.3%`** |

## 3. أحجام الحزمة (`dist/`)
- `index.css`: `91.10 kB` (`34.78 kB` gzip) → **`36.47 kB` (`7.53 kB` gzip)** (`-78.3%` gzip!)
- ملفات الخطوط المضمنة: تقليصها إلى `arabic` + `latin` فقط (إلغاء مجموعات `cyrillic`, `vietnamese`, `latin-ext`, `extra`).
- `motion` chunk (`gsap` + `ScrollTrigger` + `Flip` + `SplitText` + `Observer` + `lenis`): `34.82 kB` gzip.
- `three.js`: ما زال معزولاً بالكامل كـ lazy chunk (`179.42 kB` gzip) ولا يُحمّل على الصفحة الرئيسية.

## 4. Chrome/Playwright Profiler (FPS والذاكرة — SwiftShader)
| المسار | V3 قبل | V4 بعد | التغير |
|---|---|---|---|
| `desktop_home` FPS / `wallLoad` / `domInteractive` | `59.6 FPS` / `1105 ms` / `74 ms` | **`59.6 FPS` / `891 ms` / `57 ms`** | `wallLoad -19.4%` |
| `mobile_home` FPS / `domInteractive` | `60.0 FPS` / `49 ms` | **`60.0 FPS` / `41 ms`** | `domInteractive -16.3%` |
| **`desktop_masterplan_3d` FPS** | `2.6 FPS` | **`6.6 FPS`** | **`×2.5`** |
| **`desktop_masterplan_3d` `avgFrameMs`** | `380.93 ms` | **`152.08 ms`** | **`-60.1%`** |
| **`desktop_masterplan_3d` `maxFrameMs`** | `1,566.5 ms` | **`450 ms`** | **`-71.3%`** |
| `longTasks` (الجميع) | `0` | **`0`** | مستقر |
