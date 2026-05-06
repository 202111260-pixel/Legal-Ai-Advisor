import { useEffect, useMemo, useState } from 'react';
import { AppEyebrow, Kbd, navigate } from './components/AppChrome.jsx';
import { getArticle, getDecree } from './data/decree.js';
import { usePrefs } from './lib/preferences.jsx';
import { getCase, listCases, updateCase } from './lib/cases.js';

/**
 * Page 5 — REPORT
 * Official printable case file. On screen: dark ink with a single cream paper
 * column (the document) — investigator reviews, then prints / saves as PDF
 * via the browser's print dialog (Ctrl/Cmd-P). Print stylesheet strips chrome
 * and renders the document on white paper with serif body and signature block.
 */
export default function ReportPage() {
  const { lang, t } = usePrefs();
  const [tick, setTick] = useState(0);

  /* read ?id= from the URL, fall back to most recent case */
  const caseId = useMemo(() => {
    const u = new URLSearchParams(window.location.search);
    return u.get('id') || (listCases()[0]?.id ?? null);
  }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps

  const c = caseId ? getCase(caseId) : null;

  /* re-derive on focus (in case user closed/opened the case in another tab) */
  useEffect(() => {
    const onFocus = () => setTick((n) => n + 1);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  if (!c) {
    return (
      <div className="px-6 sm:px-10 lg:px-16 py-24">
        <div className="mx-auto max-w-[720px]">
          <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55">
            {t({ en: 'NO REPORT TO RENDER · 404', ar: 'لا يوجد تقرير لعرضه · ٤٠٤' })}
          </div>
          <h1 className="mt-4 font-display text-[44px] text-ink-100">
            {t({ en: 'No case selected.', ar: 'لم تُحدَّد قضية.' })}
          </h1>
          <p className="mt-3 text-ink-300 text-[15px] leading-[1.85] max-w-[55ch]">
            {t({
              en: 'Open the docket and select a case, or run a fresh analysis to generate a report.',
              ar: 'افتح سجل القضايا واختر قضية، أو شغّل تحليلًا جديدًا لإصدار التقرير.',
            })}
          </p>
          <div className="mt-8 flex gap-3">
            <button onClick={() => navigate('/app/cases')}
              className="inline-flex items-center gap-3 px-5 py-3 border border-ember-500/40 hover:border-ember-500 font-mono text-[11px] tracking-[0.28em] uppercase text-ember-300">
              ▷ {t({ en: 'OPEN DOCKET', ar: 'سجل القضايا' })} <Kbd>J</Kbd>
            </button>
            <button onClick={() => navigate('/app/new-case')}
              className="inline-flex items-center gap-3 px-5 py-3 border border-ember-500/40 hover:border-ember-500 font-mono text-[11px] tracking-[0.28em] uppercase text-ember-300">
              ▷ {t({ en: 'NEW INTAKE', ar: 'بلاغ جديد' })} <Kbd>N</Kbd>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <Dossier c={c} t={t} lang={lang} onMark={(status) => { updateCase(c.id, { status }); setTick((n) => n + 1); }} />;
}

/* ───────────────────────────────────────────────────────────────────────── */

function Dossier({ c, t, lang, onMark }) {
  const pick = (en, ar) => (lang === 'ar' ? (ar || en || '') : (en || ar || ''));
  const pickPair = (o) => (o ? pick(o.en, o.ar) : '');
  const arDir = lang === 'ar' ? 'rtl' : 'ltr';
  const serif = lang === 'ar' ? 'var(--font-display-ar), Amiri, serif' : 'ui-serif, Georgia, serif';
  const display = lang === 'ar' ? 'var(--font-display-ar), Amiri, serif' : 'var(--font-display), Fraunces, serif';

  const r = c.result;
  const date = new Date(c.ts);
  const dateLong = date.toLocaleDateString(lang === 'ar' ? 'ar-OM' : 'en-GB', {
    year: 'numeric', month: 'long', day: '2-digit',
  });
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });

  const primary = r.articles.find((a) => a.primary) || r.articles[0];
  const supporting = r.articles.filter((a) => a !== primary);

  const onPrint = () => window.print();

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-10 print:p-0 print:bg-white">
      {/* ── On-screen toolbar (hidden in print) ─────────────────────────── */}
      <div className="mx-auto max-w-[920px] mb-6 print:hidden">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-baseline gap-3 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/65">
            <button onClick={() => navigate('/app/cases')} className="hover:text-ember-300">↩ {t({ en: 'DOCKET', ar: 'السجل' })}</button>
            <span className="h-3 w-px bg-ember-500/30" />
            <span>{t({ en: 'OFFICIAL REPORT · DRAFT', ar: 'تقرير رسمي · مسودة' })}</span>
            <span className="h-3 w-px bg-ember-500/30" />
            <span className="tnum text-ember-400">{c.id}</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onMark('open')}
              className={`px-3 py-2 font-mono text-[10px] tracking-[0.28em] uppercase border ${c.status === 'open' || !c.status ? 'border-ember-500 text-ember-300' : 'border-ember-500/30 text-ember-500/65 hover:text-ember-400'}`}>
              {t({ en: 'OPEN', ar: 'مفتوحة' })}
            </button>
            <button onClick={() => onMark('referred')}
              className={`px-3 py-2 font-mono text-[10px] tracking-[0.28em] uppercase border ${c.status === 'referred' ? 'border-ember-500 text-ember-300' : 'border-ember-500/30 text-ember-500/65 hover:text-ember-400'}`}>
              {t({ en: 'REFERRED', ar: 'محالة' })}
            </button>
            <button onClick={() => onMark('closed')}
              className={`px-3 py-2 font-mono text-[10px] tracking-[0.28em] uppercase border ${c.status === 'closed' ? 'border-ember-500 text-ember-300' : 'border-ember-500/30 text-ember-500/65 hover:text-ember-400'}`}>
              {t({ en: 'CLOSED', ar: 'مُقفلة' })}
            </button>
            <span className="h-5 w-px bg-ember-500/30 mx-2" />
            <button onClick={onPrint}
              className="inline-flex items-center gap-3 px-4 py-2 border border-ember-500 bg-ember-500 text-ink-900 hover:bg-ember-400 font-mono text-[11px] tracking-[0.28em] uppercase">
              ▷ {t({ en: 'PRINT / SAVE PDF', ar: 'طباعة / حفظ PDF' })} <Kbd>P</Kbd>
            </button>
          </div>
        </div>
      </div>

      {/* ── The document — cream parchment column ───────────────────────── */}
      <article
        className="mx-auto max-w-[920px] bg-paper-50 text-ink-900 paper-grain shadow-[0_30px_80px_-40px_rgba(0,0,0,0.7)] print:shadow-none print:max-w-none print:w-full"
        style={{ fontFamily: serif }}
        dir={arDir}
      >
        {/* Letterhead */}
        <header className="px-12 sm:px-16 pt-14 pb-8 border-b border-ink-900/15">
          <div className="flex items-start justify-between gap-6 flex-wrap">
            <div>
              <div className="font-mono text-[10px] tracking-[0.32em] uppercase text-seal-700">
                {t({ en: 'SULTANATE OF OMAN · ROYAL OMAN POLICE',
                       ar: 'سلطنة عُمان · شرطة عُمان السلطانية' })}
              </div>
              <div
                className="mt-3 text-[34px] leading-[1.05] text-ink-900"
                style={{ fontFamily: display, letterSpacing: lang === 'ar' ? '0' : '-0.018em' }}
              >
                {t({ en: 'Cybercrime Division — Investigation Brief',
                       ar: 'قسم الجرائم الإلكترونية — مذكّرة تحقيق' })}
              </div>
              <div
                className="mt-2 italic text-[15px] text-seal-700/85"
                style={{ fontFamily: lang === 'ar' ? 'var(--font-display), Fraunces, serif' : 'var(--font-display-ar), Amiri, serif' }}
                dir={lang === 'ar' ? 'ltr' : 'rtl'}
              >
                {lang === 'ar'
                  ? 'Cybercrime Division — Investigation Brief'
                  : 'قسم الجرائم الإلكترونية — مذكّرة تحقيق'}
              </div>
            </div>
            {/* official seal */}
            <div className="shrink-0 w-[110px] h-[110px] rounded-full border border-seal-700/55 flex items-center justify-center text-seal-700/85"
                 aria-hidden>
              <div className="text-center">
                <div className="font-mono text-[8px] tracking-[0.32em] uppercase">ROP · CYBER</div>
                <div className="text-[26px] leading-none mt-1" style={{ fontFamily: display }}>Ω</div>
                <div className="font-mono text-[8px] tracking-[0.18em] mt-1 tnum">{date.getFullYear()}</div>
              </div>
            </div>
          </div>

          {/* particulars */}
          <dl className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4">
            {[
              [t({ en: 'CASE NO.',     ar: 'رقم القضية' }), c.id],
              [t({ en: 'FILED',        ar: 'تاريخ الإيداع' }), `${dateLong} · ${time}`],
              [t({ en: 'OFFICER',      ar: 'الضابط المُحقّق' }), t({ en: 'K. AL-RAISI', ar: 'ك. الرئيسي' })],
              [t({ en: 'DIVISION',     ar: 'القسم' }), t({ en: 'Cyber-Div · ROP', ar: 'قسم الجرائم الإلكترونية' })],
              [t({ en: 'CLASSIFICATION', ar: 'التصنيف' }), pick(r.classification_en, r.classification_ar)],
              [t({ en: 'STATUTE',      ar: 'السند القانوني' }), [primary?.decree_id, ...supporting.map((s) => s.decree_id)].filter(Boolean).join(' · ')],
              [t({ en: 'CONFIDENCE',   ar: 'درجة الثقة' }), `${(r.confidence * 100).toFixed(0)}%`],
              [t({ en: 'RECON RISK',   ar: 'مؤشر الخطر' }), `${c.recon?.risk ?? 0}/100 · ${c.recon?.risk_band ?? '—'}`],
            ].map(([k, v], i) => (
              <div key={i}>
                <dt className="font-mono text-[9px] tracking-[0.28em] uppercase text-seal-700/70">{k}</dt>
                <dd className="mt-1 text-[14px] leading-tight text-ink-900" style={lang === 'ar' && typeof v === 'string' && /[\u0600-\u06FF]/.test(v) ? { fontFamily: serif } : { fontFamily: 'IBM Plex Mono, ui-monospace, monospace' }}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        {/* Body */}
        <div className="px-12 sm:px-16 py-10 space-y-12">

          {/* I · Subject */}
          <Section number="I" title={t({ en: 'Subject of the report', ar: 'موضوع التقرير' })} display={display}>
            <p className="text-[16px] leading-[1.95]">
              {t({
                en: 'This brief documents the analysis of an incident reported through the Investigator Console, the OSINT recon performed on the entities recovered from the statement, and the legal classification produced against the four Royal Decrees in force at the time of filing.',
                ar: 'تُوثِّق هذه المذكّرة تحليل بلاغ استُلم عبر وحدة المحقّق، ومسح المصادر المفتوحة الذي أُجري على الكيانات المستخرجة من الإفادة، والتكييف القانوني الصادر بموجب المراسيم السلطانية الأربعة السارية وقت الإيداع.',
              })}
            </p>
          </Section>

          {/* II · Statement (verbatim) */}
          <Section number="II" title={t({ en: 'Investigator’s statement (verbatim)', ar: 'إفادة المحقّق (نص حرفي)' })} display={display}>
            <blockquote
              className="border-l-2 border-seal-700/35 pl-5 italic text-[16.5px] leading-[2] text-ink-900"
              dir="auto"
            >
              {c.description}
            </blockquote>
          </Section>

          {/* III · Recon findings */}
          {c.recon && (
            <Section number="III" title={t({ en: 'Findings of the OSINT recon', ar: 'نتائج مسح المصادر المفتوحة' })} display={display}>
              <p className="text-[16px] leading-[1.95]">
                {t({
                  en: `The recon module returned a composite risk score of ${c.recon.risk}/100 (${c.recon.risk_band}). The following entities were extracted and cross-referenced against the brand watchlist and the risky-TLD index:`,
                  ar: `أعاد المسح درجة خطر مركّبة قدرها ${c.recon.risk}/100 (${c.recon.risk_band}). وقد استُخرجت الكيانات التالية وقُورنت بقائمة العلامات المراقبة وفهرس الامتدادات عالية الخطورة:`,
                })}
              </p>
              <ReconTables recon={c.recon} t={t} display={display} arDir={arDir} />
            </Section>
          )}

          {/* IV · Legal classification */}
          <Section number="IV" title={t({ en: 'Legal classification', ar: 'التكييف القانوني' })} display={display}>
            <p className="text-[16px] leading-[1.95]">
              {t({ en: 'The facts disclosed are classified as: ', ar: 'تُكيَّف الوقائع المعروضة على النحو الآتي: ' })}
              <strong className="font-bold">{pick(r.classification_en, r.classification_ar)}</strong>.
            </p>
            {pick(r.summary_en, r.summary_ar) && (
              <p className="mt-3 text-[16px] leading-[1.95]">
                {pick(r.summary_en, r.summary_ar)}
              </p>
            )}
          </Section>

          {/* V · Cited articles */}
          <Section number="V" title={t({ en: 'Cited articles', ar: 'المواد المستندة' })} display={display}>
            <ol className="space-y-7">
              {r.articles.map((cited, i) => {
                const a = getArticle(cited.id);
                const d = a ? getDecree(a.decree_id) : null;
                return (
                  <li key={i} className="border-t border-ink-900/10 pt-5">
                    <div className="flex items-baseline justify-between gap-3 flex-wrap">
                      <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-seal-700">
                        {d?.short || cited.decree_id} · {t({ en: 'Article', ar: 'المادة' })} {cited.id}
                        {cited.primary && (
                          <span className="ml-2 text-ink-900 font-bold">· {t({ en: 'PRIMARY', ar: 'أصلية' })}</span>
                        )}
                      </div>
                      <div className="text-[12px] italic text-seal-700/75">
                        {pick(d?.title_en, d?.title_ar)}
                      </div>
                    </div>
                    <div className="mt-3 text-[17px] leading-[1.5]"
                         style={{ fontFamily: display }} dir={arDir}>
                      {pick(a?.title_en, a?.title_ar)}
                    </div>
                    <p className="mt-3 text-[15.5px] leading-[1.95]" dir={arDir}>
                      {pick(a?.text_en, a?.text_ar)}
                    </p>
                    <p className="mt-2 text-[13.5px] leading-[1.85] text-seal-700/85"
                       style={{ fontFamily: lang === 'ar' ? 'var(--font-display), Fraunces, serif' : 'var(--font-display-ar), Amiri, serif' }}
                       dir={lang === 'ar' ? 'ltr' : 'rtl'}>
                      {pick(a?.text_ar, a?.text_en)}
                    </p>
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3">
                      <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-seal-700/80">
                        {t({ en: 'PENALTY', ar: 'العقوبة' })}
                      </div>
                      <div className="text-[14px] leading-[1.7] font-bold">
                        {pick(a?.penalty_en, a?.penalty_ar)}
                      </div>
                      <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-seal-700/80">
                        {t({ en: 'APPLICATION', ar: 'وجه التطبيق' })}
                      </div>
                      <div className="text-[14.5px] leading-[1.95]">
                        {pick(cited.rationale_en, cited.rationale_ar)}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Section>

          {/* VI · Investigation plan */}
          <Section number="VI" title={t({ en: 'Investigation plan', ar: 'خطّة التحقيق' })} display={display}>
            <ol className="list-decimal pl-6 rtl:pl-0 rtl:pr-6 space-y-2.5 text-[15.5px] leading-[1.95]">
              {r.investigation_steps.map((s, i) => (
                <li key={i} dir={arDir}>{pick(s.en, s.ar)}</li>
              ))}
            </ol>
            {r.evidence_to_collect?.length > 0 && (
              <>
                <div className="mt-7 font-mono text-[9.5px] tracking-[0.28em] uppercase text-seal-700/80 mb-2">
                  {t({ en: 'EVIDENCE TO COLLECT', ar: 'الأدلّة المطلوب جمعها' })}
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                  {r.evidence_to_collect.map((e, i) => (
                    <li key={i} className="py-1.5 border-b border-ink-900/10 text-[14.5px]" dir={arDir}>
                      <span className="font-mono text-[10px] tnum text-seal-700 mr-2 rtl:mr-0 rtl:ml-2">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {pickPair(e)}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Section>

          {/* VII · Strategic recommendation */}
          {r.recommendation?.approach_en && (
            <Section number="VII" title={t({ en: 'Strategic recommendation', ar: 'التوصية الاستراتيجية' })} display={display}>
              <p className="text-[14px] leading-tight font-mono tracking-[0.18em] uppercase text-seal-700/80 mb-3">
                {t({ en: 'Based on precedent', ar: 'استنادًا إلى السابقة' })} ·
                <span className="ml-2 text-ink-900 font-bold tnum">{r.recommendation.based_on_ref || '—'}</span>
              </p>
              <p className="text-[16px] leading-[1.95]" dir={arDir}>
                {pick(r.recommendation.approach_en, r.recommendation.approach_ar)}
              </p>
              {(r.recommendation.mirror_en?.length || r.recommendation.mirror_ar?.length) && (
                <>
                  <div className="mt-5 font-mono text-[9.5px] tracking-[0.28em] uppercase text-seal-700/80 mb-2">
                    {t({ en: 'TACTICS TO MIRROR', ar: 'الإجراءات المُحاكاة' })}
                  </div>
                  <ol className="list-decimal pl-6 rtl:pl-0 rtl:pr-6 space-y-1.5 text-[15px] leading-[1.85]">
                    {(lang === 'ar' ? r.recommendation.mirror_ar : r.recommendation.mirror_en)
                      ?.map((m, i) => <li key={i} dir={arDir}>{m}</li>)}
                  </ol>
                </>
              )}
              {pick(r.recommendation.expected_outcome_en, r.recommendation.expected_outcome_ar) && (
                <p className="mt-5 text-[15px] leading-[1.95] italic text-seal-700/90" dir={arDir}>
                  <strong className="not-italic font-mono text-[9.5px] tracking-[0.28em] uppercase mr-2">
                    {t({ en: 'EXPECTED OUTCOME ·', ar: 'المآل المتوقّع ·' })}
                  </strong>
                  {pick(r.recommendation.expected_outcome_en, r.recommendation.expected_outcome_ar)}
                </p>
              )}
              {(r.recommendation.caveats_en?.length || r.recommendation.caveats_ar?.length) > 0 && (
                <ul className="mt-4 space-y-1.5">
                  {(lang === 'ar' ? r.recommendation.caveats_ar : r.recommendation.caveats_en)
                    ?.map((c, i) => (
                      <li key={i} className="text-[13.5px] leading-[1.85] text-seal-700" dir={arDir}>
                        ⚑ {c}
                      </li>
                    ))}
                </ul>
              )}
            </Section>
          )}

          {/* VIII · Risk factors */}
          {r.risk_factors?.length > 0 && (
            <Section number="VIII" title={t({ en: 'Aggravating risk factors', ar: 'عوامل الخطر المُشدِّدة' })} display={display}>
              <ul className="space-y-1.5">
                {r.risk_factors.map((f, i) => (
                  <li key={i} className="text-[15px] leading-[1.85]" dir={arDir}>
                    ⚑ {pickPair(f)}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* IX · Referral */}
          <Section number="IX" title={t({ en: 'Referral', ar: 'الإحالة' })} display={display}>
            <p className="text-[16px] leading-[1.95]">
              {t({
                en: 'In light of the above, the case is referred to: ',
                ar: 'بناءً على ما تقدّم، تُحال القضية إلى: ',
              })}
              <strong className="font-bold">{pick(r.next_referral_en, r.next_referral_ar)}</strong>.
            </p>
          </Section>

          {/* Signatures */}
          <section className="mt-16 pt-10 border-t border-ink-900/15">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
              {[
                [t({ en: 'Investigating officer', ar: 'الضابط المُحقّق' }), t({ en: 'K. AL-RAISI', ar: 'ك. الرئيسي' })],
                [t({ en: 'Reviewed — Cyber-Div',  ar: 'مراجعة — قسم الجرائم الإلكترونية' }), '—'],
                [t({ en: 'Public Prosecution',    ar: 'الادعاء العام' }), '—'],
              ].map(([role, name], i) => (
                <div key={i}>
                  <div className="h-12 border-b border-ink-900/40" />
                  <div className="mt-2 font-mono text-[10px] tracking-[0.28em] uppercase text-seal-700/80">{role}</div>
                  <div className="mt-1 text-[14px]">{name}</div>
                  <div className="mt-1 font-mono text-[10px] tnum text-seal-700/65">
                    {dateLong}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Foot */}
        <footer className="px-12 sm:px-16 py-6 border-t border-ink-900/15 flex flex-wrap items-baseline justify-between gap-3 font-mono text-[9.5px] tracking-[0.28em] uppercase text-seal-700/70">
          <span>RD 12/2011 · 64/2008 · 7/2018 · 6/2022</span>
          <span>{t({ en: 'CONFIDENTIAL · STAFF EYES ONLY', ar: 'سرّي · للاطّلاع الداخلي فقط' })}</span>
          <span className="tnum">{c.id}</span>
        </footer>
      </article>

      {/* ── Print stylesheet ────────────────────────────────────────────── */}
      <style>{`
        @media print {
          @page { size: A4; margin: 14mm 12mm; }
          html, body { background: #fff !important; }
          /* hide everything except the dossier */
          body * { visibility: hidden !important; }
          article, article * { visibility: visible !important; }
          article { position: absolute !important; inset: 0 !important; box-shadow: none !important; }
          .paper-grain { background: #fff !important; }
        }
      `}</style>
    </div>
  );
}

/* ── helpers ─────────────────────────────────────────────────────────────── */

function Section({ number, title, display, children }) {
  return (
    <section className="break-inside-avoid">
      <header className="flex items-baseline gap-4 mb-4">
        <span className="font-mono text-[10px] tracking-[0.32em] uppercase text-seal-700/75 tnum">{number}</span>
        <h3 className="text-[22px] leading-tight text-ink-900" style={{ fontFamily: display }}>
          {title}
        </h3>
        <span className="h-px flex-1 bg-ink-900/15" />
      </header>
      <div className="text-ink-900">{children}</div>
    </section>
  );
}

function ReconTables({ recon, t, display, arDir }) {
  const cell = 'py-2 px-3 border-b border-ink-900/10 text-[13.5px]';
  return (
    <div className="mt-5 space-y-6">
      {recon.entities?.domains?.length > 0 && (
        <div>
          <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-seal-700/80 mb-2">
            {t({ en: 'DOMAINS / WHOIS', ar: 'النطاقات / WHOIS' })}
          </div>
          <table className="w-full border-t border-ink-900/15">
            <tbody>
              {recon.entities.domains.map((d) => (
                <tr key={d.domain}>
                  <td className={`${cell} font-mono`}>{d.domain}</td>
                  <td className={`${cell} font-mono text-seal-700/85`}>
                    {d.registrar} · {d.country} · {d.asn} · {d.age_days}d
                  </td>
                  <td className={`${cell} font-mono text-right tnum`}>
                    {d.risk}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {recon.entities?.phones?.length > 0 && (
        <div>
          <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-seal-700/80 mb-2">
            {t({ en: 'MSISDN / TELEPHONY', ar: 'الأرقام الهاتفية' })}
          </div>
          <table className="w-full border-t border-ink-900/15">
            <tbody>
              {recon.entities.phones.map((p) => (
                <tr key={p.e164}>
                  <td className={`${cell} font-mono`}>{p.e164}</td>
                  <td className={`${cell} font-mono text-seal-700/85`}>{p.country}</td>
                  <td className={`${cell} font-mono text-right`}>
                    {p.foreign ? t({ en: 'FOREIGN', ar: 'أجنبي' }) : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {(recon.entities?.brands?.length > 0 || recon.entities?.amounts?.length > 0) && (
        <div>
          <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-seal-700/80 mb-2">
            {t({ en: 'OTHER ENTITIES', ar: 'كيانات أخرى' })}
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8">
            {recon.entities.brands.map((b, i) => (
              <li key={'b'+i} className="py-1.5 border-b border-ink-900/10 text-[13.5px] flex items-baseline justify-between gap-3">
                <span>{b.en}</span>
                <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-seal-700/75">{t({ en: 'BRAND', ar: 'علامة' })}</span>
              </li>
            ))}
            {recon.entities.amounts.map((a, i) => (
              <li key={'a'+i} className="py-1.5 border-b border-ink-900/10 text-[13.5px] flex items-baseline justify-between gap-3 font-mono">
                <span>{a.value} {a.currency}</span>
                <span className="text-[10px] tracking-[0.22em] uppercase text-seal-700/75">{t({ en: 'AMOUNT', ar: 'مبلغ' })}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
