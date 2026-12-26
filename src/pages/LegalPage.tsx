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
        </div>
      </section>

      <section className="section">
        <div className="container stack-md" style={{ maxWidth: '760px' }}>
          {mode === 'privacy' ? (
            <>
              <p className="muted">
                {t(
                  'يعمل موقع «مَقَام | MAQAM» كنموذج عرض تجريبي محلي/سحابي لاستوديو المواقع العقارية السينمائية. تُحفظ بيانات النماذج التي تُدخلها أثناء التجربة (مثل الاستفسارات وطلبات الجولات) في قاعدة بيانات SQLite الخاصة بالنسخة فقط، وتُحفظ المفضلة وقائمة المقارنة محلياً في متصفحك (localStorage).',
                  'MAQAM operates strictly as a conceptual showcase demonstration. Submitted inquiry and tour test entries persist solely in the instance SQLite database, while favorites and comparison shortlists are stored locally in your browser via localStorage.'
                )}
              </p>
              <p className="muted">
                {t(
                  'يُوصى بعدم إدخال أي بيانات شخصية أو مالية حقيقية عند اختبار النماذج. لا يشارك هذا المشروع أي بيانات مع أطراف خارجية ولا يحتوي على أدوات تتبع إعلانية.',
                  'Please do not submit real personal or financial information when testing forms. This project includes no third-party ad trackers and sells no data.'
                )}
              </p>
            </>
          ) : (
            <>
              <p className="muted">
                {t(
                  'جميع المشاريع، والوحدات، والأسعار، والمساحات، والمخططات، والصور المعروضة في هذا الموقع هي أصول تصورية تجريبية أُعدّت لعرض قدرات التصميم والتطوير الرقمي ولا تمثل عرض بيع أو تعاقد عقاري ملزم.',
                  'All developments, units, prices, dimensions, plans, and visuals presented on this site are fictional conceptual demonstration assets and do not represent a binding real estate offer.'
                )}
              </p>
              <p className="muted">
                {t(
                  'يُمنع فهرسة البيانات التجريبية باعتبارها عقارات حقيقية متاحة للبيع، كما أن لوحة الإدارة مخصصة للتجربة المصرح بها فقط.',
                  'Demo property records carry noindex metadata and must not be represented as live inventory.'
                )}
              </p>
            </>
          )}
        </div>
      </section>
    </>
  );
};
