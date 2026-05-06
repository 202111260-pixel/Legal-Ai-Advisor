import { motion } from 'framer-motion';
import {
  ScanSearch,
  Gavel,
  Library,
  Lock,
  FileSignature,
  Languages,
} from 'lucide-react';
import { Section, Eyebrow, Reveal } from './ui.jsx';

/** Asymmetric capability layout — six abilities, no identical card grid. */
export default function Capabilities() {
  return (
    <Section
      id="capabilities"
      className="py-24 sm:py-32 border-t border-ink-700/40 relative"
    >
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
        <div>
          <Eyebrow num={3}>Capabilities</Eyebrow>
          <Reveal>
            <h2 className="mt-5 font-display text-[40px] sm:text-[58px] leading-[1.02] font-semibold text-ink-50 max-w-[18ch] tracking-[-0.022em]">
              Six integrated abilities,
              <br />
              <span className="italic font-normal text-ember-400">not six bolt-on tools.</span>
            </h2>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <p className="max-w-[42ch] text-[15px] leading-[1.85] text-ink-300">
            Each capability covers one stage of the investigation. They
            interlock into a single pipeline — from intake through to a
            sealed, court-ready referral.
          </p>
        </Reveal>
      </div>

      <div className="mt-16 grid grid-cols-12 grid-rows-[auto_auto] gap-5 lg:gap-6">
        <Big {...CAPS[0]} className="col-span-12 lg:col-span-7 row-span-1" />
        <Tall {...CAPS[1]} className="col-span-12 sm:col-span-6 lg:col-span-5" />
        <Wide {...CAPS[2]} className="col-span-12 sm:col-span-6 lg:col-span-4" />
        <Wide {...CAPS[3]} className="col-span-12 sm:col-span-6 lg:col-span-4" />
        <Wide {...CAPS[4]} className="col-span-12 sm:col-span-6 lg:col-span-4" />
        <Tall {...CAPS[5]} className="col-span-12 lg:col-span-12 lg:!h-auto" wideMode />
      </div>
    </Section>
  );
}

const CAPS = [
  {
    icon: ScanSearch,
    title: 'Intelligent Classification',
    body: 'The model extracts forensic entities from a free-text statement, classifies the offence, and reports a calibrated confidence score so officers know when to demand a deeper review.',
    note: '94% accuracy on holdout',
  },
  {
    icon: Gavel,
    title: 'Statute, Pinned to Source',
    body: 'Every classification surfaces the exact article text, the decree number, and the original Arabic wording — alongside an English translation for cross-jurisdictional referrals.',
    note: 'No citation without source',
  },
  {
    icon: Library,
    title: 'Precedent Retrieval',
    body: 'Searches the in-house archive for procedurally similar cases ranked by relevance — to help calibrate proportionality and uncover patterns.',
  },
  {
    icon: Lock,
    title: 'Chain of Custody',
    body: 'Every action — read, edit, export — is written to an append-only audit log signed by the officer’s identity and timestamp.',
  },
  {
    icon: FileSignature,
    title: 'Report Generation',
    body: 'A standardised official report drafted in seconds, reviewed inline, then released as a sealed bilingual PDF with an embedded digital stamp.',
  },
  {
    icon: Languages,
    title: 'Bilingual by Design',
    body: 'Statements are taken in Arabic. Reports are produced in Arabic AND English in parallel — required for INTERPOL referrals and information exchange with peer agencies.',
    note: 'AR / EN parallel output',
  },
];

function Frame({ children, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative bg-ink-850/60 ring-1 ring-ink-700/40 hover:ring-ember-500/40 transition-colors p-7 sm:p-8 overflow-hidden ${className}`}
    >
      <div
        aria-hidden
        className="absolute -top-px -left-px h-3 w-3 border-l border-t border-ember-500/0 group-hover:border-ember-500/60 transition-colors"
      />
      <div
        aria-hidden
        className="absolute -bottom-px -right-px h-3 w-3 border-r border-b border-ember-500/0 group-hover:border-ember-500/60 transition-colors"
      />
      {children}
    </motion.div>
  );
}

function Big({ icon: Icon, title, body, note, className }) {
  return (
    <Frame className={`${className} min-h-[280px]`}>
      <div
        aria-hidden
        className="absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-30 blur-3xl"
        style={{ background: 'oklch(0.62 0.18 45 / 0.5)' }}
      />
      <div className="relative grid sm:grid-cols-[1fr_auto] gap-6 items-end h-full">
        <div>
          <Icon size={28} className="text-ember-400 mb-5" />
          <h3 className="font-display text-[28px] sm:text-[34px] font-semibold leading-[1.05] text-ink-50 tracking-[-0.02em]">
            {title}
          </h3>
          <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.85] text-ink-300">
            {body}
          </p>
        </div>
        {note && (
          <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-ember-400 self-start sm:self-end whitespace-nowrap">
            {note}
          </div>
        )}
      </div>
    </Frame>
  );
}

function Tall({ icon: Icon, title, body, note, className, wideMode }) {
  return (
    <Frame className={`${className} ${wideMode ? '' : 'min-h-[280px]'}`}>
      <div className={wideMode ? 'flex items-center justify-between gap-8 flex-wrap' : ''}>
        <div className={wideMode ? 'max-w-[60ch]' : ''}>
          <Icon size={24} className="text-ember-400 mb-4" />
          <h3 className="font-display text-[22px] sm:text-[26px] font-semibold leading-tight text-ink-50 tracking-[-0.02em]">
            {title}
          </h3>
          <p className="mt-3 text-[14.5px] leading-[1.8] text-ink-300">{body}</p>
          {note && (
            <div className="mt-4 inline-block font-mono text-[10px] tracking-[0.22em] uppercase text-ember-400/90 border-t border-ember-500/30 pt-2">
              {note}
            </div>
          )}
        </div>
        {wideMode && <BilingualPreview />}
      </div>
    </Frame>
  );
}

function Wide({ icon: Icon, title, body, className }) {
  return (
    <Frame className={`${className} min-h-[200px]`}>
      <Icon size={22} className="text-ember-400 mb-4" />
      <h3 className="font-display text-[20px] sm:text-[22px] font-semibold text-ink-50 tracking-[-0.02em]">
        {title}
      </h3>
      <p className="mt-3 text-[14px] leading-[1.8] text-ink-300">{body}</p>
    </Frame>
  );
}

function BilingualPreview() {
  return (
    <div className="flex gap-3 mt-6 lg:mt-0">
      <DocChip lang="ar" />
      <DocChip lang="en" />
    </div>
  );
}

function DocChip({ lang }) {
  const isAr = lang === 'ar';
  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="relative w-[160px] h-[200px] bg-paper-100 text-paper-900 parchment-grain shadow-paper p-3 text-[10px] leading-[1.5] overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-paper-300 pb-1.5">
        <span className="font-mono text-[8px] tracking-widest text-paper-700">
          {isAr ? 'تقرير' : 'REPORT'}
        </span>
        <span className="font-mono text-[8px] text-paper-700">AR · EN</span>
      </div>
      <div className="mt-2 space-y-1.5">
        <span className="block h-1.5 w-3/4 bg-paper-300/80" />
        <span className="block h-1.5 w-full bg-paper-300/60" />
        <span className="block h-1.5 w-5/6 bg-paper-300/60" />
      </div>
      <div className="mt-3 space-y-1">
        {[...Array(7)].map((_, i) => (
          <span key={i} className="block h-[3px] bg-paper-300/40" />
        ))}
      </div>
      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
        <span className="font-mono text-[7px] text-paper-700 tracking-widest">
          {isAr ? '٠١ ⁄ ٠٤' : '01 / 04'}
        </span>
        <div className="h-5 w-5 rounded-full ring-1 ring-seal-500/60" />
      </div>
    </div>
  );
}
