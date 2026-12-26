import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { api } from '../api';
import type { Project } from '../types';
import { useApp } from '../context/AppContext';
import { UnitCard } from '../components/UnitCard';

export const ProjectDetailPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { lang, t, formatPrice } = useApp();
  const [project, setProject] = useState<Project | null>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [error, setError] = useState(false);
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  useEffect(() => {
    setError(false);
    setActiveImg(0);
    api
      .getProject(slug)
      .then((p) => {
        setProject(p);
        document.title = `${lang === 'ar' ? p.name_ar : p.name_en} | MAQAM`;
      })
      .catch(() => setError(true));
  }, [slug, lang]);

  if (error) {
    return (
      <section className="section" style={{ paddingTop: '9rem' }}>
        <div className="container stack-md">
          <h1>{t('المشروع غير موجود', 'Project Not Found')}</h1>
          <Link to="/projects" className="btn btn-outline">
            {t('العودة للمشاريع', 'Back to Projects')}
          </Link>
        </div>
      </section>
    );
  }

  if (!project) {
    return (
      <section className="section" style={{ paddingTop: '9rem' }}>
        <div className="container">
          <p className="muted">{t('جاري تحميل بيانات المشروع...', 'Loading project...')}</p>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-bg">
          <img src={project.hero_image} alt="" />
        </div>
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner stack-sm">
          <span className="eyebrow">{lang === 'ar' ? project.location_ar : project.location_en}</span>
          <h1 className="page-title">{lang === 'ar' ? project.name_ar : project.name_en}</h1>
          <p className="muted" style={{ maxWidth: '58ch', margin: 0, fontSize: '1.1rem' }}>
            {lang === 'ar' ? project.tagline_ar : project.tagline_en}
          </p>
        </div>
      </section>

      <section className="section hairline-b">
        <div className="container stack-md">
          <div className="media-frame aspect-16-9">
            <img
              src={project.gallery[activeImg] || project.hero_image}
              alt={lang === 'ar' ? project.name_ar : project.name_en}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
            {project.gallery.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setActiveImg(i)}
                style={{
                  padding: 0,
                  border: activeImg === i ? '1.5px solid var(--accent-champagne)' : '1px solid var(--line-dark)',
                  borderRadius: '2px',
                  overflow: 'hidden',
                  width: '132px',
                  height: '78px',
                  flexShrink: 0,
                  opacity: activeImg === i ? 1 : 0.65,
                  background: 'none',
                }}
              >
                <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-basalt hairline-b">
        <div className="container split-grid">
          <div className="stack-md">
            <span className="eyebrow">{t('الرؤية المعمارية', 'Architectural Brief')}</span>
            <p style={{ fontSize: '1.08rem', margin: 0 }}>
              {lang === 'ar' ? project.description_ar : project.description_en}
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }} className="stack-sm">
              {project.highlights.map((h, i) => (
                <li key={i} style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
                  <Check size={16} color="#B8935A" />
                  <span>{lang === 'ar' ? h.ar : h.en}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            style={{
              padding: '2rem',
              border: '1px solid var(--line-dark)',
              background: 'var(--bg-obsidian)',
              borderRadius: '2px',
            }}
            className="stack-sm"
          >
            <div className="flex-between hairline-b" style={{ paddingBottom: '0.85rem' }}>
              <span className="muted">{t('الطراز المعماري', 'Architecture')}</span>
              <strong>{lang === 'ar' ? project.architecture_style_ar : project.architecture_style_en}</strong>
            </div>
            <div className="flex-between hairline-b" style={{ paddingBottom: '0.85rem' }}>
              <span className="muted">{t('الارتفاعات', 'Levels')}</span>
              <strong>{lang === 'ar' ? project.floors_label_ar : project.floors_label_en}</strong>
            </div>
            <div className="flex-between hairline-b" style={{ paddingBottom: '0.85rem' }}>
              <span className="muted">{t('إجمالي الوحدات', 'Total Units')}</span>
              <strong className="tabular">{project.total_units}</strong>
            </div>
            <div className="flex-between hairline-b" style={{ paddingBottom: '0.85rem' }}>
              <span className="muted">{t('موعد التسليم التصوري', 'Conceptual Completion')}</span>
              <strong>{project.completion_year}</strong>
            </div>
            <div className="flex-between" style={{ paddingBottom: '0.5rem' }}>
              <span className="muted">{t('الأسعار التصورية تبدأ من', 'Indicative Starting')}</span>
              <strong className="tabular" style={{ color: 'var(--accent-champagne)', fontSize: '1.15rem' }}>
                {formatPrice(project.starting_price)}
              </strong>
            </div>
            <Link to={`/book-tour?project=${project.slug}`} className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
              <span>{t('احجز جولة في المشروع', 'Schedule Project Viewing')}</span>
              <Arrow size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="flex-between mb-4">
            <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.75rem)' }}>
              {t('الوحدات المتاحة ضمن المشروع', 'Residences in This Collection')}
            </h2>
            <Link to="/units" className="link-editorial">
              {t('عرض جميع وحدات مَقَام', 'View All MAQAM Units')}
            </Link>
          </div>
          <div className="units-grid">
            {(project.units || []).map((u) => (
              <UnitCard key={u.id} unit={{ ...u, project_name_ar: project.name_ar, project_name_en: project.name_en }} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
