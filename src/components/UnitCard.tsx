import React from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Heart, Maximize2, Scale } from 'lucide-react';
import type { Unit } from '../types';
import { useApp } from '../context/AppContext';

export function statusLabel(status: Unit['status'], lang: 'ar' | 'en') {
  if (status === 'available') return lang === 'ar' ? 'متاحة' : 'Available';
  if (status === 'reserved') return lang === 'ar' ? 'محجوزة' : 'Reserved';
  return lang === 'ar' ? 'مباعة' : 'Sold';
}

export function unitTypeLabel(type: Unit['type'], lang: 'ar' | 'en') {
  if (type === 'villa') return lang === 'ar' ? 'فيلا جرفية' : 'Cliff Villa';
  if (type === 'penthouse') return lang === 'ar' ? 'بنتهاوس' : 'Penthouse';
  return lang === 'ar' ? 'مسكن متدرج' : 'Terrace Residence';
}

export const UnitCard: React.FC<{ unit: Unit }> = ({ unit }) => {
  const { lang, t, formatPrice, isFavorite, toggleFavorite, compareList, toggleCompare } = useApp();
  const fav = isFavorite(unit.code);
  const cmp = compareList.includes(unit.code);

  return (
    <article className="unit-card">
      <div className="unit-card-img">
        <Link to={`/units/${unit.code}`}>
          <img
            src={unit.hero_image}
            alt={lang === 'ar' ? unit.title_ar : unit.title_en}
            loading="lazy"
            width={800}
            height={600}
          />
        </Link>
        <div className="unit-card-overlay-actions">
          <button
            type="button"
            className={`unit-card-action ${fav ? 'active' : ''}`}
            onClick={() => toggleFavorite(unit.code)}
            aria-label={t('إضافة للمفضلة', 'Toggle favorite')}
            title={t('المفضلة', 'Favorite')}
          >
            <Heart size={15} fill={fav ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className={`unit-card-action ${cmp ? 'active' : ''}`}
            onClick={() => toggleCompare(unit.code)}
            aria-label={t('إضافة للمقارنة', 'Toggle compare')}
            title={t('مقارنة', 'Compare')}
          >
            <Scale size={15} />
          </button>
        </div>
      </div>

      <div className="flex-between" style={{ gap: '0.5rem' }}>
        <span className="muted tabular" style={{ fontSize: '0.78rem', letterSpacing: '0.08em' }}>
          {unit.code} · {unitTypeLabel(unit.type, lang)}
        </span>
        <span className={`status-label status-${unit.status}`}>
          <span className="status-dot" />
          {statusLabel(unit.status, lang)}
        </span>
      </div>

      <h3 style={{ fontSize: '1.45rem', marginTop: '0.35rem' }}>
        <Link to={`/units/${unit.code}`}>{lang === 'ar' ? unit.title_ar : unit.title_en}</Link>
      </h3>

      {unit.project_name_ar && (
        <p className="muted" style={{ margin: '0.15rem 0 0', fontSize: '0.84rem' }}>
          {lang === 'ar' ? unit.project_name_ar : unit.project_name_en}
        </p>
      )}

      <div className="unit-card-specs">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Maximize2 size={13} />
          <span className="tabular">{unit.area_sqm}</span> {t('م²', 'sqm')}
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <BedDouble size={14} />
          <span className="tabular">{unit.bedrooms}</span> {t('غرف', 'BR')}
        </span>
        <span>
          {t('الطابق', 'Level')} <span className="tabular">{unit.floor}</span>
        </span>
      </div>

      <div className="flex-between" style={{ marginTop: 'auto' }}>
        <div>
          <span className="muted" style={{ fontSize: '0.72rem', display: 'block' }}>
            {t('السعر التصوري', 'Indicative Price')}
          </span>
          <strong className="tabular" style={{ fontSize: '1.08rem', fontWeight: 500, color: 'var(--accent-champagne)' }}>
            {formatPrice(unit.price)}
          </strong>
        </div>
        <Link to={`/units/${unit.code}`} className="link-editorial">
          {t('التفاصيل', 'Details')}
        </Link>
      </div>
    </article>
  );
};
