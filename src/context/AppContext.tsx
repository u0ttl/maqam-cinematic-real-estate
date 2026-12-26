import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { Lang, SiteContentMap } from '../types';
import { api } from '../api';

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
      return JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [compareList, setCompareList] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(CMP_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [content, setContent] = useState<SiteContentMap>({});
  const [toast, setToast] = useState<string | null>(null);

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

  const toggleFavorite = (code: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(code);
      const next = exists ? prev.filter((c) => c !== code) : [...prev, code];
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
        new Intl.NumberFormat(lang === 'ar' ? 'en-US' : 'en-US', {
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
    }),
    [lang, favorites, compareList, content, toast]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
