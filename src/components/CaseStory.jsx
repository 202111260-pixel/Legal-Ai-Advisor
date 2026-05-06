import { motion } from 'framer-motion';
import { Section, Eyebrow, Reveal } from './ui.jsx';

export default function CaseStory() {
  return (
    <Section
      id="story"
      className="py-24 sm:py-32 border-t border-ink-700/40 relative"
    >
      <Eyebrow num={5}>Field Case</Eyebrow>
      <div className="mt-5 grid lg:grid-cols-12 gap-x-10">
        <Reveal className="lg:col-span-5">
          <h2 className="font-display text-[40px] sm:text-[58px] leading-[1.02] font-semibold text-ink-50 tracking-[-0.022em]">
            <span className="text-ember-400 tnum">02:47</span>{' '}
            <span className="italic font-normal">a.m.</span>
            <br />
            A report just landed.
          </h2>
          <p className="mt-7 max-w-[44ch] text-[16px] leading-[1.85] text-ink-300">
            A citizen reports the theft of his banking credentials minutes after
            a phishing SMS. This exact moment is Al-Qadiyya’s arena. Below is
            how the next ten minutes unfold — minute by minute.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4 max-w-[440px]">
            {SUMMARY.map((s) => (
              <div key={s.k} className="border-t border-ink-700/40 pt-3">
                <div className="font-display text-[26px] font-semibold text-ember-400 tnum tracking-[-0.02em]">
                  {s.v}
                </div>
                <div className="text-[10px] tracking-[0.22em] uppercase font-mono text-ink-500 mt-1">
                  {s.k}
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="lg:col-span-7 mt-10 lg:mt-0">
          <Timeline />
        </div>
      </div>
    </Section>
  );
}

const SUMMARY = [
  { k: 'Total time',  v: '~10 m' },
  { k: 'Officer time', v: '3 m' },
  { k: 'Confidence', v: '96%' },
];

const ENTRIES = [
  {
    t: '02:47',
    title: 'Intake',
    body: 'The duty officer captures the complainant’s words verbatim — no template, no required fields.',
  },
  {
    t: '02:49',
    title: 'Automated reasoning',
    body: 'Al-Qadiyya extracts the entities: SMS, target URL, “Bank Muscat”, transferred amount of 1,240 OMR.',
  },
  {
    t: '02:50',
    title: 'Statute pinned',
    body: 'The incident is anchored to Article 12 of the Cybercrime Law at 96% confidence — full Arabic text attached.',
    accent: true,
  },
  {
    t: '02:51',
    title: 'Precedents retrieved',
    body: 'Three procedurally similar archived cases surface, ranked by relevance, to help calibrate the response.',
  },
  {
    t: '02:53',
    title: 'Draft report',
    body: 'A formal bilingual report is drafted; the officer reviews and edits the human-facing prose before release.',
  },
  {
    t: '02:57',
    title: 'Sealed referral',
    body: 'The PDF is stamped, written to the chain-of-custody log, and dispatched to the public prosecution.',
    accent: true,
  },
];

function Timeline() {
  return (
    <ol className="relative ml-2 sm:ml-4">
      <div
        aria-hidden
        className="absolute top-2 bottom-2 left-[7px] w-px bg-gradient-to-b from-ember-500/60 via-ink-700 to-transparent"
      />
      {ENTRIES.map((e, i) => (
        <motion.li
          key={e.t}
          initial={{ opacity: 0, x: 18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: i * 0.07 }}
          className="relative pl-7 pb-8 last:pb-0"
        >
          <span
            className={`absolute left-0 top-2 grid place-items-center h-4 w-4 rounded-full ring-2 ring-ink-900 ${
              e.accent ? 'bg-ember-500' : 'bg-ink-700'
            }`}
            aria-hidden
          />
          <div className="ml-4">
            <div className="flex items-baseline gap-3">
              <span className="font-mono tnum text-[12px] tracking-widest text-ember-400">
                {e.t}
              </span>
              <h3 className="font-display text-[20px] font-semibold text-ink-50 tracking-[-0.02em]">
                {e.title}
              </h3>
            </div>
            <p className="mt-2 max-w-[60ch] text-[14.5px] leading-[1.8] text-ink-300">
              {e.body}
            </p>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
