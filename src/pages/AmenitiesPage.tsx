import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import type { Amenity } from '../types';
import { useApp } from '../context/AppContext';

export const AmenitiesPage: React.FC = () => {
  const { lang, t } = useApp();
  const [items, setItems] = useState<Amenity[]>([]);

  useEffect(() => {
    document.title = t('المرافق ونمط الحياة | مَقَام', 'Amenities & Lifestyle | MAQAM');
    api.getAmenities().then(setItems).catch(() => {});
  }, [lang]);

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-bg">
          <img src="/images/ext-pool-noon.webp" alt="" />
        </div>
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner stack-xs">
          <span className="eyebrow">{t('نمط الحياة', 'Lifestyle')}</span>
          <h1 className="page-title">{t('مرافق صُمّمت للهدوء لا للازدحام', 'Amenities Shaped for Stillness')}</h1>
          <p className="muted" style={{ maxWidth: '58ch', margin: 0 }}>
            {t(
              'مساحات مشتركة محدودة السكان تستلهم نفس لغة الترافرتين والبازلت والماء الساكن في كل زاوية من شبه الجزيرة.',
              'Low-density resident spaces crafted from the exact same honed travertine, basalt, and mirror water palette.'
            )}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container stack-lg">
          {items.map((a, i) => (
            <article
              key={a.id}
              className={`split-grid ${i % 2 === 1 ? 'reverse' : ''}`}
              style={{ paddingBottom: '3.25rem', borderBottom: '1px solid var(--line-dark)' }}
            >
              <div className="media-frame aspect-4-3">
                <img src={a.image} alt={lang === 'ar' ? a.title_ar : a.title_en} loading="lazy" />
              </div>
              <div className="stack-md">
                <span className="eyebrow">
                  0{i + 1} · {lang === 'ar' ? a.category_ar : a.category_en}
                </span>
                <h2 style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.8rem)' }}>
                  {lang === 'ar' ? a.title_ar : a.title_en}
                </h2>
                <p className="muted" style={{ margin: 0 }}>
                  {lang === 'ar' ? a.description_ar : a.description_en}
                </p>
                <div className="hairline-t" style={{ paddingTop: '0.85rem', fontSize: '0.88rem', color: 'var(--accent-champagne)' }}>
                  {t('ساعات التشغيل التصورية:', 'Conceptual Hours:')} {lang === 'ar' ? a.hours_ar : a.hours_en}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section section-travertine">
        <div className="container flex-between">
          <div>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.2vw, 2.75rem)', color: 'var(--ink-dark)' }}>
              {t('اكتشف الوحدات الأقرب إلى المرافق', 'Explore Residences Beside the Spa & Pool')}
            </h2>
          </div>
          <Link to="/units" className="btn btn-outline-dark">
            {t('استعراض الوحدات', 'Browse Residences')}
          </Link>
        </div>
      </section>
    </>
  );
};
