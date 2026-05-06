import { Section, Eyebrow, Reveal } from './ui.jsx';
import AnalysisDemo from './AnalysisDemo.jsx';

export default function LiveAnalysis() {
  return (
    <Section
      id="analysis"
      className="relative py-24 sm:py-32 border-t border-ink-700/40 overflow-hidden"
    >
      {/* warm wash */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-40 h-[520px] w-[520px] rounded-full opacity-50 blur-[120px]"
        style={{ background: 'oklch(0.62 0.18 45 / 0.40)' }}
      />

      <div className="grid lg:grid-cols-12 gap-x-10 gap-y-12 items-start">
        <div className="lg:col-span-5">
          <Eyebrow num={3}>The Engine</Eyebrow>
          <Reveal>
            <h2 className="mt-5 font-display text-[40px] sm:text-[58px] leading-[1.02] font-semibold text-ink-50 tracking-[-0.022em]">
              A language model
              <br />
              <span className="italic font-normal text-ember-400">that read Omani law</span>
              <br />
              before it answered you.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-7 max-w-[44ch] text-[16px] leading-[1.85] text-ink-300">
              Al-Qadiyya doesn’t rely on a generic foundation model. Its reasoning
              core is fine-tuned on the full Cybercrime Law, its executive
              regulations, prosecution circulars, and the annual technical
              reports published by CERT Oman.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <ul className="mt-9 space-y-5">
              {FACTS.map((f) => (
                <li key={f.k} className="flex items-start gap-4">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-ember-500 shrink-0" />
                  <div>
                    <div className="text-[15px] text-ink-100 font-medium">{f.k}</div>
                    <div className="text-[13.5px] text-ink-500 mt-1 leading-relaxed">
                      {f.v}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.15} className="lg:col-span-7 lg:pt-2 flex justify-center lg:justify-end">
          <AnalysisDemo variant="full" />
        </Reveal>
      </div>
    </Section>
  );
}

const FACTS = [
  {
    k: 'Locally-grounded knowledge base',
    v: 'The full Royal Decree 12/2011, its executive bylaws, and amendments through 2024 — indexed by article and concept.',
  },
  {
    k: 'CERT Oman field corpus',
    v: 'Over 120 archived technical reports, used to map a fresh complaint to known local attack patterns.',
  },
  {
    k: 'Mandatory human review',
    v: 'No report leaves the system without an officer’s signature. Al-Qadiyya is an assistant — never a substitute.',
  },
  {
    k: 'Tamper-evident chain of custody',
    v: 'Every edit, view, and export is written to an append-only log keyed to the officer’s ID and timestamp.',
  },
];
