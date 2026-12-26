import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { api } from '../api';
import type { Project } from '../types';
import { useApp } from '../context/AppContext';

export const ProjectsPage: React.FC = () => {
  const { lang, t, formatPrice } = useApp();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  useEffect(() => {
    document.title = t('المشاريع | مَقَام', 'Projects | MAQAM');
    api
      .getProjects()
      .then(setProjects)
      .finally(() => setLoading(false));
  }, [lang]);

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-bg">
          <img src="/images/hero-dawn-aerial.webp" alt="" />
        </div>
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner">
          <span className="eyebrow">{t('المحفظة العقارية', 'Portfolio')}</span>
          <h1 className="page-title">{t('مشاريع مَقَام المعمارية', 'MAQAM Architectural Developments')}</h1>
          <p className="muted" style={{ maxWidth: '58ch', margin: 0 }}>
            {t(
              'ثلاث مجموعات سكنية متكاملة تنساب على تضاريس رأس السَّديم وفق لغة معمارية موحدة من الترافرتين والبازلت والبرونز المعتّق.',
              'Three distinct collections woven across the Ras Al-Sadeem headland in a unified language of travertine, basalt, and aged bronze.'
            )}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container stack-lg">
          {loading ? (
            <p className="muted">{t('جاري تحميل المشاريع...', 'Loading projects...')}</p>
          ) : (
            projects.map((p, idx) => (
              <article
                key={p.id}
                className={`split-grid ${idx % 2 === 1 ? 'reverse' : ''}`}
                style={{ paddingBottom: '3.5rem', borderBottom: '1px solid var(--line-dark)' }}
              >
                <Link to={`/projects/${p.slug}`} className="media-frame aspect-16-10">
                  <img src={p.hero_image} alt={lang === 'ar' ? p.name_ar : p.name_en} loading="lazy" />
                </Link>
                <div className="stack-md">
                  <span className="eyebrow">
                    0{idx + 1} · {lang === 'ar' ? p.location_ar : p.location_en}
                  </span>
                  <h2 style={{ fontSize: 'clamp(2rem, 3.4vw, 3rem)' }}>
                    {lang === 'ar' ? p.name_ar : p.name_en}
                  </h2>
                  <p className="muted" style={{ margin: 0 }}>
                    {lang === 'ar' ? p.description_ar : p.description_en}
                  </p>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                      gap: '1rem',
                      paddingBlock: '1rem',
                      borderBlock: '1px solid var(--line-dark)',
                    }}
                  >
                    <div>
                      <span className="muted" style={{ fontSize: '0.74rem', display: 'block' }}>
                        {t('عدد الوحدات', 'Residences')}
                      </span>
                      <strong className="tabular">{p.total_units}</strong>
                    </div>
                    <div>
                      <span className="muted" style={{ fontSize: '0.74rem', display: 'block' }}>
                        {t('التكوين', 'Elevation')}
                      </span>
                      <strong>{lang === 'ar' ? p.floors_label_ar : p.floors_label_en}</strong>
                    </div>
                    <div>
                      <span className="muted" style={{ fontSize: '0.74rem', display: 'block' }}>
                        {t('السعر التصوري من', 'Indicative From')}
                      </span>
                      <strong className="tabular" style={{ color: 'var(--accent-champagne)' }}>
                        {formatPrice(p.starting_price)}
                      </strong>
                    </div>
                  </div>

                  <div className="flex-row">
                    <Link to={`/projects/${p.slug}`} className="btn btn-primary">
                      <span>{t('تفاصيل المشروع', 'Explore Project')}</span>
                      <Arrow size={16} />
                    </Link>
                    <Link to={`/units?project=${p.slug}`} className="btn btn-outline">
                      {t('تصفّح الوحدات', 'Browse Units')}
                    </Link>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </>
  );
};
