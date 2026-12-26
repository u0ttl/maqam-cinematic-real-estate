import React, { useEffect, useState } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { api } from '../api';
import { useApp } from '../context/AppContext';

export const ContactPage: React.FC = () => {
  const { lang, t, content, showToast } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('general');
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle');
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    document.title = t('التواصل | مَقَام', 'Contact | MAQAM');
  }, [lang]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    setErrMsg('');
    try {
      await api.submitInquiry({ full_name: name, email, phone, topic, message });
      setState('ok');
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      showToast(t('تم استلام رسالتك وحفظها بنجاح', 'Message saved to database'));
    } catch (err) {
      setState('err');
      setErrMsg(err instanceof Error ? err.message : t('تعذر الإرسال', 'Failed'));
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-bg">
          <img src="/images/ext-entrance-approach.webp" alt="" />
        </div>
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner stack-xs">
          <span className="eyebrow">{t('التواصل', 'Inquiries')}</span>
          <h1 className="page-title">{t('تواصل مع فريق مَقَام', 'Connect with MAQAM')}</h1>
        </div>
      </section>

      <section className="section">
        <div className="container split-grid">
          <div className="stack-md">
            <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}>
              {t('نستقبل استفسارات المشاريع والعروض التجريبية', 'Direct Concierge & Studio Inquiries')}
            </h2>
            <p className="muted" style={{ margin: 0 }}>
              {t(
                'جميع الرسائل المرسلة من هذا النموذج تُحفظ فعلياً في قاعدة بيانات SQLite وتظهر فوراً للمراجعة في لوحة الإدارة.',
                'Messages submitted here are validated with Zod, saved directly to SQLite, and immediately visible inside the Admin CMS console.'
              )}
            </p>

            <div className="stack-sm" style={{ paddingTop: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <Mail size={18} color="#B8935A" />
                <span className="tabular">{content.contact_email?.[lang] || 'concierge@maqam-showcase.example'}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <Phone size={18} color="#B8935A" />
                <span>{content.contact_phone?.[lang] || '+00 000 000 0000 (بيانات تجريبية)'}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <MapPin size={18} color="#B8935A" />
                <span>{t('شبه جزيرة رأس السَّديم (موقع خيالي تصوري)', 'Ras Al-Sadeem Peninsula (Conceptual Location)')}</span>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            style={{
              padding: 'clamp(1.5rem, 3vw, 2.25rem)',
              background: 'var(--bg-basalt)',
              border: '1px solid var(--line-dark-strong)',
              borderRadius: '2px',
            }}
            className="stack-sm"
          >
            <div className="field">
              <label htmlFor="c-name">{t('الاسم الكامل', 'Full Name')}</label>
              <input id="c-name" className="input" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="form-grid-2">
              <div className="field">
                <label htmlFor="c-email">{t('البريد الإلكتروني', 'Email')}</label>
                <input id="c-email" type="email" dir="ltr" className="input input-ltr" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
              </div>
              <div className="field">
                <label htmlFor="c-phone">{t('الهاتف', 'Phone')}</label>
                <input id="c-phone" dir="ltr" className="input input-ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+00 000 0000" />
              </div>
            </div>
            <div className="field">
              <label htmlFor="c-topic">{t('موضوع التواصل', 'Topic')}</label>
              <select id="c-topic" className="select" value={topic} onChange={(e) => setTopic(e.target.value)}>
                <option value="general">{t('استفسار عام', 'General Inquiry')}</option>
                <option value="residence">{t('وحدة سكنية', 'Residence Availability')}</option>
                <option value="investment">{t('الاستثمار العقاري', 'Investment Brief')}</option>
                <option value="studio">{t('طلب موقع سينمائي مماثل', 'Commission a Similar Website')}</option>
                <option value="press">{t('الصحافة والإعلام', 'Press & Editorial')}</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="c-msg">{t('الرسالة', 'Message')}</label>
              <textarea id="c-msg" className="textarea" required minLength={8} value={message} onChange={(e) => setMessage(e.target.value)} />
            </div>

            {state === 'ok' && <div className="alert-success">{t('تم إرسال رسالتك وحفظها بنجاح.', 'Your inquiry has been saved.')}</div>}
            {state === 'err' && <div className="alert-error">{errMsg}</div>}

            <button type="submit" className="btn btn-primary" disabled={state === 'sending'}>
              {state === 'sending' ? t('جاري الإرسال...', 'Sending...') : t('إرسال الرسالة', 'Send Inquiry')}
            </button>
          </form>
        </div>
      </section>
    </>
  );
};
