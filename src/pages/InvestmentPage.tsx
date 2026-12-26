import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export const InvestmentPage: React.FC = () => {
  const { lang, t, formatPrice } = useApp();
  const [unitPrice, setUnitPrice] = useState(5420000);
  const [downPct, setDownPct] = useState(20);

  useEffect(() => {
    document.title = t('الاستثمار العقاري | مَقَام', 'Investment Brief | MAQAM');
  }, [lang]);

  const downAmount = Math.round((unitPrice * downPct) / 100);
  const constructionAmount = Math.round(unitPrice * 0.5);
  const handoverAmount = unitPrice - downAmount - constructionAmount;

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-bg">
          <img src="/images/ext-panorama-crown.webp" alt="" />
        </div>
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner stack-xs">
          <span className="eyebrow">{t('ملف استثماري تصوري', 'Conceptual Advisory')}</span>
          <h1 className="page-title">{t('الاستثمار في الندرة المعمارية', 'Scarcity by Architectural Design')}</h1>
          <p className="muted" style={{ maxWidth: '60ch', margin: 0 }}>
            {t(
              'لا ننشر نسب عائد مضمونة أو أرقاماً مالية وهمية. يوضح هذا القسم هيكل دفعات تصوري وأداة تخطيط أولية فقط لتوضيح تجربة الصفحات العقارية الاحترافية.',
              'We intentionally avoid fabricated ROI guarantees. Below is an illustrative payment-schedule calculator solely for demonstrating interactive real estate UX.'
            )}
          </p>
        </div>
      </section>

      <section className="section hairline-b">
        <div className="container split-grid">
          <div className="stack-md">
            <span className="eyebrow">{t('مخطط دفعات توضيحي', 'Illustrative Milestone Calculator')}</span>
            <h2 style={{ fontSize: 'clamp(1.9rem, 3vw, 2.75rem)' }}>
              {t('خطّط تدفق الدفعات التصوري', 'Model an Indicative Payment Split')}
            </h2>

            <div className="field">
              <label htmlFor="inv-price">
                {t('قيمة الوحدة التصورية:', 'Indicative Unit Price:')}{' '}
                <strong className="tabular" style={{ color: 'var(--accent-champagne)' }}>{formatPrice(unitPrice)}</strong>
              </label>
              <input
                id="inv-price"
                type="range"
                min={2650000}
                max={9800000}
                step={50000}
                value={unitPrice}
                onChange={(e) => setUnitPrice(Number(e.target.value))}
                style={{ accentColor: '#B8935A' }}
              />
            </div>

            <div className="field">
              <label htmlFor="inv-down">
                {t('الدفعة الأولى التوضيحية:', 'Illustrative Deposit:')}{' '}
                <strong className="tabular" style={{ color: 'var(--accent-champagne)' }}>{downPct}%</strong>
              </label>
              <input
                id="inv-down"
                type="range"
                min={10}
                max={40}
                step={5}
                value={downPct}
                onChange={(e) => setDownPct(Number(e.target.value))}
                style={{ accentColor: '#B8935A' }}
              />
            </div>

            <div className="concept-notice">
              {t(
                'جميع المبالغ أرقام توضيحية لبيان آلية الحاسبة فقط وليست عرضاً مالياً أو استشارة استثمارية.',
                'All figures are illustrative demonstration math and do not constitute financial or investment advice.'
              )}
            </div>
          </div>

          <div
            style={{
              padding: '2rem',
              border: '1px solid var(--line-dark)',
              background: 'var(--bg-basalt)',
              borderRadius: '2px',
            }}
            className="stack-md"
          >
            <h3 style={{ fontSize: '1.5rem' }}>{t('توزيع المراحل التوضيحي', 'Milestone Breakdown')}</h3>
            <div className="flex-between hairline-b" style={{ paddingBottom: '1rem' }}>
              <div>
                <strong>{t('عند الحجز (تصوري)', 'On Reservation')}</strong>
                <div className="muted" style={{ fontSize: '0.82rem' }}>{downPct}%</div>
              </div>
              <strong className="tabular" style={{ color: 'var(--accent-champagne)', fontSize: '1.15rem' }}>
                {formatPrice(downAmount)}
              </strong>
            </div>
            <div className="flex-between hairline-b" style={{ paddingBottom: '1rem' }}>
              <div>
                <strong>{t('أثناء التنفيذ (تصوري)', 'During Construction')}</strong>
                <div className="muted" style={{ fontSize: '0.82rem' }}>50%</div>
              </div>
              <strong className="tabular" style={{ fontSize: '1.15rem' }}>
                {formatPrice(constructionAmount)}
              </strong>
            </div>
            <div className="flex-between">
              <div>
                <strong>{t('عند التسليم (تصوري)', 'On Handover')}</strong>
                <div className="muted" style={{ fontSize: '0.82rem' }}>{Math.max(0, 100 - downPct - 50)}%</div>
              </div>
              <strong className="tabular" style={{ fontSize: '1.15rem' }}>
                {formatPrice(Math.max(0, handoverAmount))}
              </strong>
            </div>

            <Link to="/book-tour" className="btn btn-primary mt-2">
              {t('اطلب جلسة تعريفية تجريبية', 'Request Demo Briefing')}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
