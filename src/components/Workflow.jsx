import { motion } from 'framer-motion';
import { Section, Eyebrow, Reveal } from './ui.jsx';

const STEPS = [
  {
    n: '01',
    title: 'Receive',
    body: 'The duty officer enters the complaint in natural language — exactly as the citizen told it. No rigid templates, no required fields.',
    tag: 'Intake',
  },
  {
    n: '02',
    title: 'Reason',
    body: 'The model extracts forensic entities: act type, instrument, harm, parties — and matches them against the local statute corpus.',
    tag: 'Analysis',
  },
  {
    n: '03',
    title: 'Anchor',
    body: 'Each classification is pinned to its source: full article text, decree number, issue date. No suggestions without provenance.',
    tag: 'Statute',
  },
  {
    n: '04',
    title: 'File',
    body: 'A formal report is drafted in Arabic and English, reviewed by the officer, then released as a sealed PDF with a chain-of-custody record.',
    tag: 'Release',
  },
];

export default function Workflow() {
  return (
    <Section id="how" className="py-24 sm:py-32 border-t border-ink-700/40 relative">
      <Eyebrow num={2}>The Method</Eyebrow>

      <div className="mt-5 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
        <Reveal>
          <h2 className="font-display text-[40px] sm:text-[58px] leading-[1.02] font-semibold text-ink-50 max-w-[16ch] tracking-[-0.022em]">
            Four steps.
            <br />
            <span className="italic font-normal text-ember-400">From incident to referral.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="max-w-[44ch] text-[15px] leading-[1.85] text-ink-300">
            A pipeline shaped under the supervision of investigation officers and
            legal counsel — built to be the shortest path possible without
            compromising procedural rigor.
          </p>
        </Reveal>
      </div>

      {/* timeline */}
      <div className="mt-16 relative">
        <div
          aria-hidden
          className="hidden md:block absolute top-12 left-[5%] right-[5%] h-px bg-gradient-to-r from-transparent via-ink-700 to-transparent"
        />
        <div className="grid md:grid-cols-4 gap-x-6 gap-y-12">
          {STEPS.map((s, i) => (
            <Step key={s.n} step={s} index={i} />
          ))}
        </div>
      </div>
    </Section>
  );
}

function Step({ step, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.1 }}
      className="relative"
    >
      {/* node */}
      <div className="relative h-12 flex items-center">
        <div className="relative z-10 grid place-items-center h-12 w-12 bg-ink-900 ring-1 ring-ember-500/50 rounded-full">
          <div className="h-2 w-2 rounded-full bg-ember-500" />
        </div>
        <span className="ml-4 font-mono text-[10px] tracking-[0.24em] uppercase text-ember-400/85">
          {step.tag}
        </span>
      </div>

      <div className="mt-5">
        <div className="flex items-baseline gap-3">
          <span className="font-mono tnum text-[12px] text-ink-600">{step.n}</span>
          <h3 className="font-display text-[24px] font-semibold text-ink-50 tracking-[-0.02em]">
            {step.title}
          </h3>
        </div>
        <p className="mt-3 text-[14.5px] leading-[1.8] text-ink-300 max-w-[34ch]">
          {step.body}
        </p>
      </div>
    </motion.div>
  );
}
