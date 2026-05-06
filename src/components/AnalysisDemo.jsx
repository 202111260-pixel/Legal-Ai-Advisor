import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scale, ShieldCheck, FileText, Workflow as WorkflowIcon } from 'lucide-react';

/**
 * Live, looping case-file demo.
 * Input is the citizen's testimony in Arabic (preserved as authentic source).
 * Output is bilingual: classification, statute, investigation steps.
 */
export default function AnalysisDemo({ variant = 'compact' }) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = SCENARIOS[scenarioIdx];

  const [typed, setTyped] = useState('');
  const [phase, setPhase] = useState('typing'); // typing → analyzing → result

  useEffect(() => {
    setTyped('');
    setPhase('typing');
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setTyped(scenario.input.slice(0, i));
      if (i >= scenario.input.length) {
        clearInterval(id);
        setTimeout(() => setPhase('analyzing'), 450);
      }
    }, 28);
    return () => clearInterval(id);
  }, [scenarioIdx, scenario.input]);

  useEffect(() => {
    if (phase !== 'analyzing') return;
    const t1 = setTimeout(() => setPhase('result'), 1300);
    return () => clearTimeout(t1);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'result') return;
    const t = setTimeout(() => {
      setScenarioIdx((i) => (i + 1) % SCENARIOS.length);
    }, variant === 'compact' ? 5800 : 8400);
    return () => clearTimeout(t);
  }, [phase, variant]);

  return (
    <div
      className={`relative w-full ${
        variant === 'compact' ? 'max-w-[520px]' : 'max-w-[860px]'
      }`}
    >
      {/* paper "case file" */}
      <motion.div
        initial={{ opacity: 0, y: 14, rotate: -0.5 }}
        animate={{ opacity: 1, y: 0, rotate: -0.4 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="relative tick-frame bg-paper-100 text-paper-900 parchment-grain shadow-[0_30px_80px_-20px_oklch(0_0_0/0.6)]"
        style={{ minHeight: variant === 'compact' ? 400 : 540 }}
      >
        {/* tape */}
        <div className="absolute -top-3 left-8 h-6 w-28 tape opacity-80 -rotate-3" aria-hidden />

        {/* file header */}
        <div className="flex items-center justify-between gap-4 border-b border-paper-300 px-5 sm:px-7 py-3">
          <div className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-ember-600" aria-hidden />
            <span className="text-[10px] tracking-[0.22em] uppercase font-mono text-paper-700">
              Case File / ملف قضية
            </span>
          </div>
          <span className="font-mono text-[11px] tnum text-paper-700">
            #ROP-{(2026000 + scenarioIdx * 137).toLocaleString('en')}
          </span>
        </div>

        {/* INPUT region — Arabic citizen statement (preserved authentic) */}
        <div className="px-5 sm:px-7 pt-5">
          <div className="text-[10px] tracking-[0.22em] uppercase font-mono text-paper-700/80 mb-2 flex items-center gap-2">
            <span>Statement of Complainant</span>
            <span className="opacity-60">·</span>
            <span dir="rtl" style={{ fontFamily: 'var(--font-display-ar)' }}>
              إفادة المُبلِّغ
            </span>
          </div>
          <p
            dir="rtl"
            className="font-sans-ar text-[15px] sm:text-[17px] leading-[1.85] text-paper-900 min-h-[80px]"
            style={{ fontFamily: 'var(--font-sans-ar)' }}
          >
            <span className={phase === 'typing' ? 'caret' : ''}>{typed}</span>
          </p>
        </div>

        {/* divider w/ analyzing pulse */}
        <div className="relative my-4 mx-5 sm:mx-7 h-px bg-paper-300 overflow-hidden">
          <AnimatePresence>
            {phase === 'analyzing' && (
              <motion.span
                key="scan"
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2, ease: 'linear', repeat: Infinity }}
                className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-ember-600 to-transparent"
              />
            )}
          </AnimatePresence>
        </div>

        {/* status */}
        <div className="px-5 sm:px-7 h-5 flex items-center gap-2 text-[12px] font-mono text-paper-700">
          <AnimatePresence mode="wait">
            {phase === 'analyzing' && (
              <motion.span
                key="a"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-ember-500 animate-pulse" />
                Matching against statute corpus…
              </motion.span>
            )}
            {phase === 'result' && (
              <motion.span
                key="r"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 text-seal-500"
              >
                <ShieldCheck size={14} /> Classification verified · {scenario.confidence}% confidence
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* RESULT region — bilingual */}
        <div className="px-5 sm:px-7 pt-3 pb-6 grid gap-3.5">
          <ResultRow
            icon={<Scale size={14} />}
            label="Classification"
            phase={phase}
            value={scenario.classificationEn}
            valueAr={scenario.classification}
            delay={0}
          />
          <ResultRow
            icon={<FileText size={14} />}
            label="Statute"
            phase={phase}
            value={scenario.articleEn}
            valueAr={scenario.article}
            delay={0.18}
            mono
          />
          {variant !== 'compact' && (
            <ResultRow
              icon={<WorkflowIcon size={14} />}
              label="Suggested Procedure"
              phase={phase}
              value={scenario.stepsEn}
              isList
              delay={0.36}
            />
          )}
        </div>

        {/* footer stamp */}
        <div className="flex items-center justify-between border-t border-paper-300 px-5 sm:px-7 py-3">
          <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-paper-700/80">
            CERT Oman · Royal Oman Police
          </div>
          <Stamp />
        </div>
      </motion.div>

      {/* scenario dots */}
      <div className="mt-4 flex items-center justify-center gap-2">
        {SCENARIOS.map((s, i) => (
          <button
            key={s.input}
            onClick={() => setScenarioIdx(i)}
            aria-label={`Scenario ${i + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              i === scenarioIdx ? 'w-8 bg-ember-500' : 'w-2 bg-ink-700 hover:bg-ink-600'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function ResultRow({ icon, label, phase, value, valueAr, isList, mono, delay = 0 }) {
  const visible = phase === 'result';
  return (
    <motion.div
      animate={visible ? 'in' : 'out'}
      initial="out"
      variants={{
        out: { opacity: 0, y: 10 },
        in: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], delay } },
      }}
      className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 items-baseline"
    >
      <div className="flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase font-mono text-paper-700/90 pt-1">
        <span className="text-ember-700">{icon}</span>
        {label}
      </div>
      <div>
        {isList ? (
          <ol className="space-y-1.5">
            {value.map((step, i) => (
              <li key={i} className="flex gap-3 text-[13.5px] leading-snug text-paper-900">
                <span className="font-mono tnum text-ember-700 shrink-0">
                  {String(i + 1).padStart(2, '0')}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        ) : (
          <div>
            <div
              className={`text-[16px] sm:text-[17px] font-semibold text-paper-900 ${
                mono ? 'font-mono tnum' : 'font-display'
              }`}
            >
              {value}
            </div>
            {valueAr && (
              <div
                className="text-[12.5px] text-paper-700/80 mt-0.5"
                dir="rtl"
                style={{ fontFamily: 'var(--font-display-ar)' }}
              >
                {valueAr}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

function Stamp() {
  return (
    <div className="relative h-12 w-12 -rotate-12 opacity-90">
      <div className="seal absolute inset-0" aria-hidden />
      <div className="absolute inset-0 grid place-items-center text-[8px] font-bold tracking-widest text-seal-500 uppercase">
        <div className="text-center leading-tight">
          Verified
          <div className="text-[6px] tracking-[0.2em]">CERT · OM</div>
        </div>
      </div>
    </div>
  );
}

const SCENARIOS = [
  {
    input:
      'اتصل المُبلِّغ يفيد بأنه استلم رسالة نصية بعنوان "تحديث بيانات بنك مسقط" تحتوي رابطًا، أدخل بياناته فتمّ تحويل ‎١٬٢٤٠ ر.ع. من حسابه دون علمه.',
    confidence: 96,
    classification: 'احتيال إلكتروني عبر التصيّد',
    classificationEn: 'Phishing-based electronic fraud',
    article: 'المادة (١٢) — قانون مكافحة جرائم تقنية المعلومات',
    articleEn: 'Royal Decree 12/2011 · Article 12',
    stepsEn: [
      'Preserve the SMS, originating header, and target URL via the digital evidence kit.',
      'Request the complainant\u2019s bank statement and trace the transfer through the Central Bank.',
      'Forward the domain & IP to CERT Oman for verification and takedown.',
      'Document chain of custody before referring the file to the public prosecution.',
    ],
  },
  {
    input:
      'بلاغ من ضابط أمن أحد البنوك بأنّ حسابًا على منصة تواصل ينتحل اسم المؤسسة ويعرض قروضًا وهمية، وقد تواصل عدد من المتضررين بدفع رسوم مسبقة.',
    confidence: 92,
    classification: 'انتحال شخصية إلكترونية',
    classificationEn: 'Online identity impersonation',
    article: 'المادة (١٦) — قانون مكافحة جرائم تقنية المعلومات',
    articleEn: 'Royal Decree 12/2011 · Article 16',
    stepsEn: [
      'Capture account URLs and timestamped screenshots into the evidence vault.',
      'Issue a registration-data request to the platform via the official cooperation channel.',
      'Verify victims\u2019 identities and collect formal statements.',
      'Issue a referral report to the public prosecutor with attached digital evidence.',
    ],
  },
  {
    input:
      'موظف في جهة حكومية يُفيد بأنّ شخصًا يهدّده بنشر صور خاصة عبر تطبيق مراسلة ما لم يحوّل مبلغًا ماليًا خلال ٢٤ ساعة.',
    confidence: 94,
    classification: 'ابتزاز إلكتروني',
    classificationEn: 'Cyber extortion',
    article: 'المادة (١٧ مكرر) — قانون مكافحة جرائم تقنية المعلومات',
    articleEn: 'Royal Decree 12/2011 · Article 17 bis',
    stepsEn: [
      'Instruct the complainant not to engage further; preserve the full conversation thread.',
      'Extract metadata from the threatening media files for source attribution.',
      'Coordinate with the digital forensics unit to trace the phone number and IP.',
      'Activate complainant-protection measures and notify the public prosecution immediately.',
    ],
  },
];
