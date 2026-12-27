# MAQAM — Native Android Audit (`V5.1.0`)

**التاريخ:** 2026-12-27  
**الحزمة:** `run.cloud.maqama.app` · **الإصدار:** `5.1.0` (`versionCode: 5`)  
**الحد الأدنى / المستهدف:** `minSdk 24` (Android 7.0) · `targetSdk 35` (Android 15) · `compileSdk 35`

## جرد الشاشات الأصلية (100% Jetpack Compose — `WebViews: 0`)
| الشاشة | الملف | الحالة الهندسية | أبرز التحسينات في `V5.1.0` |
| :--- | :--- | :--- | :--- |
| **Onboarding** | `OnboardingAndHomeScreens.kt` | **PASS (Emulator API 34)** | إصلاح قص زر `التالي` عبر `navigationBarsPadding()` + `statusBarsPadding()` + خطوط `Amiri`/`Cormorant` + تباين أسود على برونز |
| **Home (`DaylightStage`)** | `OnboardingAndHomeScreens.kt` | **PASS (Emulator API 34)** | شريط إحصائيات معمارية (`285–840` معزول BiDi)، صور عالية الدقة مدمجة، شرائح إضاءة قابلة للتمرير، أيقونات دلالية مستقلة |
| **Explore + Filter Sheet** | `ExploreAndDetailScreens.kt` | **PASS (Emulator API 34)** | صور مميزة كاملة الدقة لكل وحدة (`localDrawableForImage`)، نص عربي RTL نظيف (`م²`, `غرف`, `حمامات`) |
| **Unit Detail + Inquiry** | `ExploreAndDetailScreens.kt` | **PASS (Build + Code)** | `imePadding()`, `statusBarsPadding()`, `HorizontalPager`, مشاركة Android، مخطط توضيحي، منع تكرار الطلبات المتصلة |
| **3D Masterplan (Filament)** | `InteractiveExperienceScreens.kt` + `FilamentMaquetteView.kt` | **PASS (Emulator API 34)** | **Google Filament `1.57.1`** ونموذج **`maqam-estate.glb`** (`1.4 MB`) من Blender مع `Manipulator.jumpToBookmark` وتقييد تكيّفي للمحاكيات (`06`/`07` PNG + MP4) |
| **Multi-Room Tour** | `InteractiveExperienceScreens.kt` | **PASS (Build + Code)** | صور داخلية كاملة الدقة مدمجة للعمل دون إنترنت + تكبير وتحريك باللمس |
| **Video Reel (ExoPlayer)** | `InteractiveExperienceScreens.kt` | **PASS (Build + Code)** | إيقاف مؤقت تلقائي في `ON_PAUSE` وإصلاح `WindowInsets` |
| **Favorites & Compare** | `ExploreAndDetailScreens.kt` | **PASS (Emulator API 34)** | `statusBarsPadding()` + زر حذف فردي + صور مميزة + BiDi نظيف |
| **Book Tour** | `FormsAndUtilityScreens.kt` | **PASS (Build + Code)** | مسار آمن `book_tour?code={code}`, `imePadding()`, حالة `busy` وألوان نجاح/خطأ |
| **Investment Calculator** | `FormsAndUtilityScreens.kt` | **PASS (Build + Code)** | `statusBarsPadding()` + `navigationBarsPadding()` + تنويه توضيحي |
| **Notifications & Queue** | `FormsAndUtilityScreens.kt` | **PASS (Build + Code)** | عرض حالات `PENDING` / `SYNCED` / `FAILED` من Room |
| **Settings & More** | `FormsAndUtilityScreens.kt` | **PASS (Emulator API 34)** | تبديل RTL/LTR، توفير البطارية، `@u0ttl` معزول BiDi، تحديثات بموافقة المستخدم، فتح `/admin` بالمتصفح الخارجي، تنويه ترحيل Capacitor الصريح |

## ملفات التوزيع (الالتزام النهائي `4b9d070`)
- **`MAQAM-V5.1.0-native-release.apk`:** `37 MB` *(يشمل مكتبات Filament JNI لـ `arm64-v8a`/`armeabi-v7a`/`x86`/`x86_64` + `maqam-estate.glb` + خطوط OFL + صور كاملة الدقة)*
  - `sha256: c264aac13c2deeca717bdd5c469ca91230bdd082a01f260d282cbae9c1b09f37`
- **`MAQAM-V5.1.0-native-release.aab`:** `28 MB` *(يوزّع Google Play مكتبات ABI المناسبة فقط لكل هاتف)*
  - `sha256: 29e737c56cc7a763584464f4cb2a67e3cc94e263d15a3fcee007bc5f323d78cc`
- **ملاحظة ترحيل:** المفضلة واللغة من `Capacitor V4.2/V4.3` داخل Chromium `localStorage` لا تنتقل تلقائياً إلى Jetpack DataStore؛ بيانات Firestore تبقى مشتركة بالكامل.

