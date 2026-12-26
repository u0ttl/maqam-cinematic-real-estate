import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { api } from '../api';
import type { Project, Unit } from '../types';
import { useApp } from '../context/AppContext';
import { UnitCard } from '../components/UnitCard';
import { Flip, prefersReducedMotion } from '../lib/motion';

export const UnitsPage: React.FC = () => {
  const { lang, t } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState<Project[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const gridRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [project, setProject] = useState(searchParams.get('project') || 'all');
  const [type, setType] = useState(searchParams.get('type') || 'all');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');
  const [bedrooms, setBedrooms] = useState(searchParams.get('bedrooms') || '0');
  const [sort, setSort] = useState(searchParams.get('sort') || 'price_asc');

  useEffect(() => {
    document.title = t('استكشاف الوحدات | مَقَام', 'Explore Residences | MAQAM');
    api.getProjects().then(setProjects).catch(() => {});
  }, [lang]);

  useEffect(() => {
    if (gridRef.current && !prefersReducedMotion()) {
      flipStateRef.current = Flip.getState(gridRef.current.querySelectorAll('.unit-flip-item'));
    }
    setLoading(true);
    setError('');
    const params: Record<string, string | number | undefined> = {
      q: q.trim() || undefined,
      project,
      type,
      status,
      bedrooms: Number(bedrooms) > 0 ? Number(bedrooms) : undefined,
      sort,
    };
    api
      .getUnits(params)
      .then(setUnits)
      .catch((e) => setError(e instanceof Error ? e.message : 'Error'))
      .finally(() => setLoading(false));
  }, [q, project, type, status, bedrooms, sort]);

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state || !gridRef.current || prefersReducedMotion()) return;
    flipStateRef.current = null;
    Flip.from(state, {
      duration: 0.48,
      ease: 'power2.out',
      stagger: 0.025,
      scale: true,
      prune: true,
      onEnter: (els) => els.forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280 })),
    });
  }, [units]);

  const resetFilters = () => {
    setQ('');
    setProject('all');
    setType('all');
    setStatus('all');
    setBedrooms('0');
    setSort('price_asc');
    setSearchParams({});
  };

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-bg">
          <img src="/images/ext-light-terraces.webp" alt="" />
        </div>
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner">
          <span className="eyebrow">{t('السجل العقاري التصوري', 'Conceptual Inventory')}</span>
          <h1 className="page-title">{t('استكشف المساكن والوحدات', 'Explore Residences')}</h1>
          <p className="muted" style={{ maxWidth: '58ch', margin: 0 }}>
            {t(
              'ابحث وصفّ الوحدات مباشرة من قاعدة البيانات حسب المشروع أو النوع أو عدد الغرف أو حالة التوفر، وقارن حتى ثلاث وحدات جنباً إلى جنب.',
              'Filter live from SQLite by collection, typology, bedrooms, or availability status, and compare up to three residences side by side.'
            )}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="filter-bar" role="search" aria-label={t('تصفية الوحدات', 'Filter units')}>
            <div className="field">
              <label htmlFor="u-search">{t('بحث بالاسم أو الرمز', 'Search name or code')}</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="u-search"
                  className="input"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={t('مثال: CP-01 أو بنتهاوس...', 'e.g. CP-01 or penthouse...')}
                  style={{ paddingInlineStart: '2.4rem' }}
                />
                <Search
                  size={16}
                  style={{
                    position: 'absolute',
                    insetInlineStart: '0.85rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--ink-light-muted)',
                  }}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="u-project">{t('المشروع', 'Collection')}</label>
              <select id="u-project" className="select" value={project} onChange={(e) => setProject(e.target.value)}>
                <option value="all">{t('الكل', 'All')}</option>
                {projects.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {lang === 'ar' ? p.name_ar : p.name_en}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="u-type">{t('النوع', 'Type')}</label>
              <select id="u-type" className="select" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="all">{t('الكل', 'All')}</option>
                <option value="villa">{t('فيلا جرفية', 'Villa')}</option>
                <option value="residence">{t('مسكن متدرج', 'Residence')}</option>
                <option value="penthouse">{t('بنتهاوس', 'Penthouse')}</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="u-status">{t('التوفر', 'Status')}</label>
              <select id="u-status" className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">{t('الكل', 'All')}</option>
                <option value="available">{t('متاحة', 'Available')}</option>
                <option value="reserved">{t('محجوزة', 'Reserved')}</option>
                <option value="sold">{t('مباعة', 'Sold')}</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="u-sort">{t('الترتيب', 'Sort')}</label>
              <select id="u-sort" className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="price_asc">{t('السعر: الأقل أولاً', 'Price: Low to High')}</option>
                <option value="price_desc">{t('السعر: الأعلى أولاً', 'Price: High to Low')}</option>
                <option value="area_desc">{t('المساحة: الأكبر أولاً', 'Area: Largest')}</option>
                <option value="bedrooms_desc">{t('الغرف: الأكثر أولاً', 'Bedrooms: Most')}</option>
              </select>
            </div>

            <button type="button" className="btn btn-outline" onClick={resetFilters} title={t('إعادة الضبط', 'Reset')}>
              <RotateCcw size={15} />
              <span>{t('مسح', 'Reset')}</span>
            </button>
          </div>

          <div className="flex-between mb-3">
            <span className="muted" style={{ fontSize: '0.9rem' }}>
              {t(`النتائج المطابقة: ${units.length} وحدة`, `Showing ${units.length} residences`)}
            </span>
            <div className="flex-row" style={{ gap: '0.4rem' }}>
              {[0, 2, 3, 4, 5].map((br) => (
                <button
                  key={br}
                  type="button"
                  className={`viewer-btn ${Number(bedrooms) === br ? 'active' : ''}`}
                  style={{ border: '1px solid var(--line-dark)' }}
                  onClick={() => setBedrooms(String(br))}
                >
                  {br === 0 ? t('كل الغرف', 'Any BR') : `${br}+ ${t('غرف', 'BR')}`}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="alert-error mb-3">{error}</div>}

          {loading ? (
            <p className="muted">{t('جاري البحث في السجل...', 'Loading inventory...')}</p>
          ) : units.length === 0 ? (
            <div style={{ padding: '4rem 2rem', textAlign: 'center', border: '1px solid var(--line-dark)' }}>
              <h3 style={{ fontSize: '1.6rem' }}>{t('لا توجد وحدات مطابقة', 'No matching residences')}</h3>
              <p className="muted">{t('جرّب تعديل خيارات البحث أو إزالة الفلاتر.', 'Try broadening your search criteria.')}</p>
              <button type="button" className="btn btn-outline mt-2" onClick={resetFilters}>
                {t('عرض جميع الوحدات', 'Show All Residences')}
              </button>
            </div>
          ) : (
            <div className="units-grid" ref={gridRef}>
              {units.map((u) => (
                <div key={u.code} className="unit-flip-item" data-flip-id={u.code}>
                  <UnitCard unit={u} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};
