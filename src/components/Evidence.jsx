import { motion } from 'framer-motion';
import { Section, Eyebrow, Reveal } from './ui.jsx';

export default function Evidence() {
  return (
    <Section className="py-24 sm:py-32 border-t border-ink-700/40">
      <div className="grid lg:grid-cols-12 gap-y-14 gap-x-10">
        <div className="lg:col-span-4">
          <Eyebrow num={1}>The Problem</Eyebrow>
          <Reveal>
            <h2 className="mt-5 font-display text-[40px] sm:text-[52px] leading-[1.02] text-ink-50 font-semibold tracking-[-0.02em]">
              Investigators don’t lack skill.
              <br />
              <em className="not-italic text-ember-400">They lack time.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-7 max-w-[44ch] text-[16px] leading-[1.85] text-ink-300">
              On every cybercrime report, an officer burns hours flipping through
              the statute book, matching articles, drafting an official letter,
              and hunting for similar precedents. The cost is procedural delay —
              and digital evidence is the most time-perishable kind.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-10 max-w-[42ch] border-l-2 border-ember-500/60 pl-5 text-[15px] leading-[1.7] text-ink-300 italic">
              “We don’t need another dashboard. We need our hours back.”
              <div className="mt-3 not-italic font-mono text-[10px] tracking-[0.22em] uppercase text-ink-500">
                — Cybercrime division, field interview, 2025
              </div>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-8 grid sm:grid-cols-2 gap-6">
          <Comparison
            tone="before"
            title="Without Al-Qadiyya"
            kicker="Manual workflow"
            items={[
              { t: 'Reading the statute by hand',     v: 'up to 3 hrs' },
              { t: 'Drafting the report from scratch', v: 'up to 2 hrs' },
              { t: 'Searching for similar cases',      v: 'no guarantee' },
              { t: 'Risk of mis-cited article',        v: 'high' },
            ]}
          />
          <Comparison
            tone="after"
            title="With Al-Qadiyya"
            kicker="AI-assisted workflow"
            items={[
              { t: 'Instant classification',          v: '< 30 sec' },
              { t: 'Statute pinned with source',      v: 'automatic' },
              { t: 'Precedents from local archive',   v: 'ranked by relevance' },
              { t: 'Officer-reviewed final report',   v: 'signed PDF' },
            ]}
          />
        </div>
      </div>
    </Section>
  );
}

function Comparison({ tone, title, kicker, items }) {
  const isAfter = tone === 'after';
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      className={`relative overflow-hidden p-7 sm:p-8 ${
        isAfter
          ? 'bg-ink-850 ring-1 ring-ember-500/40'
          : 'bg-ink-900 ring-1 ring-ink-700/50'
      }`}
      style={{
        clipPath:
          'polygon(0 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%)',
      }}
    >
      {isAfter && (
        <div
          aria-hidden
          className="absolute -top-20 -right-20 h-56 w-56 rounded-full opacity-50 blur-3xl"
          style={{ background: 'oklch(0.62 0.18 45 / 0.4)' }}
        />
      )}
      <div className="relative">
        <div className="flex items-center justify-between">
          <span
            className={`text-[10px] tracking-[0.22em] uppercase font-mono ${
              isAfter ? 'text-ember-400' : 'text-ink-500'
            }`}
          >
            {kicker}
          </span>
          {isAfter && (
            <span className="text-[10px] tracking-[0.18em] uppercase font-mono text-ember-400/80">
              Recommended
            </span>
          )}
        </div>
        <h3
          className={`mt-3 font-display text-[28px] sm:text-[32px] font-semibold leading-tight tracking-[-0.02em] ${
            isAfter ? 'text-ink-50' : 'text-ink-300'
          }`}
        >
          {title}
        </h3>

        <ul className="mt-7 divide-y divide-ink-700/40">
          {items.map((it) => (
            <li
              key={it.t}
              className="flex items-baseline justify-between gap-4 py-3 text-[14px]"
            >
              <span className={isAfter ? 'text-ink-100' : 'text-ink-300'}>{it.t}</span>
              <span
                className={`font-mono tnum text-[12px] tracking-wide ${
                  isAfter ? 'text-ember-400' : 'text-ink-500'
                }`}
              >
                {it.v}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}
