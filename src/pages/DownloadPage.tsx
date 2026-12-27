import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownToLine,
  Check,
  Copy,
  Download,
  History,
  Monitor,
  Share2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import fallbackManifest from '../../public/release.json';
import { APP_VERSION_CODE, APP_VERSION_NAME, RELEASE_MANIFEST_URL, type ReleaseManifest } from '../lib/appVersion';
import { detectPlatform, openExternalUrl, shareContent, type DetectedPlatform } from '../lib/nativeActions';
import { useApp } from '../context/AppContext';
import { InstallAppButton } from '../components/InstallAppButton';

type GuideTab = 'android' | 'ios' | 'desktop';

const SHOTS = [
  {
    id: 'home',
    src: '/images/app-shots/shot-home.webp',
    labelAr: 'الواجهة الرئيسية',
    labelEn: 'Editorial Home',
  },
  {
    id: 'units',
    src: '/images/app-shots/shot-units.webp',
    labelAr: 'استكشاف الوحدات',
    labelEn: 'Residences',
  },
  {
    id: 'masterplan',
    src: '/images/app-shots/shot-masterplan.webp',
    labelAr: 'المخطط العام',
    labelEn: 'Masterplan',
  },
  {
    id: 'tour',
    src: '/images/app-shots/shot-tour.webp',
    labelAr: 'الجولة الداخلية',
    labelEn: 'Virtual Tour',
  },
];

export const DownloadPage: React.FC = () => {
  const { lang, t, showToast } = useApp();
  const [release, setRelease] = useState<ReleaseManifest>(fallbackManifest as ReleaseManifest);
  const [platform, setPlatform] = useState<DetectedPlatform>('desktop');
  const [guideTab, setGuideTab] = useState<GuideTab>('android');
  const [activeShot, setActiveShot] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    document.title = t('مركز تحميل تطبيق مَقَام | MAQAM', 'Download MAQAM App');
    const detected = detectPlatform();
    setPlatform(detected);
    if (detected === 'ios' || detected === 'native-ios') setGuideTab('ios');
    else if (detected === 'desktop') setGuideTab('desktop');
    else setGuideTab('android');

    const url = detected.startsWith('native-') ? RELEASE_MANIFEST_URL : '/release.json';
    fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.versionCode === 'number') {
          setRelease(data as ReleaseManifest);
        }
      })
      .catch(() => {
        // Use bundled fallback manifest when offline
      });
  }, [lang]);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      showToast(t('تم النسخ إلى الحافظة', 'Copied to clipboard'));
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      showToast(t('تعذر النسخ التلقائي', 'Copy unavailable'));
    }
  };

  const handleSharePage = async () => {
    const res = await shareContent({
      title: 'مَقَام | MAQAM',
      text: t(
        'استعرض أو ثبّت تطبيق مَقَام العقاري السينمائي',
        'Preview or install the MAQAM cinematic real estate app'
      ),
      url: 'https://maqama.cloud.run/download',
    });
    if (res === 'clipboard') {
      showToast(t('تم نسخ رابط صفحة التحميل', 'Download page link copied'));
    }
  };

  const isNative = platform === 'native-android' || platform === 'native-ios';
  const isAndroid = platform === 'android';
  const isIos = platform === 'ios';
  const notes = lang === 'ar' ? release.changelog.ar : release.changelog.en;

  const platformLabel =
    platform === 'android' || platform === 'native-android'
      ? t('تم اكتشاف نظام Android', 'Android detected')
      : platform === 'ios' || platform === 'native-ios'
      ? t('تم اكتشاف iPhone / iPad', 'iPhone / iPad detected')
      : t('تم اكتشاف متصفح سطح المكتب', 'Desktop browser detected');

  return (
    <>
      <section className="page-hero download-hero">
        <div className="page-hero-bg">
          <img src="/images/hero-twilight-blue.webp" alt="" />
        </div>
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner">
          <div className="download-hero-grid">
            <div className="stack-md">
              <div className="flex-row" style={{ gap: '1rem', alignItems: 'center' }}>
                <img
                  src="/icons/icon-192.png"
                  alt="MAQAM App Icon"
                  width={68}
                  height={68}
                  className="download-app-icon"
                />
                <div className="stack-xs">
                  <span className="eyebrow">
                    {release.isBeta
                      ? t(`${platformLabel} · إصدار تجريبي (Beta)`, `${platformLabel} · Beta Release`)
                      : platformLabel}
                  </span>
                  <div className="muted tabular" style={{ fontSize: '0.84rem' }} dir="ltr">
                    v{release.versionName} · code {release.versionCode} · {release.fileSizeLabel}
                  </div>
                </div>
              </div>

              <h1 className="page-title" style={{ maxWidth: '16ch' }}>
                {release.isBeta
                  ? t('مَقَام V5 الأصلي (تجريبي)', 'MAQAM V5 Native (Beta)')
                  : t('مَقَام على هاتفك مباشرة', 'MAQAM in Your Hands')}
              </h1>
              <p className="muted" style={{ maxWidth: '52ch', margin: 0, fontSize: '1.02rem', lineHeight: 1.75 }}>
                {release.isBeta
                  ? t(
                      `تطبيق Android أصلي مبني بـ Kotlin وJetpack Compose بحجم ${release.fileSizeLabel} مع دعم التصفح دون إنترنت والمزامنة الحية. يُصنَّف حالياً كإصدار تجريبي (Beta) إلى حين اجتياز اختبار الهاتف الحقيقي. يمكنك أيضاً تثبيت نسخة الويب PWA مباشرة.`,
                      `Native Android app built with Kotlin & Jetpack Compose (${release.fileSizeLabel}), offline Room cache, and live cloud sync. Currently labeled Beta until real-device testing passes. You can also install the PWA directly.`
                    )
                  : t(
                      'تصفح المساكن والمخطط العام ثلاثي الأبعاد والصور المعمارية كتطبيق كامل الشاشة مع دعم عدم الاتصال والمزامنة الفورية مع الموقع الحي.',
                      'Explore residences, the interactive 3D masterplan, and architectural media in a full-screen app with offline caching and live cloud sync.'
                    )}
              </p>

              {/* OS-aware Primary Action Area */}
              <div className="download-cta-row">
                {isNative ? (
                  <div className="download-installed-note">
                    <ShieldCheck size={16} color="#D8BC8E" />
                    <span>
                      {t(
                        `أنت تستخدم التطبيق المثبّت (الإصدار ${APP_VERSION_NAME})`,
                        `You are running the installed app (v${APP_VERSION_NAME})`
                      )}
                    </span>
                  </div>
                ) : null}

                {(isAndroid || (!isIos && !isNative)) && (
                  <a
                    href={release.downloadUrl}
                    className="btn btn-primary"
                    id="btn-download-apk"
                    onClick={(e) => {
                      if (isNative) {
                        e.preventDefault();
                        void openExternalUrl(release.downloadUrl);
                      }
                    }}
                  >
                    <ArrowDownToLine size={17} />
                    <span>
                      {release.isBeta
                        ? t(`تحميل APK تجريبي V${release.versionName} (${release.fileSizeLabel})`, `Download Beta APK v${release.versionName} (${release.fileSizeLabel})`)
                        : isAndroid
                        ? t(`تحميل APK لـ Android (${release.fileSizeLabel})`, `Download Android APK (${release.fileSizeLabel})`)
                        : t(`ملف APK لهواتف Android (${release.fileSizeLabel})`, `Android APK (${release.fileSizeLabel})`)}
                    </span>
                  </a>
                )}

                {!isNative && !isIos && <InstallAppButton variant="drawer" />}

                {isIos && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setGuideTab('ios');
                      document.getElementById('install-guides')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    <Download size={17} />
                    <span>{t('تثبيت PWA عبر Safari', 'Install PWA via Safari')}</span>
                  </button>
                )}

                <button type="button" className="btn btn-outline" onClick={handleSharePage}>
                  <Share2 size={16} />
                  <span>{t('مشاركة الرابط', 'Share Link')}</span>
                </button>
              </div>

              <div className="download-meta-strip">
                <div>
                  <span className="muted">{t('تاريخ الإصدار', 'Released')}</span>
                  <strong className="tabular" dir="ltr">{release.releaseDate}</strong>
                </div>
                <div>
                  <span className="muted">{t('المتطلبات', 'Requires')}</span>
                  <strong className="tabular" dir="ltr">{release.minAndroidLabel}</strong>
                </div>
                <div>
                  <span className="muted">{t('الحزمة', 'Package')}</span>
                  <strong className="tabular" dir="ltr">{release.packageId}</strong>
                </div>
              </div>

              {release.migrationNote && (
                <p className="muted" style={{ fontSize: '0.82rem', margin: 0, borderInlineStart: '2px solid #B8935A', paddingInlineStart: '0.75rem', lineHeight: 1.65 }}>
                  {t(release.migrationNote.ar, release.migrationNote.en)}
                </p>
              )}

              <p className="muted" style={{ fontSize: '0.78rem', margin: 0 }}>
                {t(
                  'ملاحظة: التطبيق غير منشور حالياً في متجر Google Play أو App Store — التوزيع مباشر ومجاني بالكامل وموقّع رقمياً.',
                  'Note: MAQAM is not yet listed on Google Play or the App Store. Distribution is direct, free, and digitally signed.'
                )}
              </p>
            </div>

            {/* Phone Mockup with REAL Screenshots */}
            <div className="download-phone-stage">
              <div className="download-phone-frame">
                <div className="download-phone-notch" aria-hidden="true" />
                <img
                  src={SHOTS[activeShot].src}
                  alt={lang === 'ar' ? SHOTS[activeShot].labelAr : SHOTS[activeShot].labelEn}
                  width={390}
                  height={844}
                  loading="eager"
                />
              </div>
              <div className="download-shot-tabs" role="tablist" aria-label={t('لقطات من التطبيق', 'App screenshots')}>
                {SHOTS.map((shot, idx) => (
                  <button
                    key={shot.id}
                    type="button"
                    role="tab"
                    aria-selected={activeShot === idx}
                    className={`download-shot-tab ${activeShot === idx ? 'active' : ''}`}
                    onClick={() => setActiveShot(idx)}
                  >
                    {lang === 'ar' ? shot.labelAr : shot.labelEn}
                  </button>
                ))}
              </div>
              <p className="muted" style={{ fontSize: '0.74rem', margin: 0, textAlign: 'center', maxWidth: '34ch' }}>
                {t(
                  'لقطات مرجعية من نسخة الويب / PWA حتى اجتياز اختبار الهاتف الحقيقي للإصدار الأصلي V5.',
                  'Reference captures from the Web/PWA edition until real-device testing passes for Native V5.'
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* QR Code & Direct Desktop Handoff */}
      <section className="section hairline-b">
        <div className="container">
          <div className="download-qr-grid">
            <div className="stack-sm">
              <span className="eyebrow">{t('افتح على هاتفك فوراً', 'Open on Phone')}</span>
              <h2 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.4rem)', margin: 0 }}>
                {t('امسح الرمز للتحميل السريع', 'Scan to Download')}
              </h2>
              <p className="muted" style={{ maxWidth: '48ch', margin: 0 }}>
                {t(
                  'وجّه كاميرا هاتفك نحو الرمز لفتح صفحة التحميل مباشرة على https://maqama.cloud.run/download وتثبيت التطبيق أو تنزيل ملف APK.',
                  'Point your phone camera at the QR code to open https://maqama.cloud.run/download directly and install the PWA or APK.'
                )}
              </p>
              <div className="flex-row" style={{ gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                <Link to="/privacy" className="link-editorial">
                  {t('سياسة الخصوصية', 'Privacy Policy')}
                </Link>
                <a
                  href={release.releasePageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-editorial"
                >
                  {t('صفحة الإصدار على GitHub', 'GitHub Release Page')}
                </a>
              </div>
            </div>

            <div className="download-qr-card">
              <img
                src="/images/download-qr.svg"
                alt={t('رمز QR لصفحة تحميل تطبيق مَقَام', 'QR code for MAQAM download page')}
                width={176}
                height={176}
                loading="lazy"
              />
              <span className="tabular muted" style={{ fontSize: '0.78rem' }} dir="ltr">
                maqama.cloud.run/download
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Installation Guides */}
      <section className="section section-basalt hairline-b" id="install-guides">
        <div className="container stack-md">
          <div className="stack-xs">
            <span className="eyebrow">{t('التثبيت الآمن', 'Safe Installation')}</span>
            <h2 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.4rem)', margin: 0 }}>
              {t('خطوات التثبيت حسب جهازك', 'Installation Guide')}
            </h2>
          </div>

          <div className="interior-tabs">
            {(
              [
                ['android', t('Android (APK / PWA)', 'Android (APK / PWA)'), Smartphone],
                ['ios', t('iPhone / iPad (PWA)', 'iPhone / iPad (PWA)'), Smartphone],
                ['desktop', t('الكمبيوتر (PWA)', 'Desktop (PWA)'), Monitor],
              ] as Array<[GuideTab, string, React.FC<{ size?: number }>]>
            ).map(([k, label, Icon]) => (
              <button
                key={k}
                type="button"
                className={`interior-tab ${guideTab === k ? 'active' : ''}`}
                onClick={() => setGuideTab(k)}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>

          <div className="download-guide-panel">
            {guideTab === 'android' && (
              <ol className="download-steps">
                <li>{t('اضغط على زر «تحميل APK لـ Android» أعلاه لتنزيل الملف الموقّع من GitHub.', 'Tap “Download Android APK” above to fetch the signed installer.')}</li>
                <li>{t('تحقق اختيارياً من بصمة SHA-256 أدناه للتأكد من سلامة الملف وعدم تعديله.', 'Optionally verify the SHA-256 digest below to confirm file integrity.')}</li>
                <li>{t('عند فتح الملف لأول مرة، وافق على «السماح بالتثبيت من هذا المصدر» للمتصفح فقط.', 'On first install, allow “Install from this source” for your browser.')}</li>
                <li>{t('عند توفر تحديث مستقبلي، ثبّته فوق النسخة الحالية مباشرة للحفاظ على المفضلة والإعدادات.', 'When updating later, install directly over the existing app to keep saved data.')}</li>
              </ol>
            )}
            {guideTab === 'ios' && (
              <ol className="download-steps">
                <li>{t('افتح الرابط https://maqama.cloud.run داخل متصفح Safari.', 'Open https://maqama.cloud.run inside Safari.')}</li>
                <li>{t('اضغط على أيقونة المشاركة في شريط Safari السفلي.', 'Tap the Share icon in the Safari toolbar.')}</li>
                <li>{t('اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).', 'Select “Add to Home Screen”.')}</li>
                <li>{t('اضغط «إضافة» ليظهر تطبيق مَقَام بأيقونته الرسمية ويعمل بملء الشاشة.', 'Tap “Add” to launch MAQAM full-screen from your home screen.')}</li>
              </ol>
            )}
            {guideTab === 'desktop' && (
              <ol className="download-steps">
                <li>{t('في Chrome أو Edge، اضغط زر «تثبيت التطبيق» في شريط العنوان أو أسفل الموقع.', 'In Chrome or Edge, click “Install App” in the address bar or footer.')}</li>
                <li>{t('أو امسح رمز QR أعلاه لفتح الصفحة مباشرة على هاتفك.', 'Or scan the QR code above to open this page directly on your phone.')}</li>
                <li>{t('يعمل التطبيق بنافذة مستقلة وتحديثات تلقائية عبر الإنترنت مع حفظ الملفات الأساسية.', 'The app runs in its own window with automatic updates and offline shell caching.')}</li>
              </ol>
            )}
          </div>
        </div>
      </section>

      {/* Changelog, Integrity Verification & Rollback */}
      <section className="section hairline-b">
        <div className="container stack-lg">
          <div className="split-grid">
            <div className="stack-md">
              <span className="eyebrow">{t('سجل التحديثات', 'Changelog')}</span>
              <h2 style={{ fontSize: '1.85rem', margin: 0 }}>
                {t(`الجديد في الإصدار ${release.versionName}`, `What’s New in v${release.versionName}`)}
              </h2>
              <ul className="update-changelog">
                {notes.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>

            <div className="download-verify-box stack-sm">
              <div className="flex-row" style={{ gap: '0.5rem' }}>
                <ShieldCheck size={18} color="#B8935A" />
                <h3 style={{ fontSize: '1.25rem', margin: 0 }}>{t('التحقق من سلامة الملف', 'Integrity & Signing')}</h3>
              </div>

              <div className="download-hash-item">
                <span className="muted" style={{ fontSize: '0.78rem' }}>APK SHA-256</span>
                <div className="download-hash-row">
                  <code dir="ltr">{release.sha256 || 'pending'}</code>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => copyText('apk', release.sha256)}
                    aria-label={t('نسخ SHA-256', 'Copy SHA-256')}
                    disabled={!release.sha256}
                  >
                    {copiedKey === 'apk' ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>

              <div className="download-hash-item">
                <span className="muted" style={{ fontSize: '0.78rem' }}>{t('بصمة شهادة التوقيع (SHA-256)', 'Signing Cert SHA-256')}</span>
                <div className="download-hash-row">
                  <code dir="ltr">{release.signingCertSha256}</code>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => copyText('cert', release.signingCertSha256)}
                    aria-label={t('نسخ بصمة الشهادة', 'Copy cert digest')}
                  >
                    {copiedKey === 'cert' ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>

              <div className="download-hash-item">
                <span className="muted" style={{ fontSize: '0.78rem' }}>AAB SHA-256 ({release.aabFileSizeLabel})</span>
                <div className="download-hash-row">
                  <code dir="ltr">{release.aabSha256 || 'pending'}</code>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => copyText('aab', release.aabSha256)}
                    aria-label={t('نسخ AAB SHA-256', 'Copy AAB SHA-256')}
                    disabled={!release.aabSha256}
                  >
                    {copiedKey === 'aab' ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </div>

              <p className="muted" style={{ fontSize: '0.78rem', margin: 0 }}>
                {t(
                  `أقل إصدار مدعوم: ${release.minimumSupportedVersion} · الإصدار المثبت لديك: ${APP_VERSION_NAME} (code ${APP_VERSION_CODE})`,
                  `Minimum supported: ${release.minimumSupportedVersion} · Current web/app build: ${APP_VERSION_NAME} (code ${APP_VERSION_CODE})`
                )}
              </p>
              {release.aabUrl && (
                <a href={release.aabUrl} className="link-editorial" style={{ fontSize: '0.84rem' }}>
                  {t(`تحميل حزمة AAB الموقّعة (${release.aabFileSizeLabel})`, `Download Signed AAB (${release.aabFileSizeLabel})`)}
                </a>
              )}
            </div>
          </div>

          {release.previousVersions.length > 0 && (
            <div className="stack-sm">
              <div className="flex-row" style={{ gap: '0.5rem' }}>
                <History size={17} color="#B8935A" />
                <h3 style={{ fontSize: '1.35rem', margin: 0 }}>
                  {t('الإصدارات السابقة (للتراجع الآمن)', 'Previous Versions (Rollback)')}
                </h3>
              </div>
              <p className="muted" style={{ fontSize: '0.82rem', margin: 0, lineHeight: 1.65 }}>
                {t(
                  'ملاحظة التراجع على Android: لا يسمح نظام Android بتثبيت versionCode أقدم فوق إصدار أحدث مباشرة؛ يتطلب الرجوع إلغاء التثبيت أولاً أو إعادة بناء النسخة القديمة برقم versionCode أعلى.',
                  'Android rollback note: Android prevents installing an older versionCode directly over a newer one. Rolling back requires uninstalling first or rebuilding the older version with a higher versionCode.'
                )}
              </p>
              <div className="table-wrap">
                <table className="editorial-table">
                  <thead>
                    <tr>
                      <th>{t('الإصدار', 'Version')}</th>
                      <th>{t('البنية', 'Architecture')}</th>
                      <th>{t('التاريخ', 'Date')}</th>
                      <th>{t('الحجم', 'Size')}</th>
                      <th>SHA-256</th>
                      <th>{t('تحميل', 'Download')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {release.previousVersions.map((v) => (
                      <tr key={v.versionCode}>
                        <td className="tabular" dir="ltr">v{v.versionName} ({v.versionCode})</td>
                        <td className="muted" style={{ fontSize: '0.82rem' }}>{v.architecture || 'Capacitor WebView'}</td>
                        <td className="tabular" dir="ltr">{v.releaseDate}</td>
                        <td className="tabular" dir="ltr">{v.fileSizeLabel}</td>
                        <td className="tabular muted" dir="ltr" style={{ fontSize: '0.78rem' }}>
                          {v.sha256.slice(0, 12)}…{v.sha256.slice(-8)}
                        </td>
                        <td>
                          <a href={v.downloadUrl} className="link-editorial">
                            APK
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
