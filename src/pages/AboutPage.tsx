import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { lang, t } = useApp();

  useEffect(() => {
    document.title = t('عن مَقَام | الرؤية المعمارية', 'About MAQAM | Studio Ethos');
  }, [lang]);

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-bg">
          <img src="/images/ext-cliff-profile.webp" alt="" />
        </div>
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner stack-xs">
          <span className="eyebrow">{t('عن المشروع والاستوديو', 'Manifesto')}</span>
          <h1 className="page-title">{t('العمارة كإطار للضوء والصمت', 'Architecture as a Frame for Light')}</h1>
        </div>
      </section>

      <section className="section hairline-b">
        <div className="container split-grid">
          <div className="stack-md">
            <h2 style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.8rem)' }}>
              {t('لماذا أُسّس نموذج مَقَام؟', 'Why MAQAM Was Created')}
            </h2>
            <p className="muted" style={{ margin: 0 }}>
              {t(
                'صُمّم «مَقَام» بوصفه نموذجاً تجارياً متكاملاً يوضح كيف يمكن لاستوديو رقمي متخصص أن يحوّل أي مشروع عقاري فاخر إلى فيلم معماري تفاعلي يجمع بين الهوية الفنية الصارمة، والمحتوى البصري المتجانس، والتجربة ثلاثية الأبعاد الخفيفة، والوظائف التجارية الحقيقية.',
                'MAQAM is a flagship conceptual showcase demonstrating how a cinematic real estate studio unites art direction, cohesive architectural imagery, interactive 3D exploration, and full-stack commercial workflows in one calm editorial product.'
              )}
            </p>
            <div className="concept-notice">
              {t(
                'إفصاح واضح: هذا الموقع مشروع تجريبي تصوري؛ لا يمثل شركة تطوير عقاري قائمة ولا يروّج لوحدات حقيقية للبيع، ولا يحتوي على جوائز أو شهادات عملاء وهمية.',
                'Transparency Notice: This is a conceptual studio demonstration. It does not represent an active developer, real inventory for sale, or fabricated awards/testimonials.'
              )}
            </div>
          </div>

          <div className="media-frame aspect-4-3">
            <img src="/images/mat-travertine-detail.webp" alt={t('تفاصيل ترافرتين روماني', 'Honed Roman travertine detail')} />
          </div>
        </div>
      </section>

      <section className="section section-basalt">
        <div className="container stack-lg">
          <h2 style={{ fontSize: 'clamp(1.85rem, 3vw, 2.75rem)' }}>
            {t('ثلاث ركائز توجه كل قرار تصميمي', 'Three Principles Behind Every Pixel')}
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2rem' }}>
            {[
              {
                n: '01',
                tAr: 'وحدة اللغة المعمارية',
                tEn: 'Architectural Continuity',
                dAr: 'كل صورة خارجية وداخلية ومجسم ثلاثي الأبعاد يلتزم بمرجع بصري واحد (الترافرتين، البازلت، البرونز المعتّق، والبلوط المدخّن).',
                dEn: 'Every exterior, interior, and 3D volume adheres to one Visual Bible across materials, massing, and lighting.',
              },
              {
                n: '02',
                tAr: 'انضباط الإيقاع والأداء',
                tEn: 'Restrained Motion & Speed',
                dAr: 'الحركة تخدم القصة فقط. تأجيل تحميل Three.js، صور WebP متجاوبة، احترام prefers-reduced-motion، وبديل فوتوغرافي كامل.',
                dEn: 'Dynamic imports for Three.js, responsive WebP imagery, reduced-motion support, and clean WebGL fallbacks.',
              },
              {
                n: '03',
                tAr: 'وظائف تجارية فعلية',
                tEn: 'Real Full-Stack Utility',
                dAr: 'بحث وفلاتر متصلة بـ SQLite، مقارنة وحدات، حفظ مفضلة، طلبات جولات محفوظة، ولوحة إدارة محمية بمصادقة حقيقية.',
                dEn: 'SQLite-backed search/filters, unit comparison, favorites, live booking persistence, and an authenticated CMS.',
              },
            ].map((item) => (
              <div key={item.n} style={{ borderTop: '1px solid var(--accent-bronze)', paddingTop: '1.25rem' }} className="stack-xs">
                <span className="tabular" style={{ color: 'var(--accent-champagne)', fontSize: '0.84rem' }}>{item.n}</span>
                <h3 style={{ fontSize: '1.45rem' }}>{lang === 'ar' ? item.tAr : item.tEn}</h3>
                <p className="muted" style={{ margin: 0, fontSize: '0.92rem' }}>{lang === 'ar' ? item.dAr : item.dEn}</p>
              </div>
            ))}
          </div>

          <div>
            <Link to="/contact" className="btn btn-primary">
              {t('تواصل مع الاستوديو', 'Speak with the Studio')}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
