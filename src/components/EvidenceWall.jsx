import { motion } from 'framer-motion';
import { Section, Eyebrow, Reveal } from './ui';

/* Curated forensic-tone photographs (CC0 / Unsplash) — duotone-treated to match palette */
const PHOTOS = [
  {
    src: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=720&q=82&auto=format&fit=crop',
    caption: 'Statement intake · 02:47',
    rotate: -4.2,
    pin: 'pin',
    top: '6%',
    left: '4%',
    w: 240,
  },
  {
    src: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=720&q=82&auto=format&fit=crop',
    caption: 'Evidence under review',
    rotate: 3.4,
    pin: 'pin pin-amber',
    top: '4%',
    left: '32%',
    w: 260,
  },
  {
    src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=720&q=82&auto=format&fit=crop',
    caption: 'Trace · IP · 89.211.×.×',
    rotate: -2.6,
    pin: 'pin pin-ink',
    top: '8%',
    left: '63%',
    w: 240,
  },
  {
    src: 'https://images.unsplash.com/photo-1580687774429-74ee6e22cdb1?w=720&q=82&auto=format&fit=crop',
    caption: 'Phishing SMS · seized handset',
    rotate: 2.2,
    pin: 'pin',
    top: '54%',
    left: '8%',
    w: 230,
  },
  {
    src: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?w=720&q=82&auto=format&fit=crop',
    caption: 'Statute corpus · Decree 12 / 2011',
    rotate: -3.1,
    pin: 'pin pin-amber',
    top: '58%',
    left: '67%',
    w: 230,
  },
];

function Polaroid({ src, caption, rotate, pin, top, left, w }) {
  return (
    <motion.figure
      className="polaroid absolute"
      style={{ top, left, width: w, rotate: `${rotate}deg` }}
      initial={{ opacity: 0, y: 30, scale: 0.92 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ rotate: 0, scale: 1.04, zIndex: 10, transition: { duration: 0.5 } }}
    >
      <span className={pin} aria-hidden />
      <div className="duotone-ember overflow-hidden" style={{ aspectRatio: '4 / 3' }}>
        <img
          src={src}
          alt=""
          loading="lazy"
          className="w-full h-full object-cover"
        />
      </div>
      <figcaption>{caption}</figcaption>
    </motion.figure>
  );
}

/* Stylised tear-edge document scrap with redacted lines */
function RedactedScrap() {
  return (
    <motion.div
      className="absolute"
      style={{ top: '32%', left: '28%', rotate: '-1.5deg', width: 300 }}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ rotate: 0, transition: { duration: 0.5 } }}
    >
      <span className="pin pin-amber" aria-hidden />
      <div
        className="bg-paper-50 text-ink-900 px-5 py-4 paper-grain relative"
        style={{
          clipPath:
            'polygon(0 4%, 6% 0, 14% 3%, 22% 0, 32% 4%, 42% 0, 54% 3%, 66% 0, 78% 4%, 88% 0, 100% 5%, 100% 96%, 92% 100%, 80% 97%, 68% 100%, 56% 96%, 44% 100%, 32% 97%, 20% 100%, 8% 96%, 0 100%)',
          boxShadow: '0 12px 30px -8px oklch(0 0 0 / 0.55)',
        }}
      >
        <div className="font-mono text-[9px] tracking-[0.22em] text-seal-700 mb-2">
          CLASSIFIED · ROP / CYBER-DIV
        </div>
        <div className="space-y-1.5 text-[11px] font-sans leading-relaxed">
          <div>
            Suspect <span className="redact">████████████</span> contacted the
          </div>
          <div>
            complainant via <span className="redact">██████████</span> at{' '}
            <span className="font-mono">02:34</span>
          </div>
          <div>
            requesting <span className="redact">██████ OMR</span> within 24 h.
          </div>
          <div className="pt-1.5 border-t hairline mt-2 font-mono text-[9px] tracking-[0.18em] text-ink-700">
            ART. 17 BIS — DECREE 12 / 2011
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* Manila folder tab */
function ManilaTab() {
  return (
    <motion.div
      className="absolute"
      style={{ top: '36%', left: '60%', rotate: '4deg', width: 220 }}
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ rotate: 0, transition: { duration: 0.5 } }}
    >
      <span className="pin pin-ink" aria-hidden />
      <div className="manila px-4 py-3 font-mono text-[10px] tracking-[0.18em] uppercase">
        <div className="flex justify-between border-b border-ink-900/30 pb-1.5 mb-2">
          <span>Case File</span>
          <span>#2026-Ω-0001</span>
        </div>
        <div className="space-y-1 text-[10px] tracking-[0.14em]">
          <div className="flex justify-between"><span className="opacity-70">Officer</span><span>K. AL-RAISI</span></div>
          <div className="flex justify-between"><span className="opacity-70">Division</span><span>CYBER · ROP</span></div>
          <div className="flex justify-between"><span className="opacity-70">Status</span><span className="text-seal-700 font-bold">SEALED</span></div>
        </div>
      </div>
    </motion.div>
  );
}

/* Stamp / wax seal */
function Stamp() {
  return (
    <motion.div
      className="absolute"
      style={{ top: '78%', left: '40%', rotate: '-12deg' }}
      initial={{ opacity: 0, scale: 0.5 }}
      whileInView={{ opacity: 0.92, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      <div
        className="w-[140px] h-[140px] rounded-full grid place-items-center text-center"
        style={{
          border: '2.5px solid oklch(0.45 0.18 28 / 0.85)',
          color: 'oklch(0.45 0.18 28 / 0.92)',
          boxShadow: 'inset 0 0 0 6px oklch(0.45 0.18 28 / 0.18)',
          fontFamily: 'Fraunces, serif',
          letterSpacing: '0.12em',
        }}
      >
        <div className="leading-tight">
          <div className="text-[9px] font-mono tracking-[0.28em] mb-1">VERIFIED</div>
          <div className="text-[18px] font-bold">CERT</div>
          <div className="text-[10px] font-mono tracking-[0.24em] mt-0.5">OMAN · 2026</div>
        </div>
      </div>
    </motion.div>
  );
}

/* Red string connecting evidence — thin SVG path */
function RedString() {
  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      viewBox="0 0 1200 700"
      preserveAspectRatio="none"
      style={{ width: '100%', height: '100%' }}
    >
      <defs>
        <filter id="thread" x="-2%" y="-2%" width="104%" height="104%">
          <feGaussianBlur stdDeviation="0.4" />
        </filter>
      </defs>
      <motion.path
        d="M 130 130 Q 380 80, 530 180 T 850 160 Q 980 220, 920 380 T 720 540 Q 520 600, 320 520 T 160 380 Q 80 260, 130 130 Z"
        fill="none"
        stroke="oklch(0.55 0.20 28 / 0.78)"
        strokeWidth="1.4"
        strokeDasharray="3 4"
        filter="url(#thread)"
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
      />
    </svg>
  );
}

/* Stylised Oman wireframe */
function OmanGlyph() {
  return (
    <motion.div
      className="absolute"
      style={{ top: '74%', left: '74%', width: 160, opacity: 0.55 }}
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 0.55, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1, delay: 0.5 }}
    >
      <svg viewBox="0 0 200 220" className="w-full h-auto">
        <path
          d="M 32 110 L 28 92 L 36 70 L 52 56 L 74 48 L 96 38 L 116 30 L 138 36 L 154 50 L 166 70 L 172 92 L 168 114 L 164 132 L 156 148 L 144 158 L 130 156 L 118 164 L 116 178 L 108 188 L 96 192 L 84 184 L 72 178 L 62 164 L 56 148 L 46 134 Z"
          fill="none"
          stroke="oklch(0.79 0.15 58 / 0.7)"
          strokeWidth="1.2"
          strokeDasharray="2 3"
        />
        <circle cx="118" cy="106" r="3" fill="oklch(0.79 0.15 58)" />
        <text
          x="124"
          y="110"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="9"
          letterSpacing="2"
          fill="oklch(0.79 0.15 58 / 0.85)"
        >
          MUSCAT
        </text>
        <text
          x="100"
          y="210"
          textAnchor="middle"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="8"
          letterSpacing="3"
          fill="oklch(0.78 0.010 75 / 0.6)"
        >
          ROP / FIELD STUDY 2025
        </text>
      </svg>
    </motion.div>
  );
}

/* Handwritten annotations */
function Annotation({ top, left, rotate, children }) {
  return (
    <motion.div
      className="absolute ink-hand text-[20px] leading-tight pointer-events-none"
      style={{ top, left, rotate: `${rotate}deg`, maxWidth: 180 }}
      initial={{ opacity: 0, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: 0.8 }}
    >
      {children}
    </motion.div>
  );
}

export default function EvidenceWall() {
  return (
    <Section id="evidence-wall" className="py-32">
      <div className="grid grid-cols-12 gap-10 items-start">
        {/* Left: editorial framing */}
        <div className="col-span-12 lg:col-span-4 lg:sticky lg:top-28">
          <Reveal>
            <Eyebrow num="03b">Evidence Wall</Eyebrow>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="font-display text-[44px] sm:text-[56px] leading-[0.98] tracking-tight text-ink-100 mt-7">
              The same wall an{' '}
              <em className="italic font-normal text-ember-400">investigator</em>{' '}
              would build.
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-7 text-ink-300 text-[16px] leading-[1.75] max-w-md">
              Al-Qadiyya organises evidence the way a senior detective does — pinned,
              cross-referenced, and traceable to the article of law it answers to. Every
              photograph, statement, and trace is hashed, time-stamped, and sealed in
              the case file.
            </p>
          </Reveal>

          <Reveal delay={0.18}>
            <ul className="mt-10 space-y-4 text-[13px] font-mono tracking-[0.16em] uppercase text-ink-300">
              {[
                ['01', 'Pinned exhibits'],
                ['02', 'Cross-traces'],
                ['03', 'Redacted PII'],
                ['04', 'Sealed referral'],
              ].map(([n, label]) => (
                <li key={n} className="flex items-center gap-4">
                  <span className="text-ember-500 tnum">{n}</span>
                  <span className="h-px flex-1 bg-ink-700/60" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.26}>
            <div className="mt-10 pt-6 border-t hairline">
              <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-ink-500">
                Field study · February 2026
              </div>
              <div className="font-display italic text-[20px] text-ink-100 leading-snug mt-3">
                “It looks like our briefing room. <br />Only faster.”
              </div>
              <div className="mt-2 text-[11px] font-mono tracking-[0.14em] uppercase text-ink-500">
                — Major, Cybercrime Division
              </div>
            </div>
          </Reveal>
        </div>

        {/* Right: the corkboard composition */}
        <div className="col-span-12 lg:col-span-8">
          <Reveal>
            <div
              className="relative cork rounded-[6px] overflow-hidden tick-frame"
              style={{
                aspectRatio: '6 / 5',
                boxShadow:
                  '0 1px 0 oklch(0 0 0 / 0.4) inset, 0 30px 60px -20px oklch(0 0 0 / 0.7), 0 60px 120px -30px oklch(0 0 0 / 0.5)',
              }}
            >
              {/* wood frame highlight */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 0%, oklch(1 0 0 / 0.06), transparent 55%), radial-gradient(ellipse at 50% 100%, oklch(0 0 0 / 0.4), transparent 60%)',
                }}
              />

              <RedString />
              <OmanGlyph />

              {PHOTOS.map((p, i) => (
                <Polaroid key={i} {...p} />
              ))}

              <RedactedScrap />
              <ManilaTab />
              <Stamp />

              <Annotation top="22%" left="28%" rotate={-4}>
                same suspect?
              </Annotation>
              <Annotation top="48%" left="46%" rotate={3}>
                Art. 12 → 17bis
              </Annotation>

              {/* corner index */}
              <div className="absolute bottom-3 left-4 font-mono text-[9px] tracking-[0.22em] uppercase text-ink-100/60">
                ROP / CYBER-DIV · BOARD 04 / 12
              </div>
              <div className="absolute bottom-3 right-4 font-mono text-[9px] tracking-[0.22em] uppercase text-ink-100/60">
                CHAIN OF CUSTODY · SHA-256 ✓
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-6 grid grid-cols-3 gap-4 text-[11px] font-mono tracking-[0.18em] uppercase text-ink-500">
              <div className="border-t hairline pt-3">
                <div className="text-ember-400 tnum text-[14px]">5 exhibits</div>
                <div className="mt-0.5">pinned in board</div>
              </div>
              <div className="border-t hairline pt-3">
                <div className="text-ember-400 tnum text-[14px]">2 articles</div>
                <div className="mt-0.5">decree 12 / 2011</div>
              </div>
              <div className="border-t hairline pt-3">
                <div className="text-ember-400 tnum text-[14px]">1 referral</div>
                <div className="mt-0.5">sealed · public prosecutor</div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
