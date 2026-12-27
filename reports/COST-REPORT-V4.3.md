# MAQAM V4.3 — Google Cloud Cost, Quota & Zero-Budget Audit

**تاريخ الفحص:** 2026-12-27  
**المشروع:** `reverberant-hall-m8spf`  
**المنطقة:** `europe-west2`  
**الوسم الموثّق:** `google/system:managedBy/GCP-SaaS` (**Google Cloud Starter Tier**)

---

## 1. الحالة الفعلية للفوترة والموارد (مُقاسة مباشرة عبر `gcloud`)

| البند | القيمة المقاسة | ملاحظة |
| :--- | :--- | :--- |
| **حساب الفوترة المربوط** | `billingAccounts/01400A-193CC1-29BA63` (`billingEnabled: true`) | حساب SaaS داخلي تديره Google Cloud لباقة **Starter Tier** وليس بطاقة ائتمان المستخدم. |
| **Cloud Billing Budget API** | `SERVICE_DISABLED` | غير متاح للمستخدم ضمن Starter Tier؛ الحدود تُدار تلقائياً بواسطة الباقة المجانية. |
| **خدمات Cloud Run** | `1` خدمة (`maqam-real-estate`) | الحد الأقصى للمشروع المجاني: 10 خدمات. |
| **إعدادات التوسع والموارد** | `--max=1` · `min=0` · `512Mi RAM` · `1000m CPU` · `startup-cpu-boost: false` | أقل إعداد ممكن؛ يعود إلى صفر مثيلات عند عدم وجود زيارات. |
| **النطاق المخصّص** | `maqama.cloud.run` | مجاني بالكامل ضمن `.cloud.run`. |
| **قاعدة بيانات Firestore** | `maqam-db` (**Enterprise**, `freeTier: true`, `freeTierLimited: true`) | مقيّدة بالحد المجاني؛ **Point-in-Time Recovery معطّل**، والاحتفاظ بالنسخ `3600s` لتفادي تكلفة التخزين. |
| **Firebase Auth** | Google Sign-In مفعّل | مجاني للاستخدام القياسي. |
| **توزيع ملفات APK/AAB** | GitHub (`android-releases`) | مجاني ($0) دون استهلاك حصة شبكة Cloud Run أو Cloud Storage. |

## 2. التكلفة الحالية والمتوقعة

- **التكلفة الحالية للمستخدم:** **`$0.00 / شهر`** (المشروع ضمن باقة Starter Tier المجانية دون ربط بطاقة بنكية).
- **التكلفة المتوقعة لسيناريو عرض شخصي/محفظة أعمال:** **`$0.00 / شهر`** (يبقى ضمن `--free-tier-limited` و`--max=1`، مع تقديم `APK/AAB` عبر GitHub وليس عبر Cloud Run).
- **ماذا يحدث عند ضغط كبير غير متوقع؟** تتوقف طلبات Firestore أو Cloud Run مؤقتاً عند بلوغ سقف الحصة المجانية، دون فواتير مفاجئة.

## 3. حدود التنبيهات المالية (ملاحظة إلزامية)
- تنبيهات الميزانية في Google Cloud (عند الترقية لاحقاً إلى مشروع فوترة خاص BYOP) **لا توقف الفوترة تلقائياً**؛ هي ترسل إشعارات بريد إلكتروني/Pub/Sub فقط. لإيقاف الاستهلاك فعلياً يجب ضبط سقوف الحصص (`--max`, `--free-tier-limited`) أو ربط Cloud Function بإجراء إيقاف صريح بعد موافقة المالك.
- **ملاحظة حول الخدمات المفعّلة:** تعرض قائمة `gcloud services list --enabled` عدة APIs قياسية مفعّلة افتراضياً من بيئة Starter Tier (مثل BigQuery/Maps/Workspace APIs)، لكن **تطبيق MAQAM لا يستدعي أياً منها** (يستخدم فقط Cloud Run وFirestore وFirebase Auth)، فلا تولّد أي استهلاك.
- **لا توجد أي أرصدة ترويجية خاصة مطلوبة** لتشغيل التطبيق، ولم يتم شراء أي خدمة أو تفعيل أي مورد مدفوع.

## 4. توصيات لحماية الحصة المجانية
1. الاستمرار بتوزيع ملفات `APK` و`AAB` عبر GitHub (`android-releases`) وليس من داخل خادم Cloud Run.
2. الإبقاء على `Cache-Control: 7d` للأصول الثابتة و`Stale-While-Revalidate` في `sw.js` لتقليل استهلاك الشبكة وطلبات Cloud Run.
3. عدم تفعيل `min-instances > 0` أو `Point-in-Time Recovery` أو `Cloud Build` ما لم تتطلب حالة تجارية حقيقية الترقية وموافقة صريحة.
