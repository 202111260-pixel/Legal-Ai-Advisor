import { motion } from 'framer-motion';
import { ArrowRight, Mail } from 'lucide-react';
import { Section, Reveal } from './ui.jsx';

export default function CTA() {
  return (
    <Section id="cta" className="py-24 sm:py-32 border-t border-ink-700/40">
      <div className="relative overflow-hidden">
        {/* warm wash */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              'radial-gradient(ellipse at 30% 30%, oklch(0.62 0.18 45 / 0.32), transparent 60%), radial-gradient(ellipse at 80% 70%, oklch(0.45 0.18 28 / 0.25), transparent 60%)',
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 paper-grain opacity-40"
        />

        <div className="relative px-8 sm:px-12 lg:px-16 py-16 sm:py-20 ring-1 ring-ember-500/30">
          <Reveal>
            <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-ember-400">
              Graduation project · College of Engineering &amp; Technology
            </p>
          </Reveal>

          <Reveal delay={0.05}>
            <h2 className="mt-6 font-display font-semibold text-ink-50 text-[44px] sm:text-[68px] lg:text-[88px] leading-[0.98] max-w-[18ch] tracking-[-0.025em]">
              Digital Oman’s
              <br />
              first <span className="italic font-normal text-ember-400">forensic AI</span>
              <br />
              is waiting for the case.
            </h2>
          </Reveal>

          <Reveal delay={0.15}>
            <p className="mt-7 max-w-[58ch] text-[16px] sm:text-[18px] leading-[1.85] text-ink-300">
              Trial deployments are open to security agencies, academic
              supervisors, and field investigators. Reach out, or book a short
              live demo to walk the full pipeline end-to-end.
            </p>
          </Reveal>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 flex flex-wrap items-center gap-5"
          >
            <a
              href="mailto:hello@al-qadiyya.om"
              className="btn-warm group inline-flex items-center gap-3 bg-ember-500 hover:bg-ember-400 text-ink-950 px-7 py-4 rounded-sm text-[15px] font-semibold tracking-wide"
            >
              <Mail size={16} />
              Request a private demo
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="#top"
              className="link-rule inline-flex items-center gap-2 text-[14px] text-ink-300 hover:text-ink-50"
            >
              ↑ Back to the top
            </a>
            <span className="ml-auto font-mono text-[11px] tracking-[0.22em] uppercase text-ink-500">
              MIT-licensed core · Cloud / on-prem ready
            </span>
          </motion.div>
        </div>
      </div>
    </Section>
  );
}
