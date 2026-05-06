import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ARTICLES, DECREES, scanArticles } from './data/decree.js';
import { runRecon, reconLogLines } from './lib/recon.js';
import { analyzeIncident } from './lib/zenmux.js';
import { AppEyebrow, Kbd, navigate } from './components/AppChrome.jsx';
import { usePrefs } from './lib/preferences.jsx';

/* Sample statements — realistic, mixed-language. */
const EXAMPLES = [
  {
    label_en: 'Banking smishing',
    label_ar: 'تصيّد بنكي عبر SMS',
    sub_en: 'SMS impersonating Bank Muscat with a deceptive update link.',
    sub_ar: 'رسالة تنتحل بنك مسقط برابط احتيالي.',
    text_en: 'The complainant received an SMS titled «Bank Muscat data update» containing a link, entered his credentials, and OMR 1,240 was transferred from his account without his knowledge. The SMS arrived at 02:47 from a short code, and the linked domain bm-secure.xyz is suspicious. Caller ID +234-708-555-0142.',
    text_ar: 'استلم المُبلّغ رسالة نصيّة بعنوان «تحديث بيانات بنك مسقط» تحتوي رابطًا، أدخل بياناته فتمّ تحويل ٠١،٢٤٠ ر.ع. من حسابه دون علمه. وصلت الرسالة الساعة ٠٢:٤٧ من رمز قصير، والنطاق المرفق bm-secure.xyz مشبوه. رقم المتصل: +234-708-555-0142.',
  },
  {
    label_en: 'Brand impersonation',
    label_ar: 'انتحال هوية علامة تجارية',
    sub_en: 'Fake social-media account offering loans on behalf of a regulated bank.',
    sub_ar: 'حساب وهمي على وسائل التواصل يعرض قروضًا باسم بنك مرخّص.',
    text_en: 'A bank security officer reports that a social-media account is impersonating the institution and offering fake loans. Several victims paid advance fees that were not refunded. The fraudulent profile redirects to omantel-loan-portal.top.',
    text_ar: 'يُفيد ضابط أمن في أحد البنوك بأنّ حسابًا على وسائل التواصل الاجتماعي ينتحل صفة المؤسّسة ويعرض قروضًا وهميّة. دفع عدد من المجنيّ عليهم رسومًا مقدّمة لم تعد. يُحوّل الحساب الاحتيالي إلى الرابط omantel-loan-portal.top.',
  },
  {
    label_en: 'Cyber extortion',
    label_ar: 'ابتزاز إلكتروني',
    sub_en: 'Threats to disclose private images via a messaging app.',
    sub_ar: 'تهديد بنشر صور خاصّة عبر تطبيق مراسلة.',
    text_en: 'A government employee reports that an unknown person threatens to publish private images via a messaging app unless he transfers OMR 2,000 within 24 hours. The contact is a foreign number +44 77 0900 4412. Demanded payment to wallet TRX-1KX...',
    text_ar: 'يُفيد موظّف حكومي بأنّ شخصًا مجهولًا يهدّده بنشر صور خاصّة عبر تطبيق مراسلة ما لم يرسل ٠٢،٠٠٠ ر.ع. خلال ٤٢ ساعة. التواصل جارٍ عبر رقم أجنبي +44 77 0900 4412، والدفع مطلوب إلى محفظة TRX-1KX...',
  },
];

/**
 * Page 3 — INTAKE TERMINAL
 * Free-form statement → live OSINT recon stream → AI inference → /app/result.
 */
export default function NewCase({ onResult }) {
  const [text, setText] = useState('');
  const [phase, setPhase] = useState('idle'); // idle | recon | inference
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);
  const [reconStream, setReconStream] = useState([]); // log lines streamed in
  const [reconResult, setReconResult] = useState(null); // final packet during loading
  const taRef = useRef(null);
  const { lang, t } = usePrefs();
  const arDir = lang === 'ar' ? 'rtl' : 'ltr';
  const serif = lang === 'ar'
    ? 'var(--font-display-ar), Amiri, serif'
    : 'ui-serif, Georgia, var(--font-display-ar), Amiri, serif';
  const displayFont = lang === 'ar'
    ? 'var(--font-display-ar), Amiri, serif'
    : 'var(--font-display), Fraunces, serif';

  const matched = scanArticles(text);

  /* ticker */
  useEffect(() => {
    if (phase === 'idle') return;
    const t = setInterval(() => setTick((x) => x + 1), 100);
    return () => clearInterval(t);
  }, [phase]);

  const canSubmit = text.trim().length >= 30 && phase === 'idle';

  async function submit() {
    if (!canSubmit) return;
    setError(null);
    setReconStream([]);
    setReconResult(null);
    setTick(0);
    setPhase('recon');

    /* 1️⃣ run recon synchronously, then animate the log lines in. */
    const recon = runRecon(text.trim());
    setReconResult(recon);
    const lines = reconLogLines(recon);
    for (let i = 0; i < lines.length; i++) {
      await new Promise((r) => setTimeout(r, 120 + Math.random() * 80));
      setReconStream((s) => [...s, lines[i]]);
    }
    await new Promise((r) => setTimeout(r, 350));

    /* 2️⃣ AI inference */
    setPhase('inference');
    try {
      const result = await analyzeIncident(text.trim(), recon);
      onResult({
        description: text.trim(),
        recon,
        result,
        ts: new Date().toISOString(),
      });
      navigate('/app/result');
    } catch (e) {
      setError(e.message || String(e));
      setPhase('idle');
    }
  }

  function onKey(e) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  }

  function loadExample(t) {
    setText(t);
    setTimeout(() => taRef.current?.focus(), 0);
  }

  const charCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const loading = phase !== 'idle';
  const phaseLabel =
    phase === 'recon'     ? t({ en: 'OSINT RECON SWEEP', ar: 'مسح استخبارات مفتوحة' }) :
    phase === 'inference' ? t({ en: 'LLM INFERENCE',     ar: 'تحليل النموذج اللغوي' })   :
                            t({ en: 'ANALYZE STATEMENT', ar: 'تحليل الإفادة' });

  return (
    <div className="px-6 sm:px-10 lg:px-16 py-12">
      <div className="mx-auto max-w-[1280px] grid grid-cols-12 gap-x-12 gap-y-10">

        {/* ───── Left 8/12 ───── */}
        <section className="col-span-12 lg:col-span-8 min-w-0">
          <AppEyebrow num="03" en="INTAKE TERMINAL" ar="إدخال البلاغ" />

          <h1
            className="text-[44px] sm:text-[60px] leading-[0.98] text-ink-100 mt-7 max-w-[20ch]"
            style={{ fontFamily: displayFont, letterSpacing: lang === 'ar' ? '-0.005em' : '-0.022em' }}
            dir={arDir}
          >
            {lang === 'ar' ? (
              <>
                اسرد تفاصيل البلاغ.<br/>
                <span className="text-ember-400/85 italic">بأيّ لغة، بأيّ صياغة.</span>
              </>
            ) : (
              <>
                Describe the incident.<br/>
                <span className="text-ember-400/85 italic">In any words. Any language.</span>
              </>
            )}
          </h1>
          <p
            className="mt-6 text-ink-300 text-[15px] leading-[1.95] max-w-[64ch]"
            style={{ fontFamily: serif }}
            dir={arDir}
          >
            {t({
              en: 'Console parses your statement, runs an OSINT recon sweep on every entity it can recognise, and matches the result against four Royal Decrees in force. No templates. No checkboxes.',
              ar: 'تحلّل الوحدة إفادتك، ثم تُجري مسحًا استخباريًا على كل عنصر تستطيع تمييزه، وتُطابق النتيجة على أربعة مراسيم سلطانية سارية. بلا قوالب جاهزة، بلا خيارات تعبئة.',
            })}
          </p>

          {/* Statement sheet */}
          <div className="mt-12 relative">
            <div className="flex items-baseline gap-3 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55 mb-3">
              <span className="text-ember-400">●</span>
              <span>{t({ en: 'STATEMENT SHEET', ar: 'ورقة الإفادة' })}</span>
              <span className="text-ember-500/30">·</span>
              <span
                className="normal-case tracking-tight"
                style={{ fontFamily: lang === 'ar' ? 'var(--font-display), Fraunces, serif' : 'var(--font-display-ar), Amiri, serif' }}
              >
                {lang === 'ar' ? 'STATEMENT SHEET' : 'ورقة الإفادة'}
              </span>
              <span className="h-px flex-1 bg-ember-500/15" />
              <span className="tnum text-ember-500/45">
                {String(charCount).padStart(4, '0')} {t({ en: 'CHR', ar: 'حرف' })} · {wordCount} {t({ en: 'WRD', ar: 'كلم' })}
              </span>
            </div>

            <div className="relative bg-ink-950 border border-ember-500/15 focus-within:border-ember-500/45 transition-colors duration-300">
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.07]"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(0deg, transparent 0 31px, oklch(0.79 0.15 58) 31px 32px)',
                }}
              />
              <textarea
                ref={taRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={onKey}
                disabled={loading}
                rows={11}
                placeholder={t({
                  en: 'e.g. The complainant received an SMS titled «Bank Muscat update» containing a deceptive link…',
                  ar: 'مثال: استلم المُبلّغ رسالة بعنوان «تحديث بنك مسقط» تحتوي رابطًا احتياليًا…',
                })}
                dir="auto"
                className="relative w-full bg-transparent text-ink-100 px-7 py-6 outline-none resize-none leading-[32px] text-[17px] disabled:text-ember-400/60 placeholder:text-ember-500/30"
                style={{ fontFamily: serif }}
              />
            </div>

            {/* Submit rule-button */}
            <button
              type="button"
              onClick={submit}
              disabled={!canSubmit}
              className={`relative mt-px w-full h-12 overflow-hidden border border-t-0 border-ember-500/15 group transition-colors ${
                canSubmit ? 'hover:border-ember-500/55 cursor-pointer' : 'cursor-not-allowed'
              }`}
            >
              <AnimatePresence>
                {loading && (
                  <motion.span
                    key="fill"
                    className="absolute inset-y-0 left-0 bg-ember-500/15"
                    initial={{ width: 0 }}
                    animate={{ width: '100%' }}
                    transition={{ duration: 3.6, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
              </AnimatePresence>
              <span className={`relative h-full flex items-center justify-between px-7 font-mono text-[11px] tracking-[0.32em] uppercase ${
                canSubmit ? 'text-ember-300' : loading ? 'text-ember-300' : 'text-ember-500/35'
              }`}>
                {loading ? (
                  <>
                    <span>▷ {phaseLabel}</span>
                    <span className="tnum text-ember-300/80">
                      t+0:{String(Math.floor(tick / 10)).padStart(2, '0')}.{tick % 10}s
                    </span>
                  </>
                ) : (
                  <>
                    <span className="flex items-center gap-3">
                      <span>▷ {t({ en: 'ANALYZE STATEMENT', ar: 'تحليل الإفادة' })}</span>
                    </span>
                    <span className="flex items-center gap-2 text-ember-500/55">{t({ en: 'PRESS', ar: 'اضغط' })} <Kbd>⌘</Kbd> <Kbd>↵</Kbd></span>
                  </>
                )}
              </span>
            </button>

            {/* Live recon stream during loading */}
            <AnimatePresence>
              {loading && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-px border border-t-0 border-ember-500/15 bg-ink-950">
                    <div className="px-7 py-5 font-mono text-[12px] leading-[1.85] text-ember-300/85 tnum">
                      {reconStream.map((ln, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.25 }}
                          className="whitespace-pre overflow-hidden text-ellipsis"
                        >
                          {ln}
                        </motion.div>
                      ))}
                      {phase === 'inference' && (
                        <motion.div
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                          className="mt-3 pt-3 border-t border-ember-500/15 text-ember-400"
                        >
                          ▷ {t({
                            en: 'inference …  retrieving statutes from RD 12/2011, RD 6/2022, RD 7/2018, RD 64/2008',
                            ar: 'تحليل … جلب المواد من المراسيم 12/2011 و 6/2022 و 7/2018 و 64/2008',
                          })}
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-3 px-4 py-3 border border-seal-500/40 bg-seal-700/10 font-mono text-[11px] text-seal-500 tracking-[0.12em]"
                >
                  ✗ {t({ en: 'INFERENCE FAILED', ar: 'فشل التحليل' })} — {error}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Examples */}
          <div className="mt-14">
            <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55 mb-5">
              <span>{t({ en: 'QUICK STARTERS', ar: 'بدايات سريعة' })}</span>
              <span className="h-px flex-1 bg-ember-500/15" />
              <span>03</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-ember-500/15">
              {EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => loadExample(lang === 'ar' ? ex.text_ar : ex.text_en)}
                  disabled={loading}
                  className="group text-left p-5 bg-ink-900 hover:bg-ink-850 transition-colors duration-300 disabled:opacity-40"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55 mb-3">
                    <span className="tnum text-ember-400">EX-{String(i + 1).padStart(2, '0')}</span>
                    <span>{t({ en: 'LOAD →', ar: 'تحميل →' })}</span>
                  </div>
                  <div
                    className="text-[19px] text-ink-100 leading-tight"
                    style={{ fontFamily: displayFont }}
                    dir={arDir}
                  >
                    {lang === 'ar' ? ex.label_ar : ex.label_en}
                  </div>
                  <div className="mt-2 text-[12px] text-ink-500 leading-relaxed" dir={arDir} style={{ fontFamily: serif }}>
                    {lang === 'ar' ? ex.sub_ar : ex.sub_en}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ───── Right 4/12: corpus matrix ───── */}
        <aside className="col-span-12 lg:col-span-4 min-w-0">
          <div className="lg:sticky lg:top-32">
            <AppEyebrow num="04" en="LEGAL CORPUS" ar="المراسيم السلطانية" />

            <p className="mt-5 text-[12px] font-mono tracking-[0.18em] uppercase text-ember-500/55 leading-relaxed" dir={arDir}>
              {t({
                en: 'Live cross-reference. Articles your statement triggers light up in ember.',
                ar: 'مرجعيّة حيّة. تضيء المواد التي تُثيرها إفادتك بلون الجمر.',
              })}
            </p>

            {/* per-decree blocks */}
            <div className="mt-7 space-y-7">
              {DECREES.map((d) => {
                const articles = ARTICLES.filter((a) => a.decree_id === d.id);
                const hits = articles.filter((a) => matched.has(a.id)).length;
                return (
                  <div key={d.id}>
                    <div className="flex items-baseline justify-between gap-3 mb-2">
                      <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-400">{d.short}</div>
                      <div className={`font-mono text-[10px] tnum tracking-[0.18em] uppercase ${
                        hits ? 'text-ember-400' : 'text-ember-500/30'
                      }`}>{hits}/{articles.length} {t({ en: 'HIT', ar: 'مطابق' })}</div>
                    </div>
                    <div className="text-[14px] text-ink-100 leading-snug" style={{ fontFamily: displayFont }} dir={arDir}>
                      {lang === 'ar' ? d.title_ar : d.title_en}
                    </div>
                    <div
                      className="text-[11px] text-ink-500 leading-snug mb-3"
                      style={{ fontFamily: lang === 'ar' ? 'var(--font-display), Fraunces, serif' : 'var(--font-display-ar), Amiri, serif' }}
                      dir={lang === 'ar' ? 'ltr' : 'rtl'}
                    >
                      {lang === 'ar' ? d.title_en : d.title_ar}
                    </div>
                    <ol className="border-t border-ember-500/15">
                      {articles.map((a) => {
                        const hit = matched.has(a.id);
                        return (
                          <motion.li
                            key={a.id}
                            animate={{ backgroundColor: hit ? 'oklch(0.79 0.15 58 / 0.06)' : 'oklch(0.18 0.022 56 / 0)' }}
                            transition={{ duration: 0.4 }}
                            className="grid grid-cols-[60px_1fr_auto] items-baseline gap-3 px-1 py-2.5 border-b border-ember-500/10"
                          >
                            <span className={`font-mono text-[10px] tracking-[0.18em] tnum ${hit ? 'text-ember-400' : 'text-ember-500/35'}`}>
                              {t({ en: 'ART', ar: 'مادة' })} {a.id}
                            </span>
                            <span
                              className={`text-[13px] leading-tight ${hit ? 'text-ink-100' : 'text-ink-500'}`}
                              dir={arDir}
                              style={lang === 'ar' ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}
                            >
                              {lang === 'ar' ? a.title_ar : a.title_en}
                            </span>
                            <span className={`font-mono text-[9px] tracking-[0.22em] uppercase ${hit ? 'text-ember-400' : 'text-ember-500/25'}`}>
                              {hit ? `● ${t({ en: 'MATCH', ar: 'مطابق' })}` : '○'}
                            </span>
                          </motion.li>
                        );
                      })}
                    </ol>
                  </div>
                );
              })}
            </div>

            <div className="mt-9 pt-6 border-t border-ember-500/15">
              <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55 mb-3">
                {t({ en: 'WHAT THE CONSOLE WILL DO', ar: 'ما ستقوم به الوحدة' })}
              </div>
              <ol className="space-y-3 text-[13px] text-ink-300 leading-relaxed" dir={arDir}>
                <li className="flex items-baseline gap-3">
                  <span className="font-mono text-[10px] tnum text-ember-400">01</span>
                  <span style={{ fontFamily: serif }}>{t({
                    en: 'Extract entities — domains, IPs, MSISDN, IBAN, brands, amounts.',
                    ar: 'استخراج العناصر — النطاقات، عناوين IP، الأرقام الهاتفيّة، IBAN، العلامات، المبالغ.',
                  })}</span>
                </li>
                <li className="flex items-baseline gap-3">
                  <span className="font-mono text-[10px] tnum text-ember-400">02</span>
                  <span style={{ fontFamily: serif }}>{t({
                    en: 'Cross-check against the brand watchlist and risky-TLD index.',
                    ar: 'المطابقة مع قائمة العلامات المراقبة وفهرس الامتدادات عالية الخطورة.',
                  })}</span>
                </li>
                <li className="flex items-baseline gap-3">
                  <span className="font-mono text-[10px] tnum text-ember-400">03</span>
                  <span style={{ fontFamily: serif }}>{t({
                    en: 'Cite the correct article from the four Royal Decrees by ID.',
                    ar: 'الاستناد إلى المادّة المناسبة من المراسيم الأربعة برقمها.',
                  })}</span>
                </li>
                <li className="flex items-baseline gap-3">
                  <span className="font-mono text-[10px] tnum text-ember-400">04</span>
                  <span style={{ fontFamily: serif }}>{t({
                    en: 'Recommend prioritised investigation steps & evidence list.',
                    ar: 'اقتراح خطوات تحقيق مرتّبة بالأولويّة وقائمة أدلّة لجمعها.',
                  })}</span>
                </li>
              </ol>
            </div>
          </div>
        </aside>
      </div>

      <div className="sr-only" aria-live="polite">
        {phase === 'recon' ? 'OSINT recon running' :
         phase === 'inference' ? 'AI inference running' : ''}
      </div>
    </div>
  );
}
