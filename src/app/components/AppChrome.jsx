import { motion } from 'framer-motion';
import { usePrefs } from '../lib/preferences.jsx';

/* ──────────────────────────────────────────────────────────────────────────
   APP CHROME — investigator console.
   English-first. Arabic supplements legal text only.
   Restrained ember accent on ink. No cards, no glass, no gradient text.
   ────────────────────────────────────────────────────────────────────────── */

export function navigate(path) {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new Event('app:nav'));
}

/** Top stepper rule: INTAKE → RECON → ANALYSIS → REPORT */
export function Stepper({ active = 'intake' }) {
  const { lang } = usePrefs();
  const steps = [
    { id: 'intake',   en: 'INTAKE',   ar: 'الإفادة',   n: '01' },
    { id: 'recon',    en: 'RECON',    ar: 'استطلاع', n: '02' },
    { id: 'analysis', en: 'ANALYSIS', ar: 'التحليل', n: '03' },
    { id: 'report',   en: 'REPORT',   ar: 'التقرير', n: '04' },
  ];
  const idx = steps.findIndex((s) => s.id === active);
  /* primary = active language; supplement = the other language */
  const primary = (s) => (lang === 'ar' ? s.ar : s.en);
  const supp    = (s) => (lang === 'ar' ? s.en : s.ar);

  return (
    <div className="border-y border-ember-500/15">
      <ol className="grid grid-cols-4">
        {steps.map((s, i) => {
          const state = i < idx ? 'done' : i === idx ? 'on' : 'next';
          return (
            <li
              key={s.id}
              className={[
                'relative px-6 py-4',
                i > 0 && 'border-l border-ember-500/10',
                'flex items-baseline gap-3',
              ].filter(Boolean).join(' ')}
            >
              <span className={`font-mono text-[10px] tracking-[0.22em] tnum ${
                state === 'on' ? 'text-ember-400' :
                state === 'done' ? 'text-ember-500/60' : 'text-ember-500/30'
              }`}>{s.n}</span>
              <span
                className={`text-[15px] tracking-[0.2em] uppercase leading-none ${
                  lang === 'ar' ? 'font-display-ar' : 'font-display'
                } ${
                  state === 'on' ? 'text-ink-100' :
                  state === 'done' ? 'text-ink-300' : 'text-ember-500/40'
                }`}
              >
                {primary(s)}
              </span>
              <span
                className={`hidden md:inline text-[13px] leading-none ${
                  state === 'on' ? 'text-ember-500/70' : 'text-ember-500/25'
                }`}
                style={{ fontFamily: lang === 'ar' ? 'var(--font-display)' : 'var(--font-display-ar), Amiri, serif' }}
              >
                · {supp(s)}
              </span>
              {state === 'on' && (
                <motion.span
                  layoutId="stepper-rule"
                  className="absolute inset-x-0 -bottom-px h-px bg-ember-400"
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              {state === 'done' && (
                <span className="ml-auto font-mono text-[10px] tnum text-ember-500/55">✓</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Mono uppercase keystroke chip. */
export function Kbd({ children }) {
  return (
    <kbd className="inline-flex items-center px-1.5 py-0.5 font-mono text-[10px] tracking-[0.18em] uppercase text-ember-400/85 border border-ember-500/30 rounded-[2px]">
      {children}
    </kbd>
  );
}

/** Tiny mono uppercase label with hairline border — used for kind tags. */
export function MicroTag({ children, color = 'ember' }) {
  const c =
    color === 'seal' ? 'text-seal-500 border-seal-500/40' :
    color === 'ink'  ? 'text-ink-300 border-ink-500/40' :
                       'text-ember-400 border-ember-500/40';
  return (
    <span className={`font-mono text-[9.5px] tracking-[0.22em] uppercase border-b ${c}`}>
      {children}
    </span>
  );
}

/** Section eyebrow used inside app pages. Active language as primary. */
export function AppEyebrow({ en, ar, num }) {
  const { lang } = usePrefs();
  const primary = lang === 'ar' ? ar : en;
  const supp    = lang === 'ar' ? en : ar;
  return (
    <div className="flex items-baseline gap-3 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/70">
      {num != null && <span className="tnum text-ember-400">{String(num).padStart(2, '0')}</span>}
      <span className="text-ink-100" style={lang === 'ar' ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
        {primary}
      </span>
      {supp && (
        <span className="text-ember-500/45 normal-case tracking-tight"
              style={{ fontFamily: lang === 'ar' ? 'var(--font-display), Fraunces, serif' : 'var(--font-display-ar), Amiri, serif' }}>
          · {supp}
        </span>
      )}
      <span className="h-px flex-1 bg-gradient-to-r from-ember-500/30 to-transparent" />
    </div>
  );
}

/** Numeric stat used in case-sheet headers. */
export function StatBlock({ label, value, sub }) {
  return (
    <div className="px-4 py-3">
      <div className="font-mono text-[9px] tracking-[0.28em] uppercase text-ember-500/55">{label}</div>
      <div className="mt-1 font-mono text-[13px] tnum text-ink-100">{value}</div>
      {sub && <div className="mt-0.5 font-mono text-[9.5px] tracking-[0.18em] uppercase text-ember-500/40">{sub}</div>}
    </div>
  );
}
