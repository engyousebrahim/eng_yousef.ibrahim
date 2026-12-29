import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { UI_COPY, type Language, type ThemeId } from '../data/translations';

interface StudioContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  isRtl: boolean;
  t: (typeof UI_COPY)['en'] | (typeof UI_COPY)['ar'];
}

const StudioContext = createContext<StudioContextValue | null>(null);

const LANG_KEY = 'yousef-gis-lang';
const THEME_KEY = 'yousef-gis-theme';

export function StudioProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    if (typeof window === 'undefined') return 'en';
    const stored = window.localStorage.getItem(LANG_KEY);
    return stored === 'ar' || stored === 'en' ? stored : 'en';
  });

  const [theme, setThemeState] = useState<ThemeId>(() => {
    if (typeof window === 'undefined') return 'navy';
    const stored = window.localStorage.getItem(THEME_KEY);
    return stored === 'navy' ||
      stored === 'emerald' ||
      stored === 'amber' ||
      stored === 'light'
      ? stored
      : 'navy';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    window.localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
    window.localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const setLang = (next: Language) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'ar' : 'en'));
  const setTheme = (next: ThemeId) => setThemeState(next);

  return (
    <StudioContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        theme,
        setTheme,
        isRtl: lang === 'ar',
        t: UI_COPY[lang],
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
