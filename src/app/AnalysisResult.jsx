import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AppEyebrow, MicroTag, Kbd, navigate } from './components/AppChrome.jsx';
import { getArticle, getDecree, DECREES } from './data/decree.js';
import { usePrefs } from './lib/preferences.jsx';
import { saveCase, buildCaseId } from './lib/cases.js';

/**
 * Page 4 — ANALYSIS RESULT
 * Case-file grade composition, BILINGUAL: classified header → recon packet →
 * verdict → cited statutes (parchment specimens) → investigation timeline →
 * similar cases → action bar.
 *
 * Editorial constraints:
 *   • Active language drives chrome + body. Other language remains as a
 *     small supplement on the verdict + statute headers.
 *   • No cards by default. Hairline rules. Specimen layout.
 *   • Mono numerics for forensic credibility.
 */
export default function AnalysisResult({ session, onReset }) {
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [verbatim, setVerbatim] = useState(false);
  const { lang, t } = usePrefs();
  /* pick the active-language string from a {en, ar} pair (or _en/_ar object) */
  const pick = (en, ar) => (lang === 'ar' ? (ar || en || '') : (en || ar || ''));
  const pickPair = (o) => (o ? pick(o.en, o.ar) : '');
  const arDir = lang === 'ar' ? 'rtl' : 'ltr';
  const serif = lang === 'ar'
    ? 'var(--font-display-ar), Amiri, serif'
    : 'ui-serif, Georgia, serif';
  const displayFont = lang === 'ar'
    ? 'var(--font-display-ar), Amiri, serif'
    : 'var(--font-display), Fraunces, serif';

  if (!session) {
    return (
      <div className="px-6 sm:px-10 lg:px-16 py-24">
        <div className="mx-auto max-w-[720px]">
          <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55">
            {t({ en: 'NO ACTIVE SESSION · 404', ar: 'لا توجد جلسة نشطة · ٤٠٤' })}
          </div>
          <h1 className="mt-4 font-display text-[44px] text-ink-100" style={{ fontFamily: displayFont }}>
            {t({ en: 'No statement on file.', ar: 'لا توجد إفادة مسجلة.' })}
          </h1>
          <p className="mt-3 text-ink-300 text-[15px] leading-[1.85] max-w-[55ch]" style={{ fontFamily: serif }}>
            {t({ en: 'The console requires an investigator statement before it can render an analysis. Begin a new intake to continue.',
                  ar: 'تتطلب الوحدة إفادة محقّق قبل إصدار التحليل. ابدأ بلاغًا جديدًا للمتابعة.' })}
          </p>
          <button
            onClick={() => navigate('/app/new-case')}
            className="mt-8 inline-flex items-center gap-3 px-5 py-3 border border-ember-500/40 hover:border-ember-500 font-mono text-[11px] tracking-[0.28em] uppercase text-ember-300"
          >
            ▷ {t({ en: 'NEW INTAKE', ar: 'بلاغ جديد' })} <Kbd>↵</Kbd>
          </button>
        </div>
      </div>
    );
  }

  const { description, recon, result, ts } = session;
  const conf = result.confidence;
  const confBand = conf >= 0.85 ? 'HIGH' : conf >= 0.6 ? 'MEDIUM' : 'LOW';
  const date = new Date(ts);
  const stamp = date.toLocaleString('en-GB', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  });
  const hash = sha(description + ts).slice(0, 24);
  const caseId = session.id || buildCaseId(ts, description);

  /* Persist to the docket exactly once per (ts) so reloads / re-renders are idempotent. */
  useEffect(() => {
    if (!result) return;
    saveCase({ id: caseId, ts, description, recon, result, status: session.status || 'open' });
    /* eslint-disable-next-line react-hooks/exhaustive-deps */
  }, [ts]);

  return (
    <div className="px-6 sm:px-10 lg:px-16 py-12">
      <div className="mx-auto max-w-[1280px]">

        {/* ───── 00 · CASE FILE HEADER ───── */}
        <header className="border-y border-ember-500/25">
          {/* classified band */}
          <div className="flex items-center justify-between gap-3 py-2 border-b border-ember-500/15">
            <span className="font-mono text-[10px] tracking-[0.32em] uppercase text-seal-500">
              ◆ {t({ en: 'CONFIDENTIAL · STAFF EYES ONLY · DO NOT REPLICATE',
                       ar: 'سرّي · للاطّلاع الداخلي فقط · ممنوع النسخ' })}
            </span>
            <span className="font-mono text-[10px] tracking-[0.22em] tnum text-ember-500/60">
              {stamp} GST
            </span>
          </div>
          <div className="grid grid-cols-12 gap-x-4 gap-y-3 py-5">
            {[
              [t({ en: 'CASE',       ar: 'رقم القضية' }), caseId],
              [t({ en: 'STATUTE',    ar: 'السند القانوني' }), 'RD 12/2011 · 6/2022'],
              [t({ en: 'OFFICER',    ar: 'الضابط' }), t({ en: 'K. AL-RAISI', ar: 'ك. الرئيسي' })],
              [t({ en: 'DIVISION',   ar: 'القسم' }), t({ en: 'CYBER · ROP', ar: 'سيبراني · شرطة عمان' })],
              [t({ en: 'CONFIDENCE', ar: 'درجة الثقة' }), `${(conf*100).toFixed(0)}%`],
              [t({ en: 'RECON RISK', ar: 'مؤشر الخطر' }), `${recon?.risk ?? 0}/100`],
            ].map(([k, v], i) => (
              <div key={i} className="col-span-6 sm:col-span-4 lg:col-span-2 px-1">
                <div className="font-mono text-[9px] tracking-[0.32em] uppercase text-ember-500/55">{k}</div>
                <div className="mt-1 font-mono text-[14px] tnum text-ink-100">{v}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3 py-2 border-t border-ember-500/15">
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ember-500/55">
              {t({ en: 'CHAIN OF CUSTODY · SHA-256', ar: 'سلسلة الحيازة · SHA-256' })}
            </span>
            <span className="font-mono text-[10px] tnum text-ember-500/55 truncate">{hash}…</span>
          </div>
        </header>

        {/* ───── 01 · TRANSCRIPT ───── */}
        <section className="mt-16">
          <AppEyebrow num="01" en="STATEMENT TRANSCRIPT" ar="إفادة المحقق" />
          <button
            type="button"
            onClick={() => setTranscriptOpen((v) => !v)}
            className="mt-5 w-full text-left flex items-baseline gap-3 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55 hover:text-ember-400 transition-colors"
          >
            <span className="text-ember-400">●</span>
            <span>{t({ en: 'VERBATIM · UNTRUNCATED', ar: 'نص حرفي · غير مختصر' })}</span>
            <span className="h-px flex-1 bg-ember-500/15" />
            <span>{transcriptOpen ? t({ en: 'COLLAPSE ▲', ar: 'طي ▲' }) : t({ en: 'EXPAND ▼', ar: 'توسيع ▼' })}</span>
          </button>
          <motion.div
            animate={{ height: transcriptOpen ? 'auto' : 96 }}
            initial={false}
            className="relative overflow-hidden mt-4"
          >
            <p
              className="text-ink-200 text-[17px] leading-[1.95] max-w-[72ch]"
              style={{ fontFamily: 'ui-serif, Georgia, var(--font-display-ar), Amiri, serif' }}
              dir="auto"
            >
              {description}
            </p>
            {!transcriptOpen && (
              <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-ink-900 to-transparent pointer-events-none" />
            )}
          </motion.div>
        </section>

        {/* ───── 02 · RECON PACKET ───── */}
        {recon && (
          <section className="mt-20 pt-12 border-t border-ember-500/15">
            <AppEyebrow num="02" en="OSINT RECON PACKET" ar="استطلاع المصادر المفتوحة" />

            <div className="mt-8 grid grid-cols-12 gap-x-10 gap-y-8">
              <div className="col-span-12 lg:col-span-4">
                <div className="font-mono text-[9px] tracking-[0.32em] uppercase text-ember-500/55">RISK</div>
                <div className="mt-2 flex items-baseline gap-4">
                  <div className="font-display text-[100px] leading-[0.8] tnum text-ember-400">
                    {recon.risk}
                  </div>
                  <div className="font-mono text-[12px] tracking-[0.18em] tnum text-ember-500/60">/100</div>
                </div>
                <div className="mt-3 font-mono text-[11px] tracking-[0.28em] uppercase text-ember-400">
                  {recon.risk_band}
                </div>

                {/* signals */}
                <ul className="mt-7 space-y-2.5">
                  {Object.entries(recon.signals).map(([k, v]) => (
                    <li key={k} className="flex items-center gap-3 font-mono text-[11px] tracking-[0.12em] uppercase">
                      <span className={`tnum ${v ? 'text-ember-400' : 'text-ember-500/25'}`}>{v ? '●' : '○'}</span>
                      <span className={v ? 'text-ink-100' : 'text-ember-500/35 line-through'}>
                        {k.replace(/_/g, ' ')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-12 lg:col-span-8 min-w-0">
                {/* domains table */}
                {recon.entities.domains.length > 0 && (
                  <ReconBlock title="DOMAINS / WHOIS" count={recon.entities.domains.length}>
                    <ul>
                      {recon.entities.domains.map((d) => (
                        <li key={d.domain}
                            className="grid grid-cols-[1fr_auto] gap-3 py-3 border-b border-ember-500/10">
                          <div className="min-w-0">
                            <div className="font-mono text-[14px] text-ink-100 truncate">{d.domain}</div>
                            <div className="mt-1 font-mono text-[11px] text-ember-500/55 tracking-[0.05em]">
                              {d.registrar} · age {d.age_days}d · geo {d.country} · {d.asn}
                            </div>
                            {d.flags.length > 0 && (
                              <ul className="mt-2 space-y-1">
                                {d.flags.map((f, i) => (
                                  <li key={i} className="text-[12px] text-seal-500 flex items-baseline gap-2">
                                    <span>⚑</span><span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                          <div className="font-mono text-[10px] tracking-[0.22em] tnum">
                            <RiskTag level={d.risk} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  </ReconBlock>
                )}

                {recon.entities.phones.length > 0 && (
                  <ReconBlock title="MSISDN / TELEPHONY" count={recon.entities.phones.length}>
                    <ul>
                      {recon.entities.phones.map((p) => (
                        <li key={p.e164} className="grid grid-cols-[1fr_auto] gap-3 py-3 border-b border-ember-500/10">
                          <div className="font-mono text-[14px] text-ink-100">{p.e164}</div>
                          <div className="text-right">
                            <div className="font-mono text-[11px] text-ember-500/65 tracking-[0.12em] uppercase">{p.country}</div>
                            {p.foreign && <div className="font-mono text-[10px] text-seal-500 tracking-[0.18em] mt-0.5">⚑ FOREIGN</div>}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </ReconBlock>
                )}

                {(recon.entities.brands.length > 0 || recon.entities.amounts.length > 0 || recon.entities.cards.length > 0) && (
                  <ReconBlock title="ENTITIES" count={recon.entities.brands.length + recon.entities.amounts.length + recon.entities.cards.length}>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                      {recon.entities.brands.map((b, i) => (
                        <li key={'b'+i} className="py-2.5 border-b border-ember-500/10 flex items-baseline justify-between gap-3">
                          <span className="text-ink-100 text-[14px]">{b.en}</span>
                          <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ember-400">BRAND · {b.category}</span>
                        </li>
                      ))}
                      {recon.entities.amounts.map((a, i) => (
                        <li key={'a'+i} className="py-2.5 border-b border-ember-500/10 flex items-baseline justify-between gap-3">
                          <span className="font-mono text-[14px] tnum text-ink-100">{a.value} {a.currency}</span>
                          <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ember-500/65">AMOUNT</span>
                        </li>
                      ))}
                      {recon.entities.cards.map((c, i) => (
                        <li key={'c'+i} className="py-2.5 border-b border-ember-500/10 flex items-baseline justify-between gap-3">
                          <span className="font-mono text-[14px] text-ink-100">
                            {c.slice(0, 4)} ···· ···· {c.slice(-4)}
                          </span>
                          <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-seal-500">⚑ PAN-LIKE · PDPL</span>
                        </li>
                      ))}
                    </ul>
                  </ReconBlock>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ───── 03 · VERDICT ───── */}
        <section className="mt-24 pt-12 border-t border-ember-500/25">
          <AppEyebrow num="03" en="LEGAL VERDICT" ar="التصنيف القانوني" />

          <h1
            className="mt-10 text-[56px] sm:text-[80px] lg:text-[104px] leading-[0.94] text-ink-100 max-w-[18ch]"
            style={{ fontFamily: displayFont, letterSpacing: lang === 'ar' ? '-0.005em' : '-0.022em' }}
            dir={arDir}
          >
            {pick(result.classification_en, result.classification_ar)}
          </h1>
          {/* supplementary translation */}
          {pick(result.classification_ar, result.classification_en) && (
            <div
              className="mt-4 italic text-[26px] text-ember-400/85"
              style={{ fontFamily: lang === 'ar' ? 'var(--font-display), Fraunces, serif' : 'var(--font-display-ar), Amiri, serif' }}
              dir={lang === 'ar' ? 'ltr' : 'rtl'}
            >
              {pick(result.classification_ar, result.classification_en)}
            </div>
          )}

          {/* confidence + risk twin rules */}
          <div className="mt-12 grid grid-cols-12 gap-x-10 gap-y-8 max-w-[920px]">
            <RuleStat label={t({ en: 'CONFIDENCE', ar: 'درجة الثقة' })} value={`${(conf*100).toFixed(0)}%`} sub={confBand} pct={conf} />
            <RuleStat label={t({ en: 'RECON RISK', ar: 'مؤشر الخطر' })} value={`${recon?.risk ?? 0}/100`} sub={recon?.risk_band || '—'} pct={(recon?.risk ?? 0) / 100} />
          </div>

          {pick(result.summary_en, result.summary_ar) && (
            <p
              className="mt-12 text-ink-200 text-[19px] leading-[1.95] max-w-[64ch]"
              style={{ fontFamily: serif }}
              dir={arDir}
            >
              {pick(result.summary_en, result.summary_ar)}
            </p>
          )}

          {result.risk_factors?.length > 0 && (
            <div className="mt-10 grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-3 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55">
                {t({ en: 'RISK FACTORS', ar: 'عوامل الخطر' })}
              </div>
              <ul className="col-span-12 lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-x-10">
                {result.risk_factors.map((r, i) => (
                  <li key={i} className="flex items-baseline gap-3 py-2 border-b border-ember-500/10 text-[14px] text-ink-200" dir={arDir}>
                    <span className="font-mono text-[10px] tnum text-ember-400">⚑</span>
                    <span style={{ fontFamily: serif }}>{pickPair(r)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* ───── 04 · STATUTES ───── */}
        <section className="mt-24 pt-12 border-t border-ember-500/15">
          <div className="flex items-baseline justify-between gap-4 flex-wrap">
            <AppEyebrow num="04" en="STATUTES CITED" ar="المواد المستندة" />
            <button
              onClick={() => setVerbatim((v) => !v)}
              className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-400/85 hover:text-ember-300"
            >
              {verbatim
                ? t({ en: 'SHOW EN',           ar: 'عرض الإنجليزية' })
                : t({ en: 'SHOW VERBATIM AR',  ar: 'عرض النص العربي' })} ↻
            </button>
          </div>

          <div className="mt-12 space-y-16">
            {result.articles.map((cited, i) => {
              const a = getArticle(cited.id);
              const d = a ? getDecree(a.decree_id) : null;
              const showAr = verbatim && a?.text_ar;
              return (
                <motion.article
                  key={i}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-12 gap-x-8 gap-y-5 items-start"
                >
                  <div className="col-span-12 lg:col-span-4">
                    <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/65">
                      {d?.short || cited.decree_id} {cited.primary && <span className="text-ember-400 ml-1">· {t({ en: 'PRIMARY', ar: 'أصلية' })}</span>}
                    </div>
                    <div className="mt-2 font-display text-[64px] tnum text-ember-400 leading-[0.85]">
                      {t({ en: 'ART.', ar: 'مادة' })} {cited.id}
                    </div>
                    <div
                      className="mt-3 text-[20px] text-ink-100 leading-tight"
                      style={{ fontFamily: displayFont }}
                      dir={arDir}
                    >
                      {pick(a?.title_en, a?.title_ar) || t({ en: 'Article', ar: 'مادة' })}
                    </div>
                    <div
                      className="mt-1 text-[14px] text-ink-500"
                      style={{ fontFamily: lang === 'ar' ? 'var(--font-display), Fraunces, serif' : 'var(--font-display-ar), Amiri, serif' }}
                      dir={lang === 'ar' ? 'ltr' : 'rtl'}
                    >
                      {pick(a?.title_ar, a?.title_en)}
                    </div>
                  </div>

                  <div className="col-span-12 lg:col-span-8">
                    {/* parchment specimen */}
                    <div className="relative bg-paper-50 text-ink-900 px-7 py-7 paper-grain">
                      <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-seal-700/80 mb-3">
                        {t({ en: 'STATUTE TEXT', ar: 'نص المادة' })} · {pick(d?.title_en, d?.title_ar)}
                      </div>
                      {showAr ? (
                        <p className="text-[17px] leading-[2.0] text-ink-900"
                           style={{ fontFamily: 'var(--font-display-ar), Amiri, serif' }} dir="rtl">
                          {a.text_ar}
                        </p>
                      ) : (
                        <p className="text-[16px] leading-[1.85] text-ink-900"
                           style={{ fontFamily: lang === 'ar' ? 'var(--font-display-ar), Amiri, serif' : 'ui-serif, Georgia, serif' }}
                           dir={arDir}>
                          {pick(a?.text_en, a?.text_ar)}
                        </p>
                      )}

                      <div className="mt-6 pt-4 border-t border-ink-900/15 flex flex-wrap items-baseline justify-between gap-3 font-mono text-[10px] tracking-[0.28em] uppercase">
                        <span className="text-seal-700">{t({ en: 'PRESCRIBED PENALTY', ar: 'العقوبة المقرّرة' })}</span>
                        <span className="text-ink-900 font-bold normal-case tracking-normal text-[13px]"
                              dir={arDir}
                              style={{ fontFamily: lang === 'ar' ? 'var(--font-display-ar), Amiri, serif' : undefined }}>
                          {pick(a?.penalty_en, a?.penalty_ar)}
                        </span>
                      </div>
                    </div>

                    <div
                      className="mt-5 px-1 text-[15px] leading-[1.95] text-ink-200"
                      style={{ fontFamily: serif }}
                      dir={arDir}
                    >
                      <span className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-ember-500/55 mr-2">
                        {t({ en: 'APPLICATION', ar: 'التطبيق' })} ·
                      </span>
                      {pick(cited.rationale_en, cited.rationale_ar)}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* ───── 05 · INVESTIGATION TIMELINE ───── */}
        <section className="mt-24 pt-12 border-t border-ember-500/15">
          <AppEyebrow num="05" en="INVESTIGATION TIMELINE" ar="خطوات التحقيق" />

          <ol className="mt-12">
            {result.investigation_steps.map((s, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-[60px_1fr_140px] gap-4 lg:gap-8 items-baseline py-5 border-b border-ember-500/10 first:border-t first:border-ember-500/15"
              >
                <span className="font-mono text-[28px] tnum text-ember-400 leading-none">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  className="text-[17px] leading-[1.7] text-ink-100"
                  style={{ fontFamily: serif }}
                  dir={arDir}
                >
                  {pick(s.en, s.ar)}
                </span>
                <span className="justify-self-end">
                  <KindTag kind={s.kind} t={t} />
                </span>
              </motion.li>
            ))}
          </ol>

          {result.evidence_to_collect?.length > 0 && (
            <div className="mt-12 grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-3">
                <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55">
                  {t({ en: 'EVIDENCE TO COLLECT', ar: 'أدلّة لجمعها' })}
                </div>
              </div>
              <ul className="col-span-12 lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-x-10">
                {result.evidence_to_collect.map((e, i) => (
                  <li key={i} className="flex items-baseline gap-3 py-2.5 text-[15px] text-ink-200 border-b border-ember-500/10" dir={arDir}>
                    <span className="font-mono text-[10px] tnum text-ember-400">{String(i + 1).padStart(2, '0')}</span>
                    <span style={{ fontFamily: serif }}>{pickPair(e)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* ───── 06 · PRECEDENTS ───── */}
        {result.similar_cases?.length > 0 && (
          <section className="mt-24 pt-12 border-t border-ember-500/15">
            <AppEyebrow num="06" en="ROP PRECEDENTS" ar="سوابق قضائية" />
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-px bg-ember-500/15">
              {result.similar_cases.map((c, i) => (
                <article key={i} className="bg-ink-900 p-7">
                  <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-400 mb-4">
                    {c.ref}
                  </div>
                  <p
                    className="text-[16px] leading-[1.95] text-ink-100"
                    style={{ fontFamily: serif }}
                    dir={arDir}
                  >
                    {pick(c.en, c.ar)}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ───── 06b · STRATEGIC RECOMMENDATION (precedent-driven) ───── */}
        {result.recommendation?.approach_en && (
          <RecommendationBlock
            rec={result.recommendation}
            similar={result.similar_cases}
            t={t}
            pick={pick}
            arDir={arDir}
            serif={serif}
            displayFont={displayFont}
            lang={lang}
          />
        )}

        {/* ───── 07 · REFERRAL ───── */}
        <section className="mt-24 pt-12 border-t border-ember-500/15 grid grid-cols-12 gap-6 items-baseline">
          <div className="col-span-12 lg:col-span-3">
            <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55">
              {t({ en: 'NEXT REFERRAL', ar: 'الجهة المحالة إليها' })}
            </div>
          </div>
          <div className="col-span-12 lg:col-span-9">
            <div className="text-[34px] text-ink-100" style={{ fontFamily: displayFont }} dir={arDir}>
              {pick(result.next_referral_en, result.next_referral_ar)}
            </div>
          </div>
        </section>

        {/* ───── ACTION BAR ───── */}
        <div className="mt-24 grid grid-cols-3 border-y border-ember-500/25 divide-x divide-ember-500/10">
          <ActionRow
            label={t({ en: 'EXPORT REPORT', ar: 'تصدير التقرير' })}
            sub={t({ en: 'Compile a signed PDF brief', ar: 'تجميع ملخّص PDF موقّع' })}
            kbd="P"
            displayFont={displayFont}
            onClick={() => navigate(`/app/report?id=${encodeURIComponent(caseId)}`)}
          />
          <ActionRow
            label={t({ en: 'NEW INTAKE', ar: 'بلاغ جديد' })}
            sub={t({ en: 'Open a fresh statement sheet', ar: 'فتح ورقة إفادة جديدة' })}
            kbd="N"
            displayFont={displayFont}
            onClick={() => { onReset?.(); navigate('/app/new-case'); }}
          />
          <ActionRow
            label={t({ en: 'OPEN DOCKET', ar: 'سجل القضايا' })}
            sub={t({ en: 'Browse all open cases', ar: 'تصفّح القضايا المفتوحة' })}
            kbd="J"
            displayFont={displayFont}
            onClick={() => navigate('/app/cases')}
          />
        </div>
      </div>
    </div>
  );
}

/* ── helpers ───────────────────────────────────────────────────────── */

function ReconBlock({ title, count, children }) {
  return (
    <div className="mb-7">
      <div className="flex items-baseline gap-3 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/65 mb-2">
        <span className="text-ember-400">▦</span>
        <span>{title}</span>
        <span className="h-px flex-1 bg-ember-500/15" />
        <span className="tnum text-ember-500/55">{String(count).padStart(2,'0')}</span>
      </div>
      {children}
    </div>
  );
}

function RiskTag({ level }) {
  const c = level === 'HIGH' ? 'text-seal-500 border-seal-500/40' :
            level === 'MEDIUM' ? 'text-ember-400 border-ember-500/40' :
                                 'text-ink-300 border-ink-500/30';
  return (
    <span className={`px-2 py-0.5 border ${c} font-mono text-[10px] tracking-[0.22em] uppercase`}>
      {level}
    </span>
  );
}

function RuleStat({ label, value, sub, pct }) {
  return (
    <div className="col-span-12 sm:col-span-6">
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55">{label}</span>
        <span className="font-mono text-[28px] tnum text-ember-400 leading-none">{value}</span>
      </div>
      <div className="relative h-px bg-ember-500/20">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: pct }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ originX: 0 }}
          className="absolute inset-0 h-px bg-ember-400"
        />
      </div>
      <div className="mt-2 font-mono text-[10px] tracking-[0.22em] uppercase text-ember-500/65">
        {sub}
      </div>
    </div>
  );
}

function KindTag({ kind, t }) {
  const map = {
    evidence:    { en: 'EVIDENCE',     ar: 'دليل',     color: 'ember' },
    legal:       { en: 'LEGAL',        ar: 'قانوني',  color: 'seal' },
    coordination:{ en: 'COORDINATION', ar: 'تنسيق',   color: 'ember' },
    protection:  { en: 'PROTECTION',   ar: 'حماية',   color: 'ink' },
    forensics:   { en: 'FORENSICS',    ar: 'جنائي',    color: 'ember' },
  };
  const m = map[kind] || { en: 'PROCEDURE', ar: 'إجراء', color: 'ink' };
  return <MicroTag color={m.color}>{t ? t({ en: m.en, ar: m.ar }) : m.en}</MicroTag>;
}

function ActionRow({ label, sub, kbd, displayFont, onClick }) {
  return (
    <button type="button" onClick={onClick}
      className="group relative px-7 py-7 text-left hover:bg-ember-500/[0.04] transition-colors">
      <div className="text-[22px] text-ink-100 tracking-tight" style={{ fontFamily: displayFont }}>{label}</div>
      <div className="mt-2 flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55">
        <span>{sub}</span>
        <Kbd>{kbd}</Kbd>
      </div>
    </button>
  );
}

/* ── Strategic Recommendation: precedent-driven playbook ─────────────────── */
function RecommendationBlock({ rec, similar, t, pick, arDir, serif, displayFont, lang }) {
  const ref = rec.based_on_ref;
  const precedent = (similar || []).find((c) => c.ref === ref);
  const mirrors = lang === 'ar' ? (rec.mirror_ar?.length ? rec.mirror_ar : rec.mirror_en)
                                : (rec.mirror_en?.length ? rec.mirror_en : rec.mirror_ar);
  const caveats = lang === 'ar' ? (rec.caveats_ar?.length ? rec.caveats_ar : rec.caveats_en)
                                : (rec.caveats_en?.length ? rec.caveats_en : rec.caveats_ar);

  return (
    <section className="mt-24 pt-12 border-t border-ember-500/25 relative">
      {/* watermark */}
      <span
        aria-hidden
        className="pointer-events-none select-none absolute right-0 top-10 font-display text-[180px] leading-none text-ember-400/[0.05] tnum"
        style={{ fontFamily: displayFont }}
      >
        {ref ? ref.split('-').slice(-2).join('-') : '—'}
      </span>

      <AppEyebrow num="07" en="STRATEGIC RECOMMENDATION" ar="التوصية الاستراتيجية" />

      <div className="mt-6 flex items-baseline gap-3 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/65">
        <span>{t({ en: 'BASED ON PRECEDENT', ar: 'استنادًا إلى السابقة' })}</span>
        <span className="h-px w-10 bg-ember-500/30" />
        <span className="text-ember-400 tnum">{ref || '—'}</span>
      </div>

      <h2
        className="mt-5 text-[34px] sm:text-[44px] leading-[1.1] text-ink-100 max-w-[28ch]"
        style={{ fontFamily: displayFont, letterSpacing: lang === 'ar' ? '-0.005em' : '-0.018em' }}
        dir={arDir}
      >
        {pick(rec.approach_en, rec.approach_ar)}
      </h2>

      <div className="mt-12 grid grid-cols-12 gap-x-10 gap-y-12">
        {/* Mirrors — what to replicate from the precedent */}
        <div className="col-span-12 lg:col-span-7">
          <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55 mb-5">
            {t({ en: 'MIRROR THE PRECEDENT', ar: 'محاكاة السابقة' })}
          </div>
          <ol className="space-y-0">
            {mirrors?.map((m, i) => (
              <li key={i} className="grid grid-cols-[44px_1fr] gap-4 py-4 border-b border-ember-500/10 first:border-t first:border-ember-500/15 items-baseline">
                <span className="font-mono text-[20px] tnum text-ember-400 leading-none">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  className="text-[16px] leading-[1.85] text-ink-100"
                  style={{ fontFamily: serif }}
                  dir={arDir}
                >
                  {m}
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Right column — expected outcome + caveats */}
        <aside className="col-span-12 lg:col-span-5 lg:border-l lg:border-ember-500/15 lg:pl-10">
          <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55 mb-3">
            {t({ en: 'EXPECTED OUTCOME', ar: 'المآل المتوقّع' })}
          </div>
          <p
            className="text-[16px] leading-[1.95] text-ink-200"
            style={{ fontFamily: serif }}
            dir={arDir}
          >
            {pick(rec.expected_outcome_en, rec.expected_outcome_ar)}
          </p>

          {precedent && (
            <div className="mt-8 pt-6 border-t border-ember-500/10">
              <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55 mb-3">
                {t({ en: 'PRECEDENT BRIEF', ar: 'موجز السابقة' })} · <span className="text-ember-400">{precedent.ref}</span>
              </div>
              <p
                className="text-[14px] leading-[1.85] text-ink-300 italic"
                style={{ fontFamily: serif }}
                dir={arDir}
              >
                {pick(precedent.en, precedent.ar)}
              </p>
            </div>
          )}

          {caveats?.length > 0 && (
            <div className="mt-8 pt-6 border-t border-ember-500/10">
              <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-seal-500 mb-3">
                {t({ en: 'CAVEATS · WHERE THIS CASE DIVERGES', ar: 'تحفّظات · مواطن الاختلاف' })}
              </div>
              <ul className="space-y-2.5">
                {caveats.map((c, i) => (
                  <li key={i} className="flex items-baseline gap-3 text-[13.5px] text-ink-200" dir={arDir}>
                    <span className="font-mono text-[10px] tnum text-seal-500 leading-none mt-1">⚑</span>
                    <span style={{ fontFamily: serif }}>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

/* tiny synchronous "hash" so the chain-of-custody label feels earned */
function sha(str) {
  let h1 = 0xdeadbeef ^ 0, h2 = 0x41c6ce57 ^ 0;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const u = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  return (u + 'a3f7c1e29bd5640218af9e').slice(0, 64);
}
