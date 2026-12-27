import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bath, BedDouble, Check, Compass, Heart, Layers, Maximize2, Scale, Share2 } from 'lucide-react';
import { shareContent } from '../lib/nativeActions';
import { api } from '../api';
import type { Unit } from '../types';
import { useApp } from '../context/AppContext';
import { statusLabel, unitTypeLabel } from '../components/UnitCard';
import { FloorPlanSvg } from '../components/FloorPlanSvg';

export const UnitDetailPage: React.FC = () => {
  const { id = '' } = useParams();
  const { lang, t, formatPrice, isFavorite, toggleFavorite, compareList, toggleCompare, showToast } = useApp();
  const [unit, setUnit] = useState<Unit | null>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [error, setError] = useState(false);

  // Unit inquiry form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [msg, setMsg] = useState('');
  const [formState, setFormState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formErr, setFormErr] = useState('');

  useEffect(() => {
    setError(false);
    setActiveImg(0);
    api
      .getUnit(id)
      .then((u) => {
        setUnit(u);
        document.title = `${u.code} · ${lang === 'ar' ? u.title_ar : u.title_en} | MAQAM`;
      })
      .catch(() => setError(true));
  }, [id, lang]);

  if (error) {
    return (
      <section className="section" style={{ paddingTop: '9rem' }}>
        <div className="container stack-md">
          <h1>{t('الوحدة غير موجودة', 'Residence Not Found')}</h1>
          <Link to="/units" className="btn btn-outline">
            {t('العودة لاستكشاف الوحدات', 'Back to Residences')}
          </Link>
        </div>
      </section>
    );
  }

  if (!unit) {
    return (
      <section className="section" style={{ paddingTop: '9rem' }}>
        <div className="container">
          <p className="muted">{t('جاري تحميل تفاصيل الوحدة...', 'Loading residence details...')}</p>
        </div>
      </section>
    );
  }

  const fav = isFavorite(unit.code);
  const cmp = compareList.includes(unit.code);

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormState('submitting');
    setFormErr('');
    try {
      await api.submitInquiry({
        full_name: name,
        email,
        phone,
        topic: 'residence',
        unit_code: unit.code,
        message: msg,
      });
      setFormState('success');
      setName('');
      setEmail('');
      setPhone('');
      setMsg('');
      showToast(t('تم تسجيل استفسارك بنجاح', 'Inquiry submitted successfully'));
    } catch (err) {
      setFormState('error');
      setFormErr(err instanceof Error ? err.message : t('تعذر الإرسال', 'Failed'));
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-bg">
          <img src={unit.hero_image} alt="" />
        </div>
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner">
          <div className="flex-between" style={{ alignItems: 'flex-end' }}>
            <div className="stack-xs">
              <div className="flex-row" style={{ gap: '0.85rem' }}>
                <span className="eyebrow tabular">{unit.code} · {unitTypeLabel(unit.type, lang)}</span>
                <span className={`status-label status-${unit.status}`}>
                  <span className="status-dot" />
                  {statusLabel(unit.status, lang)}
                </span>
              </div>
              <h1 className="page-title">{lang === 'ar' ? unit.title_ar : unit.title_en}</h1>
              {unit.project_slug && (
                <Link to={`/projects/${unit.project_slug}`} className="link-editorial">
                  {lang === 'ar' ? unit.project_name_ar : unit.project_name_en}
                </Link>
              )}
            </div>

            <div className="stack-xs" style={{ textAlign: 'end' }}>
              <span className="muted" style={{ fontSize: '0.78rem', display: 'block' }}>{t('السعر التصوري', 'Indicative Price')}</span>
              <strong className="tabular" style={{ display: 'block', fontSize: 'clamp(1.6rem, 2.8vw, 2.3rem)', color: 'var(--accent-champagne)', fontWeight: 400 }}>
                {formatPrice(unit.price)}
              </strong>
              <div className="flex-row" style={{ justifyContent: 'flex-end', marginTop: '0.4rem' }}>
                <button type="button" className={`btn btn-sm ${fav ? 'btn-primary' : 'btn-outline'}`} onClick={() => toggleFavorite(unit.code)}>
                  <Heart size={14} fill={fav ? 'currentColor' : 'none'} />
                  <span>{fav ? t('محفوظة', 'Saved') : t('حفظ', 'Save')}</span>
                </button>
                <button type="button" className={`btn btn-sm ${cmp ? 'btn-primary' : 'btn-outline'}`} onClick={() => toggleCompare(unit.code)}>
                  <Scale size={14} />
                  <span>{t('مقارنة', 'Compare')}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline"
                  id="btn-share-unit"
                  onClick={async () => {
                    const res = await shareContent({
                      title: `${unit.code} · ${lang === 'ar' ? unit.title_ar : unit.title_en} | MAQAM`,
                      text: lang === 'ar' ? unit.summary_ar : unit.summary_en,
                      url: `https://maqama.cloud.run/units/${unit.code}`,
                    });
                    if (res === 'clipboard') {
                      showToast(t('تم نسخ رابط الوحدة للمشاركة', 'Unit link copied to share'));
                    }
                  }}
                >
                  <Share2 size={14} />
                  <span>{t('مشاركة', 'Share')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section hairline-b">
        <div className="container stack-md">
          <div className="media-frame aspect-16-9">
            <img src={unit.gallery[activeImg] || unit.hero_image} alt={lang === 'ar' ? unit.title_ar : unit.title_en} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto' }}>
            {unit.gallery.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setActiveImg(i)}
                style={{
                  padding: 0,
                  width: '126px',
                  height: '76px',
                  flexShrink: 0,
                  background: 'none',
                  border: activeImg === i ? '1.5px solid var(--accent-champagne)' : '1px solid var(--line-dark)',
                  opacity: activeImg === i ? 1 : 0.65,
                }}
              >
                <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '1rem',
              padding: '1.5rem',
              border: '1px solid var(--line-dark)',
              background: 'var(--bg-basalt)',
            }}
          >
            <div>
              <Maximize2 size={16} color="#B8935A" />
              <div className="muted" style={{ fontSize: '0.76rem', marginTop: '0.35rem' }}>{t('المساحة الداخلية', 'Interior Area')}</div>
              <strong className="tabular">{unit.area_sqm} m²</strong>
            </div>
            <div>
              <Layers size={16} color="#B8935A" />
              <div className="muted" style={{ fontSize: '0.76rem', marginTop: '0.35rem' }}>{t('التراس والحديقة', 'Terrace')}</div>
              <strong className="tabular">{unit.terrace_sqm} m²</strong>
            </div>
            <div>
              <BedDouble size={16} color="#B8935A" />
              <div className="muted" style={{ fontSize: '0.76rem', marginTop: '0.35rem' }}>{t('غرف النوم', 'Bedrooms')}</div>
              <strong className="tabular">{unit.bedrooms}</strong>
            </div>
            <div>
              <Bath size={16} color="#B8935A" />
              <div className="muted" style={{ fontSize: '0.76rem', marginTop: '0.35rem' }}>{t('دورات المياه', 'Bathrooms')}</div>
              <strong className="tabular">{unit.bathrooms}</strong>
            </div>
            <div>
              <Compass size={16} color="#B8935A" />
              <div className="muted" style={{ fontSize: '0.76rem', marginTop: '0.35rem' }}>{t('التوجيه', 'Orientation')}</div>
              <strong>{lang === 'ar' ? unit.orientation_ar : unit.orientation_en}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-basalt hairline-b">
        <div className="container stack-lg">
          <div className="split-grid">
            <div className="stack-md">
              <span className="eyebrow">{t('الوصف المعماري', 'Residence Notes')}</span>
              <p style={{ margin: 0, fontSize: '1.08rem' }}>
                {lang === 'ar' ? unit.summary_ar : unit.summary_en}
              </p>
              <p className="muted" style={{ margin: 0 }}>
                {t('الإطلالة:', 'View:')} {lang === 'ar' ? unit.view_ar : unit.view_en}
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }} className="stack-sm">
                {unit.features.map((f, i) => (
                  <li key={i} style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                    <Check size={16} color="#B8935A" />
                    <span>{lang === 'ar' ? f.ar : f.en}</span>
                  </li>
                ))}
              </ul>
              <div className="flex-row">
                <Link to={`/book-tour?unit=${unit.code}&project=${unit.project_slug || ''}`} className="btn btn-primary">
                  {t('احجز جولة لهذه الوحدة', 'Book Viewing for Unit')}
                </Link>
                <Link to="/virtual-tour" className="btn btn-outline">
                  {t('الجولة الافتراضية', 'Virtual Tour')}
                </Link>
              </div>
            </div>

            <form
              onSubmit={handleInquiry}
              style={{
                padding: '1.75rem',
                border: '1px solid var(--line-dark-strong)',
                background: 'var(--bg-obsidian)',
                borderRadius: '2px',
              }}
              className="stack-sm"
            >
              <h3 style={{ fontSize: '1.5rem' }}>{t('استفسار مباشر عن الوحدة', 'Direct Unit Inquiry')}</h3>
              <div className="field">
                <label htmlFor="ui-name">{t('الاسم الكامل', 'Full Name')}</label>
                <input id="ui-name" className="input" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="ui-email">{t('البريد الإلكتروني', 'Email')}</label>
                  <input id="ui-email" type="email" className="input" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="ui-phone">{t('الهاتف (اختياري)', 'Phone (optional)')}</label>
                  <input id="ui-phone" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="ui-msg">{t('رسالتك', 'Message')}</label>
                <textarea id="ui-msg" className="textarea" required minLength={8} value={msg} onChange={(e) => setMsg(e.target.value)} />
              </div>
              {formState === 'success' && <div className="alert-success">{t('تم تسجيل استفسارك بنجاح.', 'Inquiry recorded successfully.')}</div>}
              {formState === 'error' && <div className="alert-error">{formErr}</div>}
              <button type="submit" className="btn btn-primary" disabled={formState === 'submitting'}>
                {t('إرسال الاستفسار', 'Send Inquiry')}
              </button>
            </form>
          </div>

          <FloorPlanSvg unit={unit} />
        </div>
      </section>
    </>
  );
};
