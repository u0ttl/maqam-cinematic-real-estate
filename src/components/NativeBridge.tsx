import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Network } from '@capacitor/network';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { useApp } from '../context/AppContext';

export const NativeBridge: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useApp();
  const [offline, setOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  // Configure native status bar, splash screen, and back button when running under Capacitor
  useEffect(() => {
    const isNative = Capacitor.isNativePlatform();
    if (!isNative) return;

    document.documentElement.classList.add('is-native-app');

    StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#0E0E0D' }).catch(() => {});

    const hideTimer = window.setTimeout(() => {
      SplashScreen.hide({ fadeOutDuration: 350 }).catch(() => {});
    }, 300);

    return () => window.clearTimeout(hideTimer);
  }, []);

  // Hardware back button (Android)
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const listenerPromise = CapacitorApp.addListener('backButton', () => {
      // Close open dialogs/drawers via Escape first if any modal is visible
      const openDialog = document.querySelector('[role="dialog"]');
      if (openDialog) {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        const closeBtn = openDialog.querySelector('button[aria-label*="إغلاق"], button[aria-label*="Close"]') as HTMLButtonElement | null;
        closeBtn?.click();
        return;
      }

      if (location.pathname !== '/' && window.history.length > 1) {
        navigate(-1);
      } else if (location.pathname !== '/') {
        navigate('/');
      } else {
        CapacitorApp.exitApp();
      }
    });

    return () => {
      listenerPromise.then((h) => h.remove()).catch(() => {});
    };
  }, [location.pathname, navigate]);

  // Real-time connectivity monitor (native + web/PWA)
  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    let removeNative: (() => void) | null = null;
    if (Capacitor.isNativePlatform()) {
      Network.getStatus()
        .then((s) => setOffline(!s.connected))
        .catch(() => {});
      Network.addListener('networkStatusChange', (s) => {
        setOffline(!s.connected);
      })
        .then((handle) => {
          removeNative = () => {
            handle.remove().catch(() => {});
          };
        })
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      removeNative?.();
    };
  }, []);

  if (!offline) return null;

  return (
    <div className="offline-banner" role="status" aria-live="polite">
      <WifiOff size={15} />
      <span>
        {t(
          'أنت غير متصل بالإنترنت — لا يزال بإمكانك تصفح المحتوى المحفوظ. يلزم الاتصال لإرسال الطلبات.',
          'You are offline — cached views remain available. Reconnect to submit requests.'
        )}
      </span>
    </div>
  );
};
