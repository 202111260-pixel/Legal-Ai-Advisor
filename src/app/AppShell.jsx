import { useEffect, useState } from 'react';
import { Stepper, navigate } from './components/AppChrome.jsx';
import NewCase from './NewCase.jsx';
import AnalysisResult from './AnalysisResult.jsx';
import CasesRegistry from './CasesRegistry.jsx';
import ReportPage from './ReportPage.jsx';
import Forecast from './Forecast.jsx';
import PrefToggle from '../components/PrefToggle.jsx';
import { usePrefs } from './lib/preferences.jsx';
import { getCase } from './lib/cases.js';

/**
 * AppShell — investigator console chrome.
 * Owns path-based routing inside /app/* and holds the active analysis
 * session in memory so Page 3 → Page 4 doesn't need a backend.
 */
export default function AppShell() {
  const [path, setPath] = useState(window.location.pathname);
  const [search, setSearch] = useState(window.location.search);
  const [session, setSession] = useState(null);
  const { t } = usePrefs();

  useEffect(() => {
    const onNav = () => { setPath(window.location.pathname); setSearch(window.location.search); };
    window.addEventListener('popstate', onNav);
    window.addEventListener('app:nav', onNav);
    return () => {
      window.removeEventListener('popstate', onNav);
      window.removeEventListener('app:nav', onNav);
    };
  }, []);

  /* shortcuts */
  useEffect(() => {
    const onKey = (e) => {
      if (e.target?.tagName === 'TEXTAREA' || e.target?.tagName === 'INPUT' || e.target?.tagName === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Escape')             navigate('/');
      else if (e.key === 'n' || e.key === 'N') navigate('/app/new-case');
      else if (e.key === 'j' || e.key === 'J') navigate('/app/cases');
      else if (e.key === 'f' || e.key === 'F') navigate('/app/forecast');
      else if (e.key === 'p' || e.key === 'P') {
        if (path.endsWith('/report')) window.print();
        else if (session?.id || session?.ts) navigate(`/app/report?id=${encodeURIComponent(session.id || '')}`);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [path, session]);

  /* derive route */
  const route =
    path.endsWith('/forecast')  ? 'forecast'  :
    path.endsWith('/report')    ? 'report'    :
    path.endsWith('/cases')     ? 'cases'     :
    path.endsWith('/result')    ? 'result'    :
                                  'intake';

  const active =
    route === 'report'    ? 'report'   :
    route === 'result'    ? 'analysis' :
    route === 'cases'     ? 'analysis' :
    route === 'forecast'  ? 'analysis' :
                            'intake';

  /* if we land on /app/result?id=… without an in-memory session, hydrate from store */
  useEffect(() => {
    if (route !== 'result') return;
    if (session) return;
    const id = new URLSearchParams(search).get('id');
    if (!id) return;
    const c = getCase(id);
    if (c) setSession(c);
  }, [route, search, session]);

  return (
    <div className="relative min-h-screen bg-ink-900 text-ink-100">
      {/* ── Top bar ── */}
      <header className="sticky top-0 z-30 backdrop-blur bg-ink-900/85 print:hidden">
        <div className="px-6 sm:px-10 lg:px-16 py-5 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <button
              onClick={() => navigate('/')}
              className="font-mono text-[10px] tracking-[0.32em] uppercase text-ember-500/65 hover:text-ember-400 transition-colors"
            >
              ↩ {t('shell.exit')}
            </button>
            <span className="h-3 w-px bg-ember-500/30" />
            <span className="font-display text-[19px] tracking-tight text-ink-100 truncate">
              Al-Qadiyya
              <span className="text-ember-500/55 font-mono text-[12px] tracking-[0.22em] uppercase ml-2">· {t('shell.console')}</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-5 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55">
            <button onClick={() => navigate('/app/forecast')}
              className={`hover:text-ember-300 transition-colors ${route === 'forecast' ? 'text-ember-300' : ''}`}>
              {t({ en: 'FORECAST', ar: 'خريطة التنبؤ' })}
            </button>
            <span className="h-3 w-px bg-ember-500/30" />
            <button onClick={() => navigate('/app/cases')}
              className={`hover:text-ember-300 transition-colors ${route === 'cases' ? 'text-ember-300' : ''}`}>
              {t({ en: 'DOCKET', ar: 'السجل' })}
            </button>
            <span className="h-3 w-px bg-ember-500/30" />
            <span>{t('shell.officer')}</span>
            <span className="h-3 w-px bg-ember-500/30" />
            <span>{t('shell.division')}</span>
            <span className="h-3 w-px bg-ember-500/30" />
            <PrefToggle variant="chrome" />
          </div>
        </div>
        <Stepper active={active} />
      </header>

      <main>
        {route === 'forecast' ? (
          <Forecast />
        ) : route === 'cases' ? (
          <CasesRegistry onSelect={(c) => setSession(c)} />
        ) : route === 'report' ? (
          <ReportPage />
        ) : route === 'result' ? (
          <AnalysisResult session={session} onReset={() => setSession(null)} />
        ) : (
          <NewCase
            onResult={(s) => {
              setSession(s);
              navigate('/app/result');
            }}
          />
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-ember-500/15 mt-16 print:hidden">
        <div className="px-6 sm:px-10 lg:px-16 py-6 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/45">
          <span>RD 12/2011 · 64/2008 · 7/2018 · 6/2022</span>
          <span>{t('shell.footer1')}</span>
          <span className="tnum">{t('shell.footer2')}</span>
        </div>
      </footer>
    </div>
  );
}

