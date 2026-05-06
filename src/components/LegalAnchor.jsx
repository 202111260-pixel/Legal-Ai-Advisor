import { motion } from 'framer-motion';
import { Quote, BookOpen, ArrowUpRight } from 'lucide-react';
import { Section, Eyebrow, Reveal } from './ui.jsx';

/**
 * Legal Anchor — quotes the actual cited statute in Arabic alongside an English
 * translation. The kind of editorial honesty that signals real domain depth.
 */
export default function LegalAnchor() {
  return (
    <Section id="anchor" className="relative py-24 sm:py-32 border-t border-ink-700/40">
      {/* faint warm wash on right */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 right-[-10%] h-[420px] w-[420px] rounded-full opacity-30 blur-[120px]"
        style={{ background: 'oklch(0.45 0.18 28 / 0.5)' }}
      />

      <div className="grid lg:grid-cols-12 gap-x-10 gap-y-12 items-start">
        <div className="lg:col-span-5">
          <Eyebrow num={4}>Legal Anchor</Eyebrow>
          <Reveal>
            <h2 className="mt-5 font-display text-[40px] sm:text-[58px] leading-[1.02] font-semibold text-ink-50 tracking-[-0.022em]">
              Every classification
              <br />
              <span className="italic font-normal text-ember-400">cites the source.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-7 max-w-[44ch] text-[16px] leading-[1.85] text-ink-300">
              Below is the article most often surfaced by Al-Qadiyya — Article 12
              of the Royal Decree 12 / 2011, governing electronic fraud through
              false identities. Both the original Arabic wording and the working
              English translation travel with the case file.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <ul className="mt-9 space-y-4 text-[14px] text-ink-300">
              {META.map((m) => (
                <li key={m.k} className="grid grid-cols-[160px_1fr] gap-4 border-t border-ink-700/40 pt-3 first:border-t-0 first:pt-0">
                  <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-500">
                    {m.k}
                  </span>
                  <span className="text-ink-100">{m.v}</span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.3}>
            <a
              href="#"
              className="link-rule mt-9 inline-flex items-center gap-2 text-[13px] text-ember-400 hover:text-ember-300"
            >
              <BookOpen size={14} />
              Read the full Royal Decree 12 / 2011
              <ArrowUpRight size={14} />
            </a>
          </Reveal>
        </div>

        {/* RIGHT — bilingual statute card */}
        <Reveal delay={0.15} className="lg:col-span-7">
          <StatuteCard />
        </Reveal>
      </div>
    </Section>
  );
}

function StatuteCard() {
  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative grid sm:grid-cols-2 bg-paper-100 text-paper-900 parchment-grain shadow-[0_30px_80px_-20px_oklch(0_0_0/0.6)] tick-frame"
    >
      {/* watermark */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 grid place-items-center opacity-[0.05]"
      >
        <div className="font-display text-[280px] font-bold leading-none text-paper-900">
          12
        </div>
      </div>

      {/* AR side */}
      <div dir="rtl" className="relative px-6 sm:px-8 py-8 border-b sm:border-b-0 sm:border-l border-paper-300">
        <div className="flex items-center justify-between mb-5">
          <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-paper-700/80">
            النص الأصلي · AR
          </span>
          <Quote size={14} className="text-ember-700" />
        </div>
        <div className="flex items-baseline gap-3 mb-4" style={{ fontFamily: 'var(--font-display-ar)' }}>
          <span className="text-paper-700 text-[16px]">المادة</span>
          <span className="text-[44px] font-bold text-seal-500 leading-none tnum">(١٢)</span>
        </div>
        <p
          dir="rtl"
          className="text-[15.5px] leading-[2] text-paper-900"
          style={{ fontFamily: 'var(--font-display-ar)' }}
        >
          يُعاقب بالسجن مدة لا تقل عن ستة أشهر ولا تجاوز ثلاث سنوات وبغرامة لا
          تقل عن ألف ريال عُماني ولا تجاوز عشرة آلاف ريال عُماني، أو بإحدى
          هاتين العقوبتين، كل من توصّل عن طريق الشبكة المعلوماتية أو إحدى
          وسائل تقنية المعلومات إلى الاستيلاء، لنفسه أو لغيره، على مالٍ
          منقول أو سندٍ أو توقيع هذا السند، وذلك بالاستعانة بطريقةٍ
          احتياليّة، أو باتخاذ اسمٍ كاذب، أو انتحال صفةٍ غير صحيحة.
        </p>
        <div className="mt-6 font-mono text-[10px] tracking-[0.18em] uppercase text-paper-700/70">
          مرسوم سلطاني رقم ١٢ ⁄ ٢٠١١
        </div>
      </div>

      {/* EN side */}
      <div className="relative px-6 sm:px-8 py-8">
        <div className="flex items-center justify-between mb-5">
          <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-paper-700/80">
            Working translation · EN
          </span>
          <span className="font-mono text-[10px] text-paper-700/60 tnum">/ Art. 12</span>
        </div>
        <div className="flex items-baseline gap-3 mb-4">
          <span className="text-paper-700 text-[16px] font-display">Article</span>
          <span className="text-[44px] font-bold text-seal-500 leading-none tnum font-display">12</span>
        </div>
        <p className="font-display text-[15.5px] leading-[1.85] text-paper-900">
          Whoever, by means of an information network or any means of
          information technology, obtains for themselves or another a
          movable asset, a deed, or a signature on a deed, by resorting
          to a fraudulent method, the use of a false name, or the
          impersonation of an untrue capacity, shall be punished with
          imprisonment of no less than six months and no more than three
          years, and a fine of no less than 1,000 OMR and no more than
          10,000 OMR — or one of these penalties.
        </p>
        <div className="mt-6 font-mono text-[10px] tracking-[0.18em] uppercase text-paper-700/70">
          Royal Decree 12 / 2011 · Cybercrime Law
        </div>

        {/* Royal wax seal — gives the card a tangible, sealed feel */}
        <svg
          aria-hidden
          className="absolute -bottom-6 -right-6 w-[110px] h-[110px] pointer-events-none"
          viewBox="0 0 120 120"
          style={{ filter: 'drop-shadow(0 6px 14px oklch(0 0 0 / 0.3))' }}
        >
          <defs>
            <radialGradient id="waxg" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor="oklch(0.65 0.22 30)" />
              <stop offset="55%" stopColor="oklch(0.45 0.18 28)" />
              <stop offset="100%" stopColor="oklch(0.32 0.14 28)" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="48" fill="url(#waxg)" />
          {/* fluted edge */}
          <g fill="oklch(0.32 0.14 28 / 0.5)">
            {Array.from({ length: 24 }).map((_, i) => {
              const a = (i * Math.PI * 2) / 24;
              const x = 60 + Math.cos(a) * 50;
              const y = 60 + Math.sin(a) * 50;
              return <circle key={i} cx={x} cy={y} r="3.5" />;
            })}
          </g>
          <circle cx="60" cy="60" r="36" fill="none" stroke="oklch(0.92 0.04 30 / 0.45)" strokeWidth="0.8" strokeDasharray="2 2" />
          <text
            x="60"
            y="56"
            textAnchor="middle"
            fontFamily="Fraunces, serif"
            fontSize="9"
            letterSpacing="2"
            fill="oklch(0.92 0.04 30 / 0.95)"
          >
            ROYAL DECREE
          </text>
          <text
            x="60"
            y="74"
            textAnchor="middle"
            fontFamily="Fraunces, serif"
            fontWeight="700"
            fontSize="20"
            fill="oklch(0.95 0.04 30)"
          >
            12
          </text>
          <text
            x="60"
            y="86"
            textAnchor="middle"
            fontFamily="IBM Plex Mono, monospace"
            fontSize="6"
            letterSpacing="2"
            fill="oklch(0.92 0.04 30 / 0.85)"
          >
            2011 · OMAN
          </text>
        </svg>
      </div>

      {/* footer rule */}
      <div className="col-span-full flex items-center justify-between px-6 sm:px-8 py-3 border-t border-paper-300 font-mono text-[10px] tracking-[0.22em] uppercase text-paper-700/80">
        <span>Surface frequency · 41% of phishing reports</span>
        <span className="tnum">Confidence band: 92 — 97%</span>
      </div>
    </motion.article>
  );
}

const META = [
  { k: 'Decree number',     v: 'Royal Decree 12 / 2011' },
  { k: 'Issuing authority', v: 'Sultanate of Oman · Cabinet of Ministers' },
  { k: 'Article cited',     v: 'Article 12 — Electronic fraud by false identity' },
  { k: 'Last amended',      v: 'October 2018 (Art. 17 bis added by amendment)' },
];
