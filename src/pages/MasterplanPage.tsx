import React, { Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import type { Project, Unit } from '../types';
import { useApp } from '../context/AppContext';
import { statusLabel } from '../components/UnitCard';

const LazyMaqam3D = React.lazy(() =>
  import('../components/Maqam3DScene').then((m) => ({ default: m.Maqam3DScene }))
);

export const MasterplanPage: React.FC = () => {
  const { lang, t, formatPrice } = useApp();
  const [projects, setProjects] = useState<Project[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('cliff-pavilions');

  useEffect(() => {
    document.title = t('المخطط العام التفاعلي | مَقَام', 'Interactive Masterplan | MAQAM');
    Promise.all([api.getProjects(), api.getUnits()])
      .then(([p, u]) => {
        setProjects(p);
        setUnits(u);
      })
      .catch(() => {});
  }, [lang]);

  const activeProject = projects.find((p) => p.slug === selectedSlug) || projects[0];
  const projectUnits = units.filter((u) => u.project_slug === activeProject?.slug);

  const availableCount = units.filter((u) => u.status === 'available').length;
  const reservedCount = units.filter((u) => u.status === 'reserved').length;
  const soldCount = units.filter((u) => u.status === 'sold').length;

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-bg">
          <img src="/images/hero-dawn-aerial.webp" alt="" />
        </div>
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner stack-xs">
          <span className="eyebrow">{t('شبه جزيرة رأس السَّديم (تصوري)', 'Ras Al-Sadeem Peninsula (Conceptual)')}</span>
          <h1 className="page-title">{t('المخطط العام التفاعلي ثلاثي الأبعاد', 'Interactive 3D Masterplan')}</h1>
          <p className="muted" style={{ maxWidth: '60ch', margin: 0 }}>
            {t(
              'استكشف تموضع المباني الثلاثة على المنحدر البازلتي، وبدّل إضاءة اليوم، ثم راجع حالة التوفر المباشرة لكل وحدة من قاعدة البيانات.',
              'Inspect the three developments across the volcanic headland, shift daylight, and review live unit availability pulled from SQLite.'
            )}
          </p>
        </div>
      </section>

      <section className="section hairline-b">
        <div className="container stack-md">
          <Suspense
            fallback={
              <div className="viewer-3d-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span className="muted">{t('جاري تحميل المخطط ثلاثي الأبعاد...', 'Loading 3D masterplan...')}</span>
              </div>
            }
          >
            <LazyMaqam3D initialTime="dawn" onSelectZone={(slug) => setSelectedSlug(slug)} />
          </Suspense>

          <div className="flex-row" style={{ gap: '1.5rem', justifyContent: 'center', paddingTop: '0.5rem' }}>
            <span className="status-label status-available">
              <span className="status-dot" />
              {t(`متاحة: ${availableCount}`, `Available: ${availableCount}`)}
            </span>
            <span className="status-label status-reserved">
              <span className="status-dot" />
              {t(`محجوزة: ${reservedCount}`, `Reserved: ${reservedCount}`)}
            </span>
            <span className="status-label status-sold">
              <span className="status-dot" />
              {t(`مباعة: ${soldCount}`, `Sold: ${soldCount}`)}
            </span>
          </div>
        </div>
      </section>

      <section className="section section-basalt">
        <div className="container split-grid">
          {/* Interactive Aerial Site Map */}
          <div className="stack-sm">
            <span className="eyebrow">{t('خريطة التموضع الجوي', 'Aerial Site Orientation')}</span>
            <div style={{ position: 'relative', borderRadius: '2px', overflow: 'hidden', border: '1px solid var(--line-dark)' }}>
              <img
                src="/images/hero-dawn-aerial.webp"
                alt={t('صورة جوية للمخطط العام التصوري', 'Aerial view of the conceptual masterplan')}
                style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block' }}
              />
              {projects.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  className={`hotspot-pin ${selectedSlug === p.slug ? 'active' : ''}`}
                  style={{ left: `${p.masterplan_x}%`, top: `${p.masterplan_y}%`, width: 'auto', paddingInline: '0.75rem', borderRadius: '99px' }}
                  onClick={() => setSelectedSlug(p.slug)}
                >
                  <span className="tabular" style={{ marginInlineEnd: '0.35rem' }}>0{idx + 1}</span>
                  <span style={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                    {lang === 'ar' ? p.name_ar : p.name_en}
                  </span>
                </button>
              ))}
            </div>
            <p className="muted" style={{ fontSize: '0.82rem', margin: 0 }}>
              {t(
                'ملاحظة: المواقع والمسافات في المخطط العام تصورية لغرض العرض المعماري.',
                'Note: Masterplan positions and boundaries are conceptual demonstration data.'
              )}
            </p>
          </div>

          {/* Linked Live Units Table */}
          <div className="stack-md">
            {activeProject && (
              <>
                <div className="flex-between">
                  <div>
                    <span className="eyebrow">{t('المنطقة المختارة', 'Selected Zone')}</span>
                    <h2 style={{ fontSize: '2rem', marginTop: '0.25rem' }}>
                      {lang === 'ar' ? activeProject.name_ar : activeProject.name_en}
                    </h2>
                  </div>
                  <Link to={`/projects/${activeProject.slug}`} className="btn btn-outline btn-sm">
                    {t('صفحة المشروع', 'Project Page')}
                  </Link>
                </div>

                <div className="table-wrap">
                  <table className="editorial-table" style={{ minWidth: '420px' }}>
                    <thead>
                      <tr>
                        <th>{t('الرمز', 'Code')}</th>
                        <th>{t('الوحدة', 'Residence')}</th>
                        <th>{t('المساحة', 'Area')}</th>
                        <th>{t('الحالة', 'Status')}</th>
                        <th>{t('السعر التصوري', 'Indicative')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projectUnits.map((u) => (
                        <tr key={u.id}>
                          <td className="tabular">
                            <Link to={`/units/${u.code}`} style={{ color: 'var(--accent-champagne)' }}>
                              {u.code}
                            </Link>
                          </td>
                          <td>
                            <Link to={`/units/${u.code}`}>{lang === 'ar' ? u.title_ar : u.title_en}</Link>
                          </td>
                          <td className="tabular">{u.area_sqm} m²</td>
                          <td>
                            <span className={`status-label status-${u.status}`}>
                              <span className="status-dot" />
                              {statusLabel(u.status, lang)}
                            </span>
                          </td>
                          <td className="tabular">{formatPrice(u.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
