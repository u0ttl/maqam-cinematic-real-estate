import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';

export const LegalPage: React.FC<{ mode: 'privacy' | 'terms' }> = ({ mode }) => {
  const { lang, t } = useApp();

  useEffect(() => {
    document.title =
      mode === 'privacy'
        ? t('سياسة الخصوصية | مَقَام', 'Privacy Policy | MAQAM')
        : t('شروط الاستخدام | مَقَام', 'Terms of Use | MAQAM');
  }, [mode, lang]);

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero-inner stack-xs">
          <span className="eyebrow">{t('الحوكمة والشفافية', 'Governance')}</span>
          <h1 className="page-title">
            {mode === 'privacy' ? t('سياسة الخصوصية', 'Privacy Policy') : t('شروط الاستخدام', 'Terms of Use')}
          </h1>
          <p className="muted" style={{ margin: 0, fontSize: '0.84rem' }} dir="ltr">
            {t('آخر تحديث:', 'Last updated:')} 2026-12-27
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container stack-md" style={{ maxWidth: '760px' }}>
          {mode === 'privacy' ? (
            <>
              <p className="muted">
                {t(
                  'يعمل موقع وتطبيق «مَقَام | MAQAM» كنموذج عرض تجريبي تصوري لاستوديو المواقع العقارية السينمائية. تُحفظ طلبات التواصل وحجز الجولات التي ترسلها اختيارياً في قاعدة بيانات Cloud Firestore Enterprise (maqam-db) المستضافة على Google Cloud (منطقة europe-west2).',
                  'MAQAM (web, PWA, and mobile app) operates as a conceptual cinematic real estate showcase. Contact inquiries and tour requests you voluntarily submit are stored in Cloud Firestore Enterprise (maqam-db) hosted on Google Cloud (europe-west2).'
                )}
              </p>
              <p className="muted">
                {t(
                  'تُحفظ تفضيلات اللغة والمفضلة وقائمة المقارنة محلياً على جهازك (localStorage). عند اختيارك تسجيل الدخول عبر Google (Firebase Auth) لمزامنة المفضلة، تُحفظ قائمة الوحدات المحفوظة فقط ضمن مستند خاص بك محمي بقواعد الأمان.',
                  'Language preferences, favorites, and comparison shortlists are stored locally on your device (localStorage). If you opt in to Google Sign-In (Firebase Auth) to sync favorites, only your shortlist codes are saved in your owner-only Firestore document.'
                )}
              </p>
              <p className="muted">
                {t(
                  'لا يبيع هذا المشروع أي بيانات لأطراف خارجية، ولا يحتوي على أدوات تتبع إعلانية، ولا يطلب صلاحيات الموقع الجغرافي أو الكاميرا أو جهات الاتصال. تقتصر صلاحيات تطبيق Android على الاتصال بالإنترنت وحالة الشبكة فقط.',
                  'MAQAM does not sell user data, contains zero third-party ad trackers, and requests no location, camera, or contacts permissions. The Android app requests only INTERNET and ACCESS_NETWORK_STATE.'
                )}
              </p>
              <p className="muted">
                {t(
                  'يُوصى بعدم إدخال معلومات مالية أو مستندات شخصية حساسة أثناء اختبار النماذج. لطلب حذف أي بيانات اختبار أرسلتها، تواصل معنا عبر واتساب (+967 776 776 381) أو إنستغرام (@u0ttl).',
                  'Please avoid submitting sensitive personal or financial information when testing forms. To request deletion of any test submission, contact us via WhatsApp (+967 776 776 381) or Instagram (@u0ttl).'
                )}
              </p>
            </>
          ) : (
            <>
              <p className="muted">
                {t(
                  'جميع المشاريع، والوحدات، والأسعار، والمساحات، والمخططات، والصور المعروضة في هذا الموقع والتطبيق هي أصول تصورية تجريبية أُعدّت لعرض قدرات التصميم والتطوير الرقمي ولا تمثل عرض بيع أو تعاقد عقاري ملزم.',
                  'All developments, units, prices, dimensions, plans, and visuals presented across the site and app are fictional conceptual demonstration assets and do not represent a binding real estate offer.'
                )}
              </p>
              <p className="muted">
                {t(
                  'يُمنع فهرسة البيانات التجريبية باعتبارها عقارات حقيقية متاحة للبيع، كما أن لوحة الإدارة مخصصة للمشرف المصرّح عبر Firebase Auth فقط.',
                  'Demo property records carry noindex metadata and must not be represented as live inventory. The Admin CMS is restricted strictly to authorized Firebase Auth administrators.'
                )}
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
};
