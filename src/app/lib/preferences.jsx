import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';

/**
 * Preferences provider — owns theme (dark|light) and language (en|ar).
 * Persists to localStorage and reflects state on <html> via
 *   data-theme="dark|light"  /  lang="en|ar"  /  dir="ltr|rtl"
 *
 * Components consume strings via:
 *   const { t, lang, theme, toggleTheme, toggleLang } = usePrefs();
 *   t({ en:'Method', ar:'المنهج' })
 */

const PrefsCtx = createContext(null);

const THEME_KEY = 'qadiyya:theme';
const LANG_KEY  = 'qadiyya:lang';

function readInitial(key, fallback, valid) {
  if (typeof window === 'undefined') return fallback;
  const v = window.localStorage.getItem(key);
  return v && valid.includes(v) ? v : fallback;
}

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => readInitial(THEME_KEY, 'dark', ['dark', 'light']));
  const [lang,  setLang ] = useState(() => readInitial(LANG_KEY,  'en',   ['en', 'ar']));

  /* reflect state on <html> + persist */
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('data-theme', theme);
    html.style.colorScheme = theme;
    window.localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute('lang', lang);
    html.setAttribute('dir',  lang === 'ar' ? 'rtl' : 'ltr');
    window.localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
  const toggleLang  = useCallback(() => setLang ((l) => (l === 'en'   ? 'ar'    : 'en')),   []);

  /* `t` accepts either a {en,ar} object, or a key from the global dict.
     Components that only know one language can pass the literal pair. */
  const t = useCallback(
    (input, fallback) => {
      if (input == null) return fallback ?? '';
      if (typeof input === 'string') {
        const entry = DICT[input];
        if (!entry) return fallback ?? input;
        return entry[lang] ?? entry.en ?? fallback ?? input;
      }
      if (typeof input === 'object') {
        return input[lang] ?? input.en ?? input.ar ?? fallback ?? '';
      }
      return fallback ?? '';
    },
    [lang],
  );

  const value = useMemo(
    () => ({ theme, lang, setTheme, setLang, toggleTheme, toggleLang, t }),
    [theme, lang, toggleTheme, toggleLang, t],
  );

  return <PrefsCtx.Provider value={value}>{children}</PrefsCtx.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsCtx);
  if (!ctx) throw new Error('usePrefs must be used inside <PreferencesProvider>');
  return ctx;
}

/** Global string dictionary — only the chrome / high-visibility surfaces.
 *  Verbatim legal text is NOT translated (that lives in decree.js). */
export const DICT = {
  /* nav */
  'nav.method':       { en: 'Method',        ar: 'المنهج' },
  'nav.engine':       { en: 'The Engine',    ar: 'المحرك' },
  'nav.capabilities': { en: 'Capabilities',  ar: 'القدرات' },
  'nav.anchor':       { en: 'Legal Anchor',  ar: 'المرجع القانوني' },
  'nav.story':        { en: 'Field Case',    ar: 'قضية ميدانية' },
  'nav.demo':         { en: 'Request a demo',ar: 'اطلب عرضًا' },
  'nav.investigator': { en: 'Investigator',  ar: 'المحقق' },
  'nav.openInv':      { en: 'Open Investigator', ar: 'افتح وحدة المحقق' },

  /* console chrome */
  'shell.exit':       { en: 'EXIT',         ar: 'خروج' },
  'shell.console':    { en: 'INVESTIGATOR CONSOLE v0.2', ar: 'وحدة المحقق · إصدار 0.2' },
  'shell.officer':    { en: 'OFFICER · K. AL-RAISI', ar: 'الضابط · ك. الرئيسي' },
  'shell.division':   { en: 'CYBER-DIV · ROP', ar: 'قسم الجرائم الإلكترونية · شرطة عُمان' },
  'shell.case':       { en: 'CASE 2026-Ω-0001', ar: 'قضية 2026-Ω-0001' },
  'shell.footer1':    { en: 'Cybercrime Division · Royal Oman Police', ar: 'قسم الجرائم الإلكترونية · شرطة عُمان السلطانية' },
  'shell.footer2':    { en: 'SHA-256 CHAIN OF CUSTODY ✓', ar: 'سلسلة حيازة SHA-256 ✓' },

  /* stepper */
  'step.intake':      { en: 'INTAKE',     ar: 'الإفادة' },
  'step.recon':       { en: 'RECON',      ar: 'استطلاع' },
  'step.analysis':    { en: 'ANALYSIS',   ar: 'التحليل' },
  'step.report':      { en: 'REPORT',     ar: 'التقرير' },

  /* preferences widget */
  'prefs.theme':      { en: 'Theme',     ar: 'السمة' },
  'prefs.lang':       { en: 'Language',  ar: 'اللغة' },
  'prefs.dark':       { en: 'Dark',      ar: 'داكن' },
  'prefs.light':      { en: 'Light',     ar: 'فاتح' },
  'prefs.en':         { en: 'EN',        ar: 'EN' },
  'prefs.ar':         { en: 'AR',        ar: 'ع' },
};
