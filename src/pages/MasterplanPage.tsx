import React, { Suspense, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Map } from 'lucide-react';
import { api } from '../api';
import type { Project, Unit } from '../types';
import { useApp } from '../context/AppContext';
import { statusLabel } from '../components/UnitCard';
import { ErrorBoundary } from '../components/ErrorBoundary';

const LazyMaqam3D = React.lazy(() =>
  import('../components/Maqam3DScene').then((m) => ({ default: m.Maqam3DScene }))
);

// Pixel-calibrated coordinates directly atop each building volume in hero-dawn-aerial.webp
const AERIAL_PINS: Record<string, { x: number; y: number }> = {
  'cliff-pavilions': { x: 37, y: 63 },
  'light-terraces': { x: 56, y: 49 },
  'panorama-crown': { x: 78, y: 55 },
};

export const MasterplanPage: React.FC = () => {
  const { lang, t, formatPrice } = useApp();
  const [projects, setProjects] = useState<Project[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [selectedSlug, setSelectedSlug] = useState<string>('cliff-pavilions');
  const [mode, setMode] = useState<'aerial' | 'maquette'>('aerial');

  useEffect(() => {
    document.title = t('المخطط العام | مَقَام', 'Masterplan | MAQAM');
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
          <span className="eyebrow">{t('شبه جزيرة رأس السَّديم', 'Ras Al-Sadeem Peninsula')}</span>
          <h1 className="page-title">{t('المخطط العام التفاعلي', 'Interactive Masterplan')}</h1>
          <p className="muted" style={{ maxWidth: '58ch', margin: 0 }}>
            {t(
              'استعرض تموضع المجموعات السكنية الثلاث على المنحدر البازلتي عبر الخريطة الجوية المصوّرة أو وضع المجسم الكتلي التفاعلي.',
              'Explore the placement of all three collections across the basalt headland via the aerial site map or interactive architectural study maquette.'
            )}
          </p>
        </div>
      </section>

      <section className="section hairline-b">
        <div className="container stack-md">
          <div className="flex-between">
            <div className="interior-tabs" style={{ marginBottom: 0, borderBottom: 0, paddingBottom: 0 }}>
              <button
                type="button"
                className={`interior-tab ${mode === 'aerial' ? 'active' : ''}`}
                onClick={() => setMode('aerial')}
                id="btn-mode-aerial"
              >
                <Map size={15} />
                <span>{t('الخريطة الجوية المصوّرة', 'Aerial Site Map')}</span>
              </button>
              <button
                type="button"
                className={`interior-tab ${mode === 'maquette' ? 'active' : ''}`}
                onClick={() => setMode('maquette')}
                id="btn-mode-maquette"
              >
                <Box size={15} />
                <span>{t('المجسم الكتلي ثلاثي الأبعاد', '3D Study Maquette')}</span>
              </button>
            </div>

            <div className="flex-row" style={{ gap: '1.25rem' }}>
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

          {mode === 'aerial' ? (
            <div style={{ position: 'relative', borderRadius: '2px', overflow: 'hidden', border: '1px solid var(--line-dark)' }}>
              <img
                src="/images/hero-dawn-aerial.webp"
                alt={t('صورة جوية للمخطط العام لمجمع مَقَام', 'Aerial orientation map of MAQAM')}
                style={{ width: '100%', aspectRatio: '16/9', maxHeight: '70vh', objectFit: 'cover', display: 'block' }}
              />
              {projects.map((p, idx) => {
                const coords = AERIAL_PINS[p.slug] || { x: p.masterplan_x, y: p.masterplan_y };
                const active = selectedSlug === p.slug;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`hotspot-pin ${active ? 'active' : ''}`}
                    style={{
                      left: `${coords.x}%`,
                      top: `${coords.y}%`,
                      width: 'auto',
                      height: '36px',
                      paddingInline: '0.85rem',
                      borderRadius: '99px',
                      whiteSpace: 'nowrap',
                      gap: '0.45rem',
                    }}
                    onClick={() => setSelectedSlug(p.slug)}
                  >
                    <span>0{idx + 1}</span>
                    <span style={{ fontSize: '0.78rem' }}>{lang === 'ar' ? p.name_ar : p.name_en}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <ErrorBoundary
              fallback={
                <div style={{ border: '1px solid var(--line-dark)', padding: '2rem', textAlign: 'center' }}>
                  <p className="muted">{t('تعذر عرض المجسم التفاعلي على هذا الجهاز — يمكنك متابعة الاستكشاف عبر الخريطة الجوية.', '3D maquette unavailable on this device — switch back to the aerial site map.')}</p>
                </div>
              }
            >
              <Suspense
                fallback={
                  <div className="viewer-3d-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span className="muted">{t('جاري تحميل المجسم الكتلي...', 'Loading study maquette...')}</span>
                  </div>
                }
              >
                <LazyMaqam3D initialTime="sunset" onSelectZone={(slug) => setSelectedSlug(slug)} />
              </Suspense>
            </ErrorBoundary>
          )}
        </div>
      </section>

      <section className="section section-basalt">
        <div className="container stack-md">
          {activeProject && (
            <>
              <div className="flex-between">
                <div>
                  <span className="eyebrow">{t('المنطقة المختارة', 'Selected Zone')}</span>
                  <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', marginTop: '0.25rem' }}>
                    {lang === 'ar' ? activeProject.name_ar : activeProject.name_en}
                  </h2>
                </div>
                <Link to={`/projects/${activeProject.slug}`} className="btn btn-outline btn-sm">
                  {t('استعرض تفاصيل المشروع', 'View Collection')}
                </Link>
              </div>

              <div className="table-wrap">
                <table className="editorial-table">
                  <thead>
                    <tr>
                      <th>{t('الرمز', 'Code')}</th>
                      <th>{t('الوحدة', 'Residence')}</th>
                      <th>{t('المساحة', 'Area')}</th>
                      <th>{t('الحالة', 'Status')}</th>
                      <th>{t('السعر', 'Price')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projectUnits.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <Link to={`/units/${u.code}`} style={{ color: 'var(--accent-champagne)' }}>
                            {u.code}
                          </Link>
                        </td>
                        <td>
                          <Link to={`/units/${u.code}`}>{lang === 'ar' ? u.title_ar : u.title_en}</Link>
                        </td>
                        <td>
                          {u.area_sqm} {t('م²', 'm²')}
                        </td>
                        <td>
                          <span className={`status-label status-${u.status}`}>
                            <span className="status-dot" />
                            {statusLabel(u.status, lang)}
                          </span>
                        </td>
                        <td>{formatPrice(u.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
};
