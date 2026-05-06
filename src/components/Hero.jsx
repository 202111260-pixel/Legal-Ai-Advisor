import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import AnalysisDemo from './AnalysisDemo.jsx';
import { Section } from './ui.jsx';

export default function Hero() {
  return (
    <Section id="top" className="relative pt-14 sm:pt-20 lg:pt-24 pb-24 lg:pb-32">
      {/* committed warm lamp glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[640px] w-[1100px] rounded-full opacity-60 blur-[120px]"
        style={{
          background:
            'radial-gradient(closest-side, oklch(0.62 0.18 45 / 0.55), oklch(0.18 0.02 60 / 0) 70%)',
        }}
      />
      <HorizonGrid />
      <FingerprintGhost />

      {/* Press-style top rule with case ID */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative mb-12 flex items-center justify-between gap-6 border-b border-ink-700/50 pb-3 font-mono text-[10px] tracking-[0.22em] uppercase text-ink-500"
      >
        <span>Vol. I &nbsp;·&nbsp; Issue 01</span>
        <span className="hidden sm:inline">Royal Decree 12 / 2011 — Cybercrime Law</span>
        <span className="tnum">FILE / 2026-Ω-0001</span>
      </motion.div>

      <div className="relative grid lg:grid-cols-12 gap-x-10 gap-y-14 items-start">
        {/* LEFT — editorial copy */}
        <div className="lg:col-span-7 relative">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-3 text-[11px] tracking-[0.22em] uppercase font-mono text-ember-400 mb-7"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-ember-500 animate-pulse" />
            <span>Forensic AI · Cybercrime division</span>
            <span className="text-ink-600">·</span>
            <span className="text-ink-500">CERT Oman aligned</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
            className="font-display font-semibold text-ink-50 leading-[0.98] tracking-[-0.025em] text-[52px] sm:text-[72px] lg:text-[92px]"
          >
            From a written
            <br />
            <em className="italic text-ember-400 font-normal">
              statement
            </em>{' '}
            to an
            <br />
            <span className="relative inline-block">
              official case file<UnderscoreFlourish />
            </span>
            <br />
            <span className="text-ink-300 italic font-normal">in two minutes.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.18 }}
            className="mt-9 max-w-[58ch] text-[16px] sm:text-[18px] leading-[1.8] text-ink-300"
          >
            <span className="text-ink-100 font-medium">Al-Qadiyya</span> is a forensic
            reasoning engine for the Royal Oman Police — it reads a free-text crime
            statement, classifies the offence, anchors it to the exact article of
            <span className="text-ink-100"> Royal Decree 12 / 2011</span>, retrieves
            similar precedents from the local archive, and drafts an official
            bilingual case file for the investigator to review and sign.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.32 }}
            className="mt-10 flex flex-wrap items-center gap-5"
          >
            <a
              href="#analysis"
              className="btn-warm group inline-flex items-center gap-3 bg-ember-500 hover:bg-ember-400 text-ink-950 px-6 py-3.5 rounded-sm text-[14px] font-semibold tracking-wide"
            >
              <Sparkles size={16} className="text-ink-950" />
              See it analyse a real case
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#how"
              className="group inline-flex items-center gap-3 text-[14px] text-ink-300 hover:text-ink-50 transition-colors"
            >
              <span className="h-px w-10 bg-ink-600 group-hover:bg-ember-500 transition-colors" />
              How the method works
            </a>
          </motion.div>

          {/* trust strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.55 }}
            className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-5 max-w-[680px] border-t border-ink-700/40 pt-7"
          >
            {TRUST.map((t) => (
              <div key={t.label} className="leading-tight">
                <div className="font-display text-[15px] text-ink-100 font-medium">
                  {t.label}
                </div>
                <div
                  className="text-[10px] tracking-[0.18em] uppercase font-mono text-ink-500 mt-1"
                  dir="rtl"
                  style={{ fontFamily: 'var(--font-display-ar)', letterSpacing: 0 }}
                >
                  {t.ar}
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* RIGHT — live case file demo */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
          className="lg:col-span-5 lg:pt-2"
        >
          <AnalysisDemo variant="compact" />
          <div className="mt-4 text-center text-[10px] font-mono tracking-[0.22em] uppercase text-ink-500">
            Live demo · auto-cycling · 3 real scenarios
          </div>
        </motion.div>
      </div>
    </Section>
  );
}

function HorizonGrid() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-[420px] w-full opacity-[0.06]"
      preserveAspectRatio="none"
      viewBox="0 0 1280 420"
    >
      <defs>
        <linearGradient id="fadev" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="oklch(0.94 0.008 78)" />
          <stop offset="100%" stopColor="oklch(0.94 0.008 78)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g stroke="url(#fadev)" strokeWidth="1">
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 32} x2="1280" y2={i * 32} />
        ))}
        {Array.from({ length: 18 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 80} y1="0" x2={i * 80} y2="420" />
        ))}
      </g>
    </svg>
  );
}

function UnderscoreFlourish() {
  return (
    <svg
      aria-hidden
      className="absolute -bottom-3 left-0 right-0 h-3 w-full text-ember-500"
      viewBox="0 0 200 12"
      preserveAspectRatio="none"
      fill="none"
    >
      <motion.path
        d="M2 8 C 40 2, 80 12, 120 6 S 196 4, 198 8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.4, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
      />
    </svg>
  );
}

const TRUST = [
  { label: 'Royal Oman Police',     ar: 'شرطة عُمان السلطانية' },
  { label: 'CERT Oman aligned',      ar: 'الفريق الوطني للاستجابة' },
  { label: 'Cybercrime Law 12/2011', ar: 'مرسوم سلطاني ١٢ ⁄ ٢٠١١' },
  { label: 'Vision 2040',            ar: 'رؤية عُمان ٢٠٤٠' },
];

function FingerprintGhost() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute -left-32 top-[80px] h-[720px] w-[720px] opacity-[0.10]"
      viewBox="0 0 200 200"
      fill="none"
      style={{ filter: 'blur(0.3px)' }}
    >
      <g stroke="oklch(0.79 0.15 58)" strokeWidth="0.6" strokeLinecap="round" fill="none">
        {/* concentric fingerprint ridges — hand-traced asymmetric loops */}
        <path d="M100 24 C 60 24, 38 60, 38 100 C 38 140, 60 176, 100 176" />
        <path d="M100 32 C 66 32, 46 64, 46 100 C 46 134, 66 168, 100 168" />
        <path d="M100 40 C 72 40, 54 70, 54 100 C 54 130, 72 160, 100 160" />
        <path d="M100 48 C 76 48, 62 74, 62 100 C 62 126, 76 152, 100 152" />
        <path d="M100 56 C 82 56, 70 76, 70 100 C 70 124, 82 144, 100 144" />
        <path d="M100 64 C 88 64, 78 80, 78 100 C 78 120, 88 136, 100 136" />
        <path d="M100 72 C 92 72, 86 84, 86 100 C 86 116, 92 128, 100 128" />
        <path d="M100 82 C 96 82, 94 90, 94 100 C 94 110, 96 118, 100 118" />
        {/* breaks / minutiae */}
        <path d="M44 70 L 60 80" />
        <path d="M156 70 L 140 80" />
        <path d="M44 130 L 60 120" />
        <path d="M156 130 L 140 120" />
        <path d="M100 12 L 100 22" />
      </g>
    </svg>
  );
}

