# DESIGN SYSTEM — نظام التصميم لمشروع «مَقَام | MAQAM»

## 1. لوحة الألوان (CSS Custom Properties)
- `--bg-obsidian`: `#0E0E0D` (الخلفية الرئيسية الداكنة الدافئة)
- `--bg-basalt`: `#171614` (الأسطح المرتفعة والبطاقات الهادئة)
- `--bg-surface-2`: `#1F1D1A` (أسطح التحكم والنوافذ التفاعلية)
- `--bg-travertine`: `#F2ECE3` (المقاطع التحريرية الفاتحة لكسر الإيقاع البصري)
- `--bg-alabaster`: `#FAF7F2` (بطاقات على الخلفية الفاتحة)
- `--ink-primary`: `#F4EFE6` (النص الأساسي على الداكن — تباين عالٍ > 15:1)
- `--ink-muted`: `#A8A095` (النص الثانوي — تباين >= 6.8:1)
- `--ink-dark`: `#1B1917` (النص على الخلفية الفاتحة)
- `--ink-dark-muted`: `#575048` (النص الثانوي على الخلفية الفاتحة)
- `--accent-bronze`: `#B8935A` (البرونز المعتّق الأساسي)
- `--accent-champagne`: `#D8BC8E` (إضاءة برونزية خافتة للحالات التفاعلية)
- `--line-dark`: `rgba(244, 239, 230, 0.12)`
- `--line-light`: `rgba(27, 25, 23, 0.12)`
- حالات التوفر:
  - متاحة (Available): `#6E9A75` (أخضر زيتوني هادئ)
  - محجوزة (Reserved): `#C99A55` (كهرماني معتّق)
  - مباعة (Sold): `#8A7E75` (رمادي حجري)

## 2. الطباعة (Typography)
- العربية (أساسي RTL):
  - Display: `'Amiri', 'Traditional Arabic', Georgia, serif`
  - Body / UI / Numbers: `'IBM Plex Sans Arabic', system-ui, sans-serif`
- الإنجليزية (ثانوي LTR):
  - Display: `'Cormorant Garamond', Georgia, serif`
  - Body / UI: `'Plus Jakarta Sans', system-ui, sans-serif`
- مقاسات متجاوبة (`clamp()`):
  - Hero H1: `clamp(2.75rem, 6.2vw, 6.2rem)`
  - Section H2: `clamp(2rem, 3.8vw, 3.6rem)`
  - Body: `clamp(0.95rem, 1.05vw, 1.08rem)` مع `line-height: 1.75` للعربية.
- أرقام الجداول والأسعار: `font-variant-numeric: tabular-nums`.

## 3. الإيقاع والحواف والحركة
- زوايا معمارية حادة ومتزنة: `border-radius: 2px` للأزرار والصور، `0` للألواح التحريرية الكاملة (لا حواف دائرية فقاعية تشبه تطبيقات SaaS).
- المساحات الداخلية: `max-width: 1440px`، حواف جانبية مرنة `clamp(1.25rem, 4vw, 4.5rem)`.
- منحنى الحركة الموحد: `--ease-cinematic: cubic-bezier(0.22, 1, 0.36, 1)`.
- احترام كامل لـ `prefers-reduced-motion: reduce`.
