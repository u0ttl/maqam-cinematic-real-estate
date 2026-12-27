import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, onSnapshot, setDoc, type Unsubscribe } from 'firebase/firestore';
import type { Lang, SiteContentMap } from '../types';
import { api } from '../api';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
  signInWithGooglePopup,
  signOutFirebase,
} from '../lib/firebase';

interface AppContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  t: (ar: string, en: string) => string;
  formatPrice: (usd: number) => string;
  formatNumber: (n: number) => string;
  favorites: string[];
  toggleFavorite: (code: string) => void;
  isFavorite: (code: string) => boolean;
  compareList: string[];
  toggleCompare: (code: string) => void;
  clearCompare: () => void;
  content: SiteContentMap;
  refreshContent: () => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
  user: User | null;
  authReady: boolean;
  signInGoogle: () => Promise<User | null>;
  signOutGoogle: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const FAV_KEY = 'maqam_favorites_v1';
const CMP_KEY = 'maqam_compare_v1';
const LANG_KEY = 'maqam_lang_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'en' ? 'en' : 'ar';
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.slice(0, 50) : [];
    } catch {
      return [];
    }
  });

  const [compareList, setCompareList] = useState<string[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(CMP_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
    } catch {
      return [];
    }
  });

  const [content, setContent] = useState<SiteContentMap>({});
  const [toast, setToast] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const skipNextRemoteSyncRef = useRef(false);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem(LANG_KEY, l);
  };

  const toggleLang = () => setLang(lang === 'ar' ? 'en' : 'ar');

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(CMP_KEY, JSON.stringify(compareList));
  }, [compareList]);

  // Listen to Firebase Auth state and attach owner-only Firestore shortlist listener when signed in
  useEffect(() => {
    let unsubDoc: Unsubscribe | null = null;
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      unsubDoc?.();
      unsubDoc = null;
      setUser(u);
      setAuthReady(true);

      if (!u) return;

      const userRef = doc(db, 'users', u.uid);
      unsubDoc = onSnapshot(
        userRef,
        (snap) => {
          if (!snap.exists()) return;
          const data = snap.data();
          skipNextRemoteSyncRef.current = true;
          if (Array.isArray(data?.favorites)) {
            setFavorites(data.favorites.slice(0, 50));
          }
          if (Array.isArray(data?.compareList)) {
            setCompareList(data.compareList.slice(0, 3));
          }
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.GET, `users/${u.uid}`);
          } catch {
            // Surface in console via handleFirestoreError without crashing browsing UI
          }
        }
      );
    });

    return () => {
      unsubDoc?.();
      unsubAuth();
    };
  }, []);

  const persistUserShortlist = async (nextFavs: string[], nextCompare: string[]) => {
    const u = auth.currentUser;
    if (!u) return;
    const uniqueFavs = Array.from(new Set(nextFavs)).slice(0, 50);
    const uniqueCompare = Array.from(new Set(nextCompare)).slice(0, 3);
    try {
      await setDoc(doc(db, 'users', u.uid), {
        uid: u.uid,
        favorites: uniqueFavs,
        compareList: uniqueCompare,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `users/${u.uid}`);
      } catch {
        // Error already logged with structured FirestoreErrorInfo
      }
    }
  };

  useEffect(() => {
    if (!user) return;
    if (skipNextRemoteSyncRef.current) {
      skipNextRemoteSyncRef.current = false;
      return;
    }
    void persistUserShortlist(favorites, compareList);
  }, [user, favorites, compareList]);

  const refreshContent = async () => {
    try {
      const c = await api.getContent();
      setContent(c);
    } catch {
      // Fallback to inline defaults if API unavailable
    }
  };

  useEffect(() => {
    refreshContent();
  }, []);

  const signInGoogle = async () => {
    const cred = await signInWithGooglePopup();
    if (!cred) return null;
    await persistUserShortlist(favorites, compareList);
    return cred.user;
  };

  const signOutGoogle = async () => {
    await signOutFirebase();
    showToast(lang === 'ar' ? 'تم تسجيل الخروج' : 'Signed out');
  };

  const toggleFavorite = (code: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(code);
      const next = exists ? prev.filter((c) => c !== code) : [...prev, code].slice(0, 50);
      showToast(
        exists
          ? lang === 'ar'
            ? `أُزيلت الوحدة ${code} من المفضلة`
            : `${code} removed from favorites`
          : lang === 'ar'
          ? `أُضيفت الوحدة ${code} إلى المفضلة`
          : `${code} saved to favorites`
      );
      return next;
    });
  };

  const isFavorite = (code: string) => favorites.includes(code);

  const toggleCompare = (code: string) => {
    setCompareList((prev) => {
      if (prev.includes(code)) {
        return prev.filter((c) => c !== code);
      }
      if (prev.length >= 3) {
        showToast(lang === 'ar' ? 'يمكن مقارنة ٣ وحدات كحد أقصى' : 'You can compare up to 3 residences');
        return prev;
      }
      showToast(lang === 'ar' ? `أُضيفت الوحدة ${code} للمقارنة` : `${code} added to comparison`);
      return [...prev, code];
    });
  };

  const clearCompare = () => setCompareList([]);

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t: (ar: string, en: string) => (lang === 'ar' ? ar : en),
      formatPrice: (usd: number) =>
        new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: 0,
        }).format(usd),
      formatNumber: (n: number) => new Intl.NumberFormat('en-US').format(n),
      favorites,
      toggleFavorite,
      isFavorite,
      compareList,
      toggleCompare,
      clearCompare,
      content,
      refreshContent,
      toast,
      showToast,
      user,
      authReady,
      signInGoogle,
      signOutGoogle,
    }),
    [lang, favorites, compareList, content, toast, user, authReady]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
