import React, { useEffect, useState } from 'react';
import { ExternalLink, LogOut, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { api } from '../api';
import { POPUP_FALLBACK_CODES, getStandaloneSignInUrl } from '../lib/firebase';
import { openExternalUrl } from '../lib/nativeActions';
import type { InquiryRecord, Project, TourRequestRecord, Unit } from '../types';
import { useApp } from '../context/AppContext';

type Tab = 'overview' | 'units' | 'inquiries' | 'tours' | 'content';

export const AdminPage: React.FC = () => {
  const { lang, t, content, refreshContent, formatPrice, showToast, user, authReady, signInGoogle, signOutGoogle } = useApp();
  const [adminUser, setAdminUser] = useState<{ uid: string; email: string; name: string; role: string } | null>(null);
  const [checking, setChecking] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [authErr, setAuthErr] = useState('');
  const [showOpenInBrowser, setShowOpenInBrowser] = useState(false);

  const [tab, setTab] = useState<Tab>('overview');
  const [overview, setOverview] = useState<{
    projectsCount: number;
    unitsCount: number;
    availableCount: number;
    inquiriesCount: number;
    toursCount: number;
  } | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [tours, setTours] = useState<TourRequestRecord[]>([]);

  // Create unit form
  const [newCode, setNewCode] = useState('');
  const [newTitleAr, setNewTitleAr] = useState('');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newProjectId, setNewProjectId] = useState(1);
  const [newType, setNewType] = useState<'villa' | 'residence' | 'penthouse'>('residence');
  const [newPrice, setNewPrice] = useState(3100000);
  const [newArea, setNewArea] = useState(320);

  // Content edit
  const [heroAr, setHeroAr] = useState('');
  const [heroEn, setHeroEn] = useState('');

  const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;
  const standaloneUrl = typeof window !== 'undefined' ? getStandaloneSignInUrl() : '/';

  const loadAll = async () => {
    const [ov, pr, un, inq, tr] = await Promise.all([
      api.adminOverview(),
      api.getProjects(),
      api.getUnits(),
      api.adminInquiries(),
      api.adminTours(),
    ]);
    setOverview(ov);
    setProjects(pr);
    setUnits(un);
    setInquiries(inq);
    setTours(tr);
    if (pr.length > 0) setNewProjectId(pr[0].id);
  };

  useEffect(() => {
    document.title = t('لوحة الإدارة | مَقَام', 'Admin CMS | MAQAM');
  }, [lang]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setAdminUser(null);
      setChecking(false);
      return;
    }
    setChecking(true);
    setAuthErr('');
    api
      .me()
      .then((res) => {
        setAdminUser(res.user);
        return loadAll();
      })
      .catch((err) => {
        setAdminUser(null);
        setAuthErr(
          err instanceof Error
            ? err.message
            : t('هذا الحساب غير مصرح له بالوصول إلى لوحة الإدارة.', 'This account is not authorized to access the admin console.')
        );
      })
      .finally(() => setChecking(false));
  }, [authReady, user?.uid]);

  useEffect(() => {
    setHeroAr(content.hero_title?.ar || '');
    setHeroEn(content.hero_title?.en || '');
  }, [content]);

  const handleGoogleSignIn = async () => {
    setAuthErr('');
    setShowOpenInBrowser(false);
    setSigningIn(true);
    try {
      const signedIn = await signInGoogle();
      if (signedIn) {
        showToast(t('تم التحقق عبر Google', 'Verified with Google'));
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (POPUP_FALLBACK_CODES.has(code)) {
        setShowOpenInBrowser(true);
        setAuthErr(
          t(
            'تعذّر إتمام نافذة تسجيل الدخول داخل هذا العرض. افتح الموقع في المتصفح للمتابعة.',
            'Sign-in popup could not complete inside this preview. Open in a browser tab to sign in.'
          )
        );
      } else {
        setAuthErr(err instanceof Error ? err.message : t('تعذّر تسجيل الدخول', 'Sign-in failed'));
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await signOutGoogle();
    setAdminUser(null);
    setAuthErr('');
  };

  const handleUnitStatus = async (id: number, status: Unit['status']) => {
    await api.adminUpdateUnit(id, { status });
    showToast(t('تم تحديث حالة الوحدة', 'Unit status updated'));
    await loadAll();
  };

  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.adminCreateUnit({
        code: newCode,
        project_id: newProjectId,
        title_ar: newTitleAr,
        title_en: newTitleEn,
        type: newType,
        status: 'available',
        price: Number(newPrice),
        area_sqm: Number(newArea),
        terrace_sqm: 60,
        bedrooms: 3,
        bathrooms: 4,
        floor: 2,
      });
      setNewCode('');
      setNewTitleAr('');
      setNewTitleEn('');
      showToast(t('أُضيفت الوحدة إلى Firestore', 'Unit added to Firestore'));
      await loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
    }
  };

  const handleDeleteUnit = async (id: number) => {
    await api.adminDeleteUnit(id);
    showToast(t('تم حذف الوحدة', 'Unit deleted'));
    await loadAll();
  };

  const handleInquiryStatus = async (id: number, status: InquiryRecord['status']) => {
    await api.adminUpdateInquiry(id, status);
    await loadAll();
  };

  const handleTourStatus = async (id: number, status: TourRequestRecord['status']) => {
    await api.adminUpdateTour(id, status);
    await loadAll();
  };

  const handleSaveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.adminUpdateContent('hero_title', heroAr, heroEn);
    await refreshContent();
    showToast(t('تم تحديث عنوان الافتتاحية بنجاح', 'Hero headline updated live'));
  };

  if (checking) {
    return (
      <section className="section" style={{ paddingTop: '9rem' }}>
        <div className="container">
          <p className="muted">{t('جاري التحقق من الجلسة...', 'Checking session...')}</p>
        </div>
      </section>
    );
  }

  if (!adminUser) {
    return (
      <section className="section" style={{ paddingTop: '9rem', minHeight: '78vh' }}>
        <div className="container" style={{ maxWidth: '480px' }}>
          <div
            style={{
              padding: '2.5rem',
              background: 'var(--bg-basalt)',
              border: '1px solid var(--line-dark-strong)',
              borderRadius: '2px',
            }}
            className="stack-md"
          >
            <div className="stack-xs">
              <span className="eyebrow">
                <ShieldCheck size={14} style={{ display: 'inline' }} /> {t('منطقة محمية بـ Firebase Auth', 'Protected by Firebase Auth')}
              </span>
              <h1 style={{ fontSize: '2rem' }}>{t('دخول لوحة إدارة مَقَام', 'MAQAM Admin Sign In')}</h1>
              <p className="muted" style={{ fontSize: '0.88rem', margin: 0, lineHeight: 1.7 }}>
                {t(
                  'سجّل الدخول بحساب Google المصرّح لإدارة المشاريع والوحدات وطلبات العملاء المحفوظة في Firestore Enterprise.',
                  'Sign in with the authorized Google account to manage collections, residences, and leads stored in Firestore Enterprise.'
                )}
              </p>
            </div>

            {user && !adminUser && authErr && (
              <div className="stack-xs">
                <div className="alert-error">{authErr}</div>
                <p className="muted" style={{ fontSize: '0.8rem', margin: 0 }}>
                  {t('الحساب الحالي:', 'Signed in as:')} <span dir="ltr">{user.email}</span>
                </p>
              </div>
            )}

            {!user && authErr && <div className="alert-error">{authErr}</div>}

            <div className="stack-xs">
              {Capacitor.isNativePlatform() ? (
                <>
                  <p className="muted" style={{ fontSize: '0.82rem', margin: 0, lineHeight: 1.65 }}>
                    {t(
                      'التزاماً بضوابط أمان Google، يتم تسجيل الدخول الإداري عبر متصفح النظام الخارجي الآمن وليس داخل إطار WebView.',
                      'Per Google OAuth security guidelines, admin sign-in opens in your device’s secure external browser rather than inside WebView.'
                    )}
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    id="btn-admin-open-browser"
                    onClick={() => void openExternalUrl('https://maqama.cloud.run/admin')}
                  >
                    <ExternalLink size={15} />
                    <span>{t('فتح لوحة الإدارة في المتصفح الآمن', 'Open Admin in Secure Browser')}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  id="btn-admin-google-login"
                  onClick={handleGoogleSignIn}
                  disabled={signingIn}
                >
                  {signingIn ? t('جاري تسجيل الدخول...', 'Signing in...') : t('تسجيل الدخول عبر Google', 'Sign In with Google')}
                </button>
              )}

              {user && (
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                  <LogOut size={14} />
                  <span>{t('تسجيل الخروج وتبديل الحساب', 'Sign Out & Switch Account')}</span>
                </button>
              )}

              {!Capacitor.isNativePlatform() && (isEmbedded || showOpenInBrowser) && (
                <a
                  href={standaloneUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                  style={{ justifyContent: 'center' }}
                >
                  <ExternalLink size={14} />
                  <span>{t('افتح في المتصفح لتسجيل الدخول', 'Open in Browser to Sign In')}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero-inner flex-between">
          <div className="stack-xs">
            <span className="eyebrow">{t('نظام إدارة المحتوى · Firestore Enterprise', 'CMS Console · Firestore Enterprise')}</span>
            <h1 className="page-title" style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.8rem)' }}>
              {t('لوحة إدارة مَقَام', 'MAQAM Management Console')}
            </h1>
          </div>
          <div className="flex-row">
            <span className="muted" style={{ fontSize: '0.86rem' }} dir="ltr">{adminUser.email}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              <LogOut size={14} />
              <span>{t('تسجيل الخروج', 'Sign Out')}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container stack-md">
          <div className="interior-tabs">
            {(
              [
                ['overview', t('نظرة عامة', 'Overview')],
                ['units', t(`الوحدات (${units.length})`, `Units (${units.length})`)],
                ['inquiries', t(`الاستفسارات (${inquiries.length})`, `Inquiries (${inquiries.length})`)],
                ['tours', t(`طلبات الجولات (${tours.length})`, `Tours (${tours.length})`)],
                ['content', t('المحتوى', 'Site Content')],
              ] as Array<[Tab, string]>
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className={`interior-tab ${tab === k ? 'active' : ''}`}
                onClick={() => setTab(k)}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === 'overview' && overview && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem' }}>
              {[
                { label: t('المشاريع', 'Projects'), val: overview.projectsCount },
                { label: t('إجمالي الوحدات', 'Total Units'), val: overview.unitsCount },
                { label: t('الوحدات المتاحة', 'Available Units'), val: overview.availableCount },
                { label: t('الاستفسارات', 'Inquiries'), val: overview.inquiriesCount },
                { label: t('طلبات الجولات', 'Tour Requests'), val: overview.toursCount },
              ].map((s) => (
                <div
                  key={s.label}
                  style={{ padding: '1.5rem', background: 'var(--bg-basalt)', border: '1px solid var(--line-dark)', borderRadius: '2px' }}
                >
                  <div className="muted" style={{ fontSize: '0.82rem' }}>{s.label}</div>
                  <div className="tabular" style={{ fontSize: '2.2rem', fontFamily: 'var(--font-display)', color: 'var(--accent-champagne)' }}>
                    {s.val}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'units' && (
            <div className="stack-lg">
              <div className="table-wrap">
                <table className="editorial-table">
                  <thead>
                    <tr>
                      <th>{t('الرمز', 'Code')}</th>
                      <th>{t('الوحدة', 'Title')}</th>
                      <th>{t('السعر', 'Price')}</th>
                      <th>{t('المساحة', 'Area')}</th>
                      <th>{t('الحالة', 'Status')}</th>
                      <th>{t('إجراء', 'Action')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {units.map((u) => (
                      <tr key={u.id}>
                        <td className="tabular">{u.code}</td>
                        <td>{lang === 'ar' ? u.title_ar : u.title_en}</td>
                        <td className="tabular">{formatPrice(u.price)}</td>
                        <td className="tabular">{u.area_sqm} m²</td>
                        <td>
                          <select
                            className="select"
                            style={{ minHeight: '34px', padding: '0.25rem 0.5rem', width: 'auto' }}
                            value={u.status}
                            onChange={(e) => handleUnitStatus(u.id, e.target.value as Unit['status'])}
                          >
                            <option value="available">{t('متاحة', 'Available')}</option>
                            <option value="reserved">{t('محجوزة', 'Reserved')}</option>
                            <option value="sold">{t('مباعة', 'Sold')}</option>
                          </select>
                        </td>
                        <td>
                          <button type="button" className="icon-btn" onClick={() => handleDeleteUnit(u.id)} aria-label={t('حذف', 'Delete')}>
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form
                onSubmit={handleCreateUnit}
                style={{ padding: '1.5rem', background: 'var(--bg-basalt)', border: '1px solid var(--line-dark)', borderRadius: '2px' }}
                className="stack-sm"
              >
                <h3 style={{ fontSize: '1.35rem' }}>{t('إضافة وحدة جديدة', 'Add New Unit')}</h3>
                <div className="form-grid-2">
                  <div className="field">
                    <label>{t('الرمز', 'Code')}</label>
                    <input className="input" required value={newCode} onChange={(e) => setNewCode(e.target.value)} placeholder="LT-402" />
                  </div>
                  <div className="field">
                    <label>{t('المشروع', 'Project')}</label>
                    <select className="select" value={newProjectId} onChange={(e) => setNewProjectId(Number(e.target.value))}>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>{lang === 'ar' ? p.name_ar : p.name_en}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>{t('الاسم (عربي)', 'Title (AR)')}</label>
                    <input className="input" required value={newTitleAr} onChange={(e) => setNewTitleAr(e.target.value)} />
                  </div>
                  <div className="field">
                    <label>{t('الاسم (إنجليزي)', 'Title (EN)')}</label>
                    <input className="input" required value={newTitleEn} onChange={(e) => setNewTitleEn(e.target.value)} />
                  </div>
                  <div className="field">
                    <label>{t('النوع', 'Type')}</label>
                    <select className="select" value={newType} onChange={(e) => setNewType(e.target.value as 'villa' | 'residence' | 'penthouse')}>
                      <option value="residence">{t('مسكن متدرج', 'Residence')}</option>
                      <option value="villa">{t('فيلا', 'Villa')}</option>
                      <option value="penthouse">{t('بنتهاوس', 'Penthouse')}</option>
                    </select>
                  </div>
                  <div className="form-grid-2">
                    <div className="field">
                      <label>{t('السعر ($)', 'Price ($)')}</label>
                      <input type="number" className="input tabular" required value={newPrice} onChange={(e) => setNewPrice(Number(e.target.value))} />
                    </div>
                    <div className="field">
                      <label>{t('المساحة (م²)', 'Area (m²)')}</label>
                      <input type="number" className="input tabular" required value={newArea} onChange={(e) => setNewArea(Number(e.target.value))} />
                    </div>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
                  <Plus size={15} />
                  <span>{t('إضافة الوحدة', 'Create Unit')}</span>
                </button>
              </form>
            </div>
          )}

          {tab === 'inquiries' && (
            <div className="table-wrap">
              <table className="editorial-table">
                <thead>
                  <tr>
                    <th>{t('الاسم', 'Name')}</th>
                    <th>{t('البريد', 'Email')}</th>
                    <th>{t('الوحدة', 'Unit')}</th>
                    <th>{t('الرسالة', 'Message')}</th>
                    <th>{t('الحالة', 'Status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="muted" style={{ textAlign: 'center', padding: '2rem' }}>
                        {t('لا توجد استفسارات مسجلة بعد.', 'No inquiries submitted yet.')}
                      </td>
                    </tr>
                  ) : (
                    inquiries.map((q) => (
                      <tr key={q.id}>
                        <td>{q.full_name}</td>
                        <td className="tabular" dir="ltr">{q.email}</td>
                        <td className="tabular">{q.unit_code || '—'}</td>
                        <td style={{ maxWidth: '300px' }}>{q.message}</td>
                        <td>
                          <select
                            className="select"
                            style={{ minHeight: '34px', padding: '0.25rem 0.5rem', width: 'auto' }}
                            value={q.status}
                            onChange={(e) => handleInquiryStatus(q.id, e.target.value as InquiryRecord['status'])}
                          >
                            <option value="new">{t('جديد', 'New')}</option>
                            <option value="contacted">{t('تم التواصل', 'Contacted')}</option>
                            <option value="archived">{t('مؤرشف', 'Archived')}</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'tours' && (
            <div className="table-wrap">
              <table className="editorial-table">
                <thead>
                  <tr>
                    <th>{t('الاسم', 'Name')}</th>
                    <th>{t('النوع', 'Type')}</th>
                    <th>{t('الموعد', 'Slot')}</th>
                    <th>{t('الوحدة', 'Unit')}</th>
                    <th>{t('الحالة', 'Status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {tours.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="muted" style={{ textAlign: 'center', padding: '2rem' }}>
                        {t('لا توجد طلبات جولات مسجلة بعد.', 'No tour requests submitted yet.')}
                      </td>
                    </tr>
                  ) : (
                    tours.map((tr) => (
                      <tr key={tr.id}>
                        <td>
                          <div>{tr.full_name}</div>
                          <div className="muted tabular" dir="ltr" style={{ fontSize: '0.78rem' }}>{tr.email}</div>
                        </td>
                        <td>{tr.tour_type}</td>
                        <td className="tabular" dir="ltr">{tr.preferred_date} · {tr.preferred_time}</td>
                        <td className="tabular">{tr.unit_code || tr.project_slug || '—'}</td>
                        <td>
                          <select
                            className="select"
                            style={{ minHeight: '34px', padding: '0.25rem 0.5rem', width: 'auto' }}
                            value={tr.status}
                            onChange={(e) => handleTourStatus(tr.id, e.target.value as TourRequestRecord['status'])}
                          >
                            <option value="pending">{t('قيد الانتظار', 'Pending')}</option>
                            <option value="confirmed">{t('مؤكدة', 'Confirmed')}</option>
                            <option value="completed">{t('مكتملة', 'Completed')}</option>
                            <option value="cancelled">{t('ملغاة', 'Cancelled')}</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'content' && (
            <form
              onSubmit={handleSaveHero}
              style={{ padding: '1.75rem', background: 'var(--bg-basalt)', border: '1px solid var(--line-dark)', maxWidth: '680px' }}
              className="stack-sm"
            >
              <h3 style={{ fontSize: '1.4rem' }}>{t('تعديل عنوان الافتتاحية المباشر', 'Edit Live Hero Headline')}</h3>
              <div className="field">
                <label>{t('العنوان بالعربية', 'Headline (AR)')}</label>
                <input className="input" required value={heroAr} onChange={(e) => setHeroAr(e.target.value)} />
              </div>
              <div className="field">
                <label>{t('العنوان بالإنجليزية', 'Headline (EN)')}</label>
                <input className="input" required value={heroEn} onChange={(e) => setHeroEn(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
                {t('حفظ وتحديث الموقع', 'Save & Publish')}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
};
