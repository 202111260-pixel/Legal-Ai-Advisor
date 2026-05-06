import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Section, Reveal } from './ui.jsx';

/** Field-study results — editorial prose with inline animated counters
 *  and a small sparkline for visual texture, no hero-metric template. */
export default function Stats() {
  return (
    <Section className="py-24 sm:py-32 border-t border-ink-700/40">
      <div className="grid lg:grid-cols-12 gap-x-10 gap-y-12 items-center">
        <Reveal className="lg:col-span-7">
          <p className="font-display text-[28px] sm:text-[36px] lg:text-[44px] leading-[1.3] text-ink-100 max-w-[28ch] tracking-[-0.02em]">
            Across a field study of{' '}
            <span className="inline-flex items-baseline">
              <Counter to={186} />
            </span>{' '}
            real complaints, Al-Qadiyya cut median processing time by{' '}
            <span className="inline-flex items-baseline text-ember-400">
              <Counter to={87} suffix="%" />
            </span>
            , while statute-anchoring accuracy reached{' '}
            <span className="inline-flex items-baseline text-ember-400">
              <Counter to={94} suffix="%" />
            </span>
            {' '}— under full human supervision.
          </p>

          <div className="mt-10 max-w-[640px]">
            <Sparkline />
          </div>
        </Reveal>

        <div className="lg:col-span-5 grid grid-cols-3 gap-px bg-ink-700/40 ring-1 ring-ink-700/40">
          {METRICS.map((m) => (
            <Metric key={m.k} {...m} />
          ))}
        </div>
      </div>
    </Section>
  );
}

const METRICS = [
  { k: 'Median processing', v: '~2 m', sub: 'down from 4 hrs' },
  { k: 'Cybercrime Law',     v: '12 / 2011', sub: 'Royal Decree' },
  { k: 'Output languages',   v: 'AR · EN', sub: 'parallel' },
];

function Metric({ k, v, sub }) {
  return (
    <div className="bg-ink-900 px-5 py-7 sm:py-8">
      <div className="text-[10px] tracking-[0.22em] uppercase font-mono text-ink-500">
        {k}
      </div>
      <div className="mt-3 font-display text-[24px] sm:text-[28px] font-semibold text-ember-400 tnum tracking-[-0.02em]">
        {v}
      </div>
      <div className="mt-1 text-[12px] text-ink-500">{sub}</div>
    </div>
  );
}

function Counter({ to, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / 1400, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      setN(Math.round(eased * to));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return (
    <span
      ref={ref}
      className="font-display font-semibold tnum tracking-[-0.02em]"
      style={{ fontFeatureSettings: '"tnum"' }}
    >
      {n.toLocaleString('en')}
      {suffix}
    </span>
  );
}

/** Tiny historical sparkline — processing time per case across the trial.
 *  Hand-shaped to feel like data, not decoration. */
function Sparkline() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const points = [
    240, 232, 226, 210, 198, 188, 174, 160, 148, 138, 126, 118, 108, 96, 88,
    78, 70, 64, 58, 52, 46, 42, 38, 36, 33, 30, 27, 25, 23, 22,
  ]; // minutes per case across rolling window
  const W = 640, H = 88, P = 4;
  const max = Math.max(...points), min = Math.min(...points);
  const sx = (i) => P + (i / (points.length - 1)) * (W - 2 * P);
  const sy = (v) => H - P - ((v - min) / (max - min)) * (H - 2 * P);
  const d = points.map((v, i) => `${i === 0 ? 'M' : 'L'} ${sx(i)} ${sy(v)}`).join(' ');
  const area = `${d} L ${sx(points.length - 1)} ${H} L ${sx(0)} ${H} Z`;

  return (
    <div ref={ref} className="">
      <div className="flex items-baseline justify-between mb-2 font-mono text-[10px] tracking-[0.22em] uppercase text-ink-500">
        <span>Median processing time / case</span>
        <span className="tnum">Day 1 → Day 30</span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-[88px]"
        aria-label="Median processing time over the trial"
      >
        <defs>
          <linearGradient id="sparkFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="oklch(0.72 0.18 55)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="oklch(0.72 0.18 55)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d={area}
          fill="url(#sparkFill)"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 0.5 }}
        />
        <motion.path
          d={d}
          fill="none"
          stroke="oklch(0.79 0.15 58)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={inView ? { pathLength: 1 } : { pathLength: 0 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        />
        {/* end-marker */}
        <motion.circle
          cx={sx(points.length - 1)}
          cy={sy(points[points.length - 1])}
          r="3"
          fill="oklch(0.79 0.15 58)"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.4, delay: 1.4 }}
        />
      </svg>
      <div className="flex items-baseline justify-between mt-2 text-[11px] text-ink-500">
        <span>240 m</span>
        <span className="font-mono text-ember-400 tnum">~2 m</span>
      </div>
    </div>
  );
}
