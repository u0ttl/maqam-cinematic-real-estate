# MAQAM — Cloud & Distribution Cost Audit (`V5.1.0`)

**التاريخ:** 2026-12-27  
**الميزانية المسموح بها:** **`$0.00`**

## الوضع الفعلي المقاس عبر `gcloud`
| الخدمة | المورد | الإعداد الحالي | التكلفة المتوقعة على المستخدم |
| :--- | :--- | :--- | :--- |
| **Google Cloud Run** | `maqam-real-estate` (`europe-west2`) | `512Mi`, `1000m`, `max-instances: 1`, `min-instances: 0`, `startup-cpu-boost: false` | **`$0.00 / شهر`** *(ضمن حصة Starter Tier)* |
| **Firestore Native/Enterprise** | `maqam-db` (`reverberant-hall-m8spf`) | `freeTier: true`, `POINT_IN_TIME_RECOVERY_DISABLED`, `DELETE_PROTECTION_DISABLED` | **`$0.00 / شهر`** *(محدود بالحصة المجانية)* |
| **Firebase Auth** | Google Sign-In (`alfotaih2005@gmail.com`) | قياسي مجاني | **`$0.00 / شهر`** |
| **حساب الفوترة** | `billingAccounts/01400A-193CC1-29BA63` | حساب Google Starter Tier الداخلي (ليست بطاقة المستخدم) | **`$0.00 / شهر`** |
| **توزيع APK/AAB** | GitHub (`android-releases` + Releases) | مستودع عام | **`$0.00 / شهر`** |
| **محاكي Android CI** | GitHub Actions (`ubuntu-latest` + KVM) | مستودع عام (دقائق مجانية غير محدودة) | **`$0.00 / شهر`** |
| **Blender / Filament / OFL Fonts** | أدوات ومكتبات مفتوحة المصدر | GPL / Apache-2.0 / SIL OFL 1.1 | **`$0.00`** |
| **Google Play Console** | غير منشأ بعد | بانتظار قرار المالك (`$25` لمرة واحدة إذا أراد النشر بالمتجر مستقبلاً) | **`$0.00`** |

## تنبيهات مالية صادقة
- الحصة المجانية **ليست ضماناً مطلقاً** ضد تغيّر الأسعار أو السياسات السحابية إذا ارتفع حجم الزيارات بشكل كبير جداً أو تم ربط بطاقة شخصية خارج Starter Tier.
- `billingbudgets.googleapis.com` معطّل (`SERVICE_DISABLED`) على حساب Starter Tier الداخلي، ولا توجد تنبيهات ميزانية مرتبطة ببطاقة المستخدم.
- لم تُنشأ أي موارد مدفوعة ولم تُدفع أي رسوم في أي مرحلة من مراحل المشروع.
