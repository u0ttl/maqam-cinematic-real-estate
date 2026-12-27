import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'run.cloud.maqama.app',
  appName: 'MAQAM | مَقَام',
  webDir: 'dist',
  backgroundColor: '#0E0E0D',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor',
    allowNavigation: ['maqama.cloud.run', '*.firebaseapp.com', 'accounts.google.com'],
  },
  android: {
    backgroundColor: '#0E0E0D',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  ios: {
    backgroundColor: '#0E0E0D',
    contentInset: 'automatic',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1400,
      launchAutoHide: true,
      launchFadeOutDuration: 350,
      backgroundColor: '#0E0E0D',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0E0E0D',
      overlaysWebView: false,
    },
  },
};

export default config;
