import React, { useEffect, useState } from 'react';
import { ArrowDownToLine, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import {
  APP_VERSION_CODE,
  APP_VERSION_NAME,
  RELEASE_MANIFEST_URL,
  type ReleaseManifest,
} from '../lib/appVersion';
import { openExternalUrl } from '../lib/nativeActions';
import { useApp } from '../context/AppContext';

const DISMISSED_KEY = 'maqam_dismissed_update_code';

export const UpdatePrompt: React.FC = () => {
  const { lang, t, showToast } = useApp();
  const [update, setUpdate] = useState<ReleaseManifest | null>(null);
  const [visible, setVisible] = useState(false);

  const checkRelease = async (manual = false) => {
    try {
      const isNative = Capacitor.isNativePlatform();
      const url = isNative ? RELEASE_MANIFEST_URL : '/release.json';
      const res = await fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const manifest = (await res.json()) as ReleaseManifest;
      if (!manifest || typeof manifest.versionCode !== 'number') return;

      const dismissedCode = Number(localStorage.getItem(DISMISSED_KEY) || 0);
      const isPreview = new URLSearchParams(window.location.search).get('previewUpdate') === '1';

      if (manifest.versionCode > APP_VERSION_CODE && (manual || manifest.versionCode > dismissedCode)) {
        setUpdate(manifest);
        setVisible(true);
      } else if (isPreview) {
        setUpdate(manifest);
        setVisible(true);
      } else if (manual) {
        showToast(
          t(
            `أنت تستخدم أحدث إصدار (${APP_VERSION_NAME})`,
            `You are running the latest version (${APP_VERSION_NAME})`
          )
        );
      }
    } catch {
      if (manual) {
        showToast(
          t(
            'تعذر التحقق من التحديثات — تحقق من اتصال الإنترنت.',
            'Could not check for updates — please check your connection.'
          )
        );
      }
    }
  };

  useEffect(() => {
    const isNative = Capacitor.isNativePlatform();
    const isPreview = new URLSearchParams(window.location.search).get('previewUpdate') === '1';
    if (!isNative && !isPreview) return;

    const timer = window.setTimeout(() => void checkRelease(false), 1800);
    const onOnline = () => void checkRelease(false);
    window.addEventListener('online', onOnline);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (!visible || !update) return null;

  const isPreviewMode = update.versionCode <= APP_VERSION_CODE;
  const notes = lang === 'ar' ? update.changelog.ar : update.changelog.en;

  const handleDismiss = () => {
    if (!isPreviewMode) {
      localStorage.setItem(DISMISSED_KEY, String(update.versionCode));
    }
    setVisible(false);
  };

  const handleDownload = async () => {
    await openExternalUrl(update.downloadUrl);
    showToast(
      t(
        'تم فتح رابط التحميل الآمن — احتفظ ببياناتك بتثبيت التحديث فوق النسخة الحالية.',
        'Opened official download — install over the current version to keep your data.'
      )
    );
  };

  return (
    <div className="update-prompt-backdrop" role="dialog" aria-modal="true" aria-label={t('تحديث التطبيق متوفر', 'App update available')}>
      <div className="update-prompt-card">
        <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
          <div className="flex-row" style={{ gap: '0.5rem' }}>
            <RefreshCw size={16} color="#D8BC8E" />
            <strong style={{ fontSize: '1.05rem' }}>
              {isPreviewMode
                ? t('معاينة نظام التحديثات', 'Update Prompt Preview')
                : update.isBeta
                ? t(`إصدار تجريبي جديد متاح — v${update.versionName}`, `Beta Update Available — v${update.versionName}`)
                : t(`تحديث جديد متاح — v${update.versionName}`, `Update Available — v${update.versionName}`)}
            </strong>
          </div>
          <button type="button" className="icon-btn" onClick={handleDismiss} aria-label={t('إغلاق', 'Close')}>
            <X size={16} />
          </button>
        </div>

        <p className="muted" style={{ fontSize: '0.88rem', margin: '0 0 0.9rem', lineHeight: 1.65 }}>
          {update.migrationNote
            ? t(update.migrationNote.ar, update.migrationNote.en)
            : t(
                `الإصدار ${update.versionName} (${update.fileSizeLabel}) متاح الآن. سيتم الاحتفاظ بجميع تفضيلاتك وقوائم المفضلة والمقارنة عند تثبيته فوق النسخة الحالية.`,
                `Version ${update.versionName} (${update.fileSizeLabel}) is ready. All your favorites, comparisons, and settings are preserved when installing over your current build.`
              )}
        </p>

        <ul className="update-changelog">
          {notes.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>

        <div className="update-hash-note">
          <ShieldCheck size={14} color="#B8935A" />
          <span className="tabular" dir="ltr">
            SHA-256: {update.sha256 ? `${update.sha256.slice(0, 16)}…${update.sha256.slice(-8)}` : 'pending'}
          </span>
        </div>

        <div className="flex-row" style={{ gap: '0.6rem', marginTop: '1.1rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleDownload}>
            <ArrowDownToLine size={15} />
            <span>{t('تحميل التحديث الآمن', 'Download Update')}</span>
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleDismiss}>
            {t('لاحقاً', 'Later')}
          </button>
        </div>
      </div>
    </div>
  );
};
