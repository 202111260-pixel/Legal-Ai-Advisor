import { usePrefs } from '../app/lib/preferences.jsx';

/**
 * PrefToggle — compact theme + language switcher.
 * Two pills sharing one hairline rule. Restrained ember for the active state.
 *
 * variant="chrome"   → for the dark console header (default)
 * variant="onLight"  → for the marketing nav (auto-adapts to either bg)
 */
export default function PrefToggle({ variant = 'onLight' }) {
  const { theme, lang, toggleTheme, toggleLang, t } = usePrefs();

  return (
    <div
      className={
        'inline-flex items-center gap-px rounded-sm overflow-hidden ring-1 ring-ember-500/35 ' +
        (variant === 'chrome' ? 'bg-ink-900/40' : 'bg-ink-850/30')
      }
      role="group"
      aria-label={t('prefs.theme') + ' / ' + t('prefs.lang')}
    >
      {/* theme */}
      <button
        type="button"
        onClick={toggleTheme}
        title={t('prefs.theme')}
        aria-label={t('prefs.theme')}
        className="group inline-flex items-center gap-2 px-3 h-8 font-mono text-[10px] tracking-[0.24em] uppercase text-ink-300 hover:text-ember-300 hover:bg-ember-500/10 transition-colors"
      >
        <span aria-hidden className="text-ember-400 text-[12px] leading-none">
          {theme === 'dark' ? '◐' : '◑'}
        </span>
        <span>{theme === 'dark' ? t('prefs.dark') : t('prefs.light')}</span>
      </button>

      <span className="w-px h-5 bg-ember-500/25" aria-hidden />

      {/* language */}
      <button
        type="button"
        onClick={toggleLang}
        title={t('prefs.lang')}
        aria-label={t('prefs.lang')}
        className="group inline-flex items-center gap-2 px-3 h-8 font-mono text-[10px] tracking-[0.24em] uppercase text-ink-300 hover:text-ember-300 hover:bg-ember-500/10 transition-colors"
      >
        <span
          className={
            'tnum ' + (lang === 'en' ? 'text-ember-300' : 'text-ink-500')
          }
        >
          EN
        </span>
        <span className="text-ember-500/55">/</span>
        <span
          className={
            'font-display-ar text-[14px] leading-none ' +
            (lang === 'ar' ? 'text-ember-300' : 'text-ink-500')
          }
        >
          ع
        </span>
      </button>
    </div>
  );
}
