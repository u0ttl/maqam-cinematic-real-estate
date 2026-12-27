import React, { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { useApp } from '../context/AppContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const InstallAppButton: React.FC<{ variant?: 'footer' | 'drawer' }> = ({ variant = 'footer' }) => {
  const { t } = useApp();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  const isNative = Capacitor.isNativePlatform();
  const isIos =
    typeof navigator !== 'undefined' &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

  useEffect(() => {
    if (isNative) {
      setIsInstalled(true);
      return;
    }
    const checkStandalone = () => {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
      setIsInstalled(standalone);
    };
    checkStandalone();

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [isNative]);

  if (isNative || isInstalled) return null;

  // Show button when browser supports one-tap install prompt OR on iOS Safari
  if (!deferredPrompt && !isIos) return null;

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    if (isIos) {
      setShowIosGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstall}
        className={variant === 'drawer' ? 'btn btn-outline btn-sm' : 'footer-install-btn'}
        id={variant === 'drawer' ? 'btn-install-pwa-drawer' : 'btn-install-pwa'}
      >
        <Download size={15} />
        <span>{t('تثبيت التطبيق', 'Install App')}</span>
      </button>

      {showIosGuide && (
        <div
          className="pwa-ios-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={t('تثبيت تطبيق مَقَام على آيفون', 'Install MAQAM on iPhone')}
          onClick={() => setShowIosGuide(false)}
        >
          <div className="pwa-ios-modal" onClick={(e) => e.stopPropagation()}>
            <div className="flex-between" style={{ marginBottom: '0.75rem' }}>
              <strong style={{ fontSize: '1.05rem' }}>{t('تثبيت مَقَام على جهازك', 'Install MAQAM')}</strong>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowIosGuide(false)}
                aria-label={t('إغلاق', 'Close')}
              >
                <X size={16} />
              </button>
            </div>
            <p className="muted" style={{ fontSize: '0.9rem', lineHeight: 1.75, margin: 0 }}>
              {t(
                'لإضافة التطبيق إلى الشاشة الرئيسية في Safari: اضغط على زر المشاركة ثم اختر «إضافة إلى الشاشة الرئيسية».',
                'To add MAQAM to your home screen in Safari: tap the Share button, then choose “Add to Home Screen”.'
              )}
            </p>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginTop: '1rem',
                color: 'var(--accent-champagne)',
                fontSize: '0.85rem',
              }}
            >
              <Share size={16} />
              <span>{t('المشاركة ← إضافة إلى الشاشة الرئيسية', 'Share → Add to Home Screen')}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
