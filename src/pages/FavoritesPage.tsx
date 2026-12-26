import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { api } from '../api';
import type { Unit } from '../types';
import { useApp } from '../context/AppContext';
import { UnitCard, statusLabel, unitTypeLabel } from '../components/UnitCard';

export const FavoritesPage: React.FC = () => {
  const { lang, t, favorites, compareList, clearCompare, formatPrice } = useApp();
  const [allUnits, setAllUnits] = useState<Unit[]>([]);

  useEffect(() => {
    document.title = t('المفضلة والمقارنة | مَقَام', 'Favorites & Compare | MAQAM');
    api.getUnits().then(setAllUnits).catch(() => {});
  }, [lang]);

  const savedUnits = allUnits.filter((u) => favorites.includes(u.code));
  const comparedUnits = allUnits.filter((u) => compareList.includes(u.code));

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner stack-xs">
          <span className="eyebrow">{t('اختياراتك المحفوظة', 'Shortlist')}</span>
          <h1 className="page-title">{t('المفضلة ومقارنة الوحدات', 'Saved Favorites & Comparison')}</h1>
        </div>
      </section>

      <section className="section hairline-b">
        <div className="container stack-md">
          <div className="flex-between">
            <h2 style={{ fontSize: '1.9rem' }}>{t(`المفضلة (${savedUnits.length})`, `Saved Units (${savedUnits.length})`)}</h2>
            <Link to="/units" className="btn btn-outline btn-sm">
              {t('تصفح المزيد من الوحدات', 'Browse More Units')}
            </Link>
          </div>

          {savedUnits.length === 0 ? (
            <div style={{ padding: '3rem', border: '1px solid var(--line-dark)', textAlign: 'center' }}>
              <p className="muted" style={{ margin: '0 0 1rem' }}>
                {t('لم تقم بحفظ أي وحدة بعد. اضغط على رمز القلب في أي وحدة لحفظها هنا.', 'No units saved yet. Tap the heart icon on any residence to shortlist it here.')}
              </p>
              <Link to="/units" className="btn btn-primary btn-sm">
                {t('استكشاف الوحدات', 'Explore Residences')}
              </Link>
            </div>
          ) : (
            <div className="units-grid">
              {savedUnits.map((u) => (
                <UnitCard key={u.id} unit={u} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-basalt" id="compare">
        <div className="container stack-md">
          <div className="flex-between">
            <h2 style={{ fontSize: '1.9rem' }}>
              {t(`جدول المقارنة (${comparedUnits.length}/3)`, `Comparison Matrix (${comparedUnits.length}/3)`)}
            </h2>
            {comparedUnits.length > 0 && (
              <button type="button" className="btn btn-outline btn-sm" onClick={clearCompare}>
                <Trash2 size={14} />
                <span>{t('مسح المقارنة', 'Clear Compare')}</span>
              </button>
            )}
          </div>

          {comparedUnits.length === 0 ? (
            <p className="muted">
              {t('أضف حتى ثلاث وحدات عبر أيقونة الميزان لمقارنة المساحات والأسعار والتوجيهات.', 'Add up to 3 residences using the scale icon to compare specs side by side.')}
            </p>
          ) : (
            <div className="table-wrap">
              <table className="editorial-table">
                <thead>
                  <tr>
                    <th>{t('المعيار', 'Metric')}</th>
                    {comparedUnits.map((u) => (
                      <th key={u.code}>
                        <Link to={`/units/${u.code}`} style={{ color: 'var(--ink-light)' }}>
                          {u.code} · {lang === 'ar' ? u.title_ar : u.title_en}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="muted">{t('المشروع', 'Collection')}</td>
                    {comparedUnits.map((u) => (
                      <td key={u.code}>{lang === 'ar' ? u.project_name_ar : u.project_name_en}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="muted">{t('النوع', 'Type')}</td>
                    {comparedUnits.map((u) => (
                      <td key={u.code}>{unitTypeLabel(u.type, lang)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="muted">{t('الحالة', 'Status')}</td>
                    {comparedUnits.map((u) => (
                      <td key={u.code}>
                        <span className={`status-label status-${u.status}`}>
                          <span className="status-dot" />
                          {statusLabel(u.status, lang)}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="muted">{t('السعر التصوري', 'Indicative Price')}</td>
                    {comparedUnits.map((u) => (
                      <td key={u.code} className="tabular" style={{ color: 'var(--accent-champagne)' }}>
                        {formatPrice(u.price)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="muted">{t('المساحة الداخلية', 'Interior Area')}</td>
                    {comparedUnits.map((u) => (
                      <td key={u.code} className="tabular">{u.area_sqm} m²</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="muted">{t('التراس والحديقة', 'Terrace')}</td>
                    {comparedUnits.map((u) => (
                      <td key={u.code} className="tabular">{u.terrace_sqm} m²</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="muted">{t('غرف النوم / الحمامات', 'BR / Baths')}</td>
                    {comparedUnits.map((u) => (
                      <td key={u.code} className="tabular">{u.bedrooms} / {u.bathrooms}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="muted">{t('التوجيه', 'Orientation')}</td>
                    {comparedUnits.map((u) => (
                      <td key={u.code}>{lang === 'ar' ? u.orientation_ar : u.orientation_en}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
