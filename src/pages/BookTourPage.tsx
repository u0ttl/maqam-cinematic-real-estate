import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Video, Building2 } from 'lucide-react';
import { api } from '../api';
import type { Project, Unit } from '../types';
import { useApp } from '../context/AppContext';

export const BookTourPage: React.FC = () => {
  const { lang, t, showToast } = useApp();
  const [params] = useSearchParams();
  const [projects, setProjects] = useState<Project[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);

  const [tourType, setTourType] = useState<'private' | 'virtual' | 'architectural'>('private');
  const [projectSlug, setProjectSlug] = useState(params.get('project') || 'cliff-pavilions');
  const [unitCode, setUnitCode] = useState(params.get('unit') || '');
  const [date, setDate] = useState('2027-02-14');
  const [time, setTime] = useState('16:30');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    document.title = t('حجز جولة خاصة | مَقَام', 'Book Private Tour | MAQAM');
    Promise.all([api.getProjects(), api.getUnits()])
      .then(([p, u]) => {
        setProjects(p);
        setUnits(u);
      })
      .catch(() => {});
  }, [lang]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    setErrMsg('');
    try {
      await api.submitTour({
        full_name: name,
        email,
        phone,
        tour_type: tourType,
        preferred_date: date,
        preferred_time: time,
        project_slug: projectSlug,
        unit_code: unitCode,
        notes,
      });
      setState('ok');
      setName('');
      setEmail('');
      setPhone('');
      setNotes('');
      showToast(t('تم تسجيل طلب الجولة في النظام', 'Tour request saved'));
    } catch (err) {
      setState('err');
      setErrMsg(err instanceof Error ? err.message : t('تعذر إرسال الطلب', 'Failed'));
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-bg">
          <img src="/images/ext-night-sanctuary.webp" alt="" />
        </div>
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner stack-xs">
          <span className="eyebrow">{t('موعد خاص', 'Private Viewing')}</span>
          <h1 className="page-title">{t('طلب حجز جولة معمارية', 'Schedule a Private Tour')}</h1>
          <p className="muted" style={{ maxWidth: '58ch', margin: 0 }}>
            {t(
              'اختر نوع الجولة والمشروع والموعد المناسب. تُخزّن جميع الطلبات في قاعدة بيانات الخادم لإدارتها ومتابعة حالتها.',
              'Choose your preferred experience, collection, and time slot. All bookings persist directly to the SQLite backend.'
            )}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: '880px' }}>
          <form
            onSubmit={handleSubmit}
            style={{
              padding: 'clamp(1.75rem, 3.5vw, 2.75rem)',
              background: 'var(--bg-basalt)',
              border: '1px solid var(--line-dark-strong)',
              borderRadius: '2px',
            }}
            className="stack-md"
          >
            <div>
              <label style={{ fontSize: '0.84rem', color: 'var(--ink-light-muted)', display: 'block', marginBottom: '0.75rem' }}>
                {t('نوع الجولة', 'Experience Format')}
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                {[
                  { id: 'private' as const, Icon: Building2, ar: 'جولة خاصة بالموقع', en: 'Private Site Tour' },
                  { id: 'virtual' as const, Icon: Video, ar: 'جولة افتراضية مرئية', en: 'Live Virtual Tour' },
                  { id: 'architectural' as const, Icon: Calendar, ar: 'جلسة مع المعماري', en: 'Architect Briefing' },
                ].map(({ id, Icon, ar, en }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTourType(id)}
                    style={{
                      padding: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      background: tourType === id ? 'rgba(184,147,90,0.16)' : 'rgba(244,239,230,0.03)',
                      border: `1px solid ${tourType === id ? 'var(--accent-bronze)' : 'var(--line-dark)'}`,
                      borderRadius: '2px',
                      color: tourType === id ? 'var(--accent-champagne)' : 'var(--ink-light)',
                      textAlign: 'start',
                    }}
                  >
                    <Icon size={18} />
                    <span style={{ fontSize: '0.9rem' }}>{lang === 'ar' ? ar : en}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="bt-project">{t('المشروع المفضل', 'Collection')}</label>
                <select id="bt-project" className="select" value={projectSlug} onChange={(e) => setProjectSlug(e.target.value)}>
                  {projects.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {lang === 'ar' ? p.name_ar : p.name_en}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="bt-unit">{t('وحدة محددة (اختياري)', 'Specific Unit (optional)')}</label>
                <select id="bt-unit" className="select" value={unitCode} onChange={(e) => setUnitCode(e.target.value)}>
                  <option value="">{t('استعراض شامل', 'General Overview')}</option>
                  {units.map((u) => (
                    <option key={u.code} value={u.code}>
                      {u.code} — {lang === 'ar' ? u.title_ar : u.title_en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="bt-date">{t('التاريخ المفضل', 'Preferred Date')}</label>
                <input id="bt-date" type="date" dir="ltr" className="input input-ltr" required value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="bt-time">{t('التوقيت المفضل', 'Preferred Time')}</label>
                <select id="bt-time" dir="ltr" className="select input-ltr" value={time} onChange={(e) => setTime(e.target.value)}>
                  <option value="10:00">10:00</option>
                  <option value="13:00">13:00</option>
                  <option value="16:30">16:30 (Golden Hour)</option>
                  <option value="18:30">18:30 (Blue Hour)</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="bt-name">{t('الاسم الكامل', 'Full Name')}</label>
                <input id="bt-name" className="input" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="bt-phone">{t('رقم الهاتف', 'Phone')}</label>
                <input id="bt-phone" dir="ltr" className="input input-ltr" required minLength={5} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+00 000 0000" />
              </div>
            </div>

            <div className="field">
              <label htmlFor="bt-email">{t('البريد الإلكتروني', 'Email')}</label>
              <input id="bt-email" type="email" dir="ltr" className="input input-ltr" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
            </div>

            <div className="field">
              <label htmlFor="bt-notes">{t('ملاحظات إضافية', 'Additional Notes')}</label>
              <textarea id="bt-notes" className="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            {state === 'ok' && (
              <div className="alert-success">
                {t('تم حفظ طلب الجولة بنجاح في قاعدة البيانات التجريبية.', 'Tour request confirmed and saved in the demo database.')}
              </div>
            )}
            {state === 'err' && <div className="alert-error">{errMsg}</div>}

            <div className="flex-between">
              <span className="muted" style={{ fontSize: '0.8rem' }}>
                {t('يرجى استخدام بيانات تجريبية أثناء الاختبار.', 'Please use fictional data when testing.')}
              </span>
              <button type="submit" className="btn btn-primary" disabled={state === 'sending'}>
                {state === 'sending' ? t('جاري الحفظ...', 'Submitting...') : t('تأكيد طلب الجولة', 'Confirm Tour Request')}
              </button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
};
