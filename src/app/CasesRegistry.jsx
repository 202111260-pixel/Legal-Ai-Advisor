import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AppEyebrow, Kbd, navigate } from './components/AppChrome.jsx';
import { usePrefs } from './lib/preferences.jsx';
import { listCases, deleteCase, subscribe, caseStats } from './lib/cases.js';

/**
 * Page 6 — CASES REGISTRY
 * The investigator's docket. Ledger composition: hairline rows, mono numerics
 * for IDs / risk / dates, ember accent only on actionable surfaces. Search +
 * type filter + status filter + date-range filter + sort. No cards, no glass.
 */
export default function CasesRegistry({ onSelect }) {
  const { lang, t } = usePrefs();
  const arDir = lang === 'ar' ? 'rtl' : 'ltr';
  const display = lang === 'ar' ? 'var(--font-display-ar), Amiri, serif' : 'var(--font-display), Fraunces, serif';

  const [cases, setCases] = useState(() => listCases());
  useEffect(() => subscribe(() => setCases(listCases())), []);

  /* filters */
  const [q, setQ] = useState('');
  const [type, setType] = useState('all');     // 'all' | classification_en exact
  const [status, setStatus] = useState('all'); // all | open | referred | closed
  const [from, setFrom] = useState('');        // yyyy-mm-dd
  const [to, setTo] = useState('');            // yyyy-mm-dd
  const [sort, setSort] = useState('newest');  // newest | oldest | risk | confidence

  /* derive distinct classifications for the type filter */
  const types = useMemo(() => {
    const s = new Set();
    for (const c of cases) {
      const en = c.result?.classification_en;
      if (en) s.add(en);
    }
    return Array.from(s);
  }, [cases]);

  /* filter pipeline */
  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    const fromTs = from ? new Date(from + 'T00:00:00').getTime() : 0;
    const toTs   = to   ? new Date(to   + 'T23:59:59').getTime() : Infinity;

    let list = cases.filter((c) => {
      if (status !== 'all' && (c.status || 'open') !== status) return false;
      if (type !== 'all' && c.result?.classification_en !== type) return false;
      if (c.ts < fromTs || c.ts > toTs) return false;
      if (!ql) return true;
      const hay = [
        c.id, c.description,
        c.result?.classification_en, c.result?.classification_ar,
        c.result?.summary_en, c.result?.summary_ar,
        ...(c.result?.articles?.map((a) => `${a.decree_id} ${a.id}`) || []),
        ...(c.recon?.entities?.domains?.map((d) => d.domain) || []),
        ...(c.recon?.entities?.phones?.map((p) => p.e164) || []),
      ].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(ql);
    });

    list.sort((a, b) =>
      sort === 'oldest'     ? a.ts - b.ts :
      sort === 'risk'       ? (b.recon?.risk ?? 0) - (a.recon?.risk ?? 0) :
      sort === 'confidence' ? (b.result?.confidence ?? 0) - (a.result?.confidence ?? 0) :
                              b.ts - a.ts /* newest */
    );
    return list;
  }, [cases, q, type, status, from, to, sort]);

  const stats = useMemo(() => caseStats(cases), [cases]);

  const reset = () => { setQ(''); setType('all'); setStatus('all'); setFrom(''); setTo(''); setSort('newest'); };
  const hasFilters = q || type !== 'all' || status !== 'all' || from || to || sort !== 'newest';

  return (
    <div className="px-6 sm:px-10 lg:px-16 py-12">
      <div className="mx-auto max-w-[1280px]">

        {/* ───── header ───── */}
        <AppEyebrow num="06" en="CASES DOCKET" ar="سجلّ القضايا" />

        <div className="mt-7 flex items-end justify-between gap-6 flex-wrap">
          <div>
            <h1
              className="text-[60px] sm:text-[80px] leading-[0.92] text-ink-100 tracking-tight max-w-[18ch]"
              style={{ fontFamily: display, letterSpacing: lang === 'ar' ? '-0.005em' : '-0.022em' }}
              dir={arDir}
            >
              {t({ en: 'Every case. One ledger.', ar: 'كل القضايا. سجلّ واحد.' })}
            </h1>
            <p
              className="mt-5 text-ink-300 text-[15.5px] leading-[1.95] max-w-[64ch]"
              style={{ fontFamily: lang === 'ar' ? 'var(--font-display-ar), Amiri, serif' : 'ui-serif, Georgia, serif' }}
              dir={arDir}
            >
              {t({
                en: 'Search by entity, statute, or text. Filter by classification and date. Open the file to review the analysis or compile the official report.',
                ar: 'ابحث بكيان أو مادّة قانونيّة أو نصّ. صفِّ القضايا حسب التكييف والتاريخ. افتح الملفّ لمراجعة التحليل أو تجميع التقرير الرسميّ.',
              })}
            </p>
          </div>
          <button
            onClick={() => navigate('/app/new-case')}
            className="inline-flex items-center gap-3 px-5 py-3 bg-ember-500 text-ink-900 hover:bg-ember-400 font-mono text-[11px] tracking-[0.28em] uppercase"
          >
            ▷ {t({ en: 'NEW INTAKE', ar: 'بلاغ جديد' })} <Kbd>N</Kbd>
          </button>
        </div>

        {/* ───── stats strip ───── */}
        <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 border-y border-ember-500/25 divide-x divide-ember-500/10">
          <Stat label={t({ en: 'TOTAL',     ar: 'الإجمالي' })}  value={stats.total} />
          <Stat label={t({ en: 'OPEN',      ar: 'مفتوحة' })}    value={stats.open} />
          <Stat label={t({ en: 'HIGH RISK', ar: 'خطر مرتفع' })} value={stats.high} accent />
          <Stat label={t({ en: 'TODAY',     ar: 'اليوم' })}     value={stats.today} />
        </div>

        {/* ───── filter bar ───── */}
        <div className="mt-10 grid grid-cols-12 gap-3 lg:gap-4 items-end">
          {/* search */}
          <div className="col-span-12 lg:col-span-4">
            <Label>{t({ en: 'SEARCH', ar: 'بحث' })}</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-ember-500/55 text-[12px]">⌕</span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t({ en: 'domain, MSISDN, brand, RD 12 …', ar: 'نطاق، رقم هاتف، علامة، م.س. ١٢…' })}
                dir="auto"
                className="w-full bg-transparent border-b border-ember-500/30 focus:border-ember-500 outline-none pl-8 pr-3 py-2 text-ink-100 text-[15px] placeholder:text-ember-500/35"
                style={{ fontFamily: 'IBM Plex Mono, ui-monospace, monospace' }}
              />
            </div>
          </div>

          {/* type */}
          <div className="col-span-6 lg:col-span-3">
            <Label>{t({ en: 'TYPE', ar: 'النوع' })}</Label>
            <Select value={type} onChange={setType}>
              <option value="all">{t({ en: 'All classifications', ar: 'جميع التكييفات' })}</option>
              {types.map((tp) => <option key={tp} value={tp}>{tp}</option>)}
            </Select>
          </div>

          {/* status */}
          <div className="col-span-6 lg:col-span-2">
            <Label>{t({ en: 'STATUS', ar: 'الحالة' })}</Label>
            <Select value={status} onChange={setStatus}>
              <option value="all">{t({ en: 'Any',      ar: 'أيّ' })}</option>
              <option value="open">{t({ en: 'Open',    ar: 'مفتوحة' })}</option>
              <option value="referred">{t({ en: 'Referred', ar: 'محالة' })}</option>
              <option value="closed">{t({ en: 'Closed', ar: 'مُقفلة' })}</option>
            </Select>
          </div>

          {/* date from */}
          <div className="col-span-6 lg:col-span-1">
            <Label>{t({ en: 'FROM', ar: 'من' })}</Label>
            <DateInput value={from} onChange={setFrom} />
          </div>

          {/* date to */}
          <div className="col-span-6 lg:col-span-1">
            <Label>{t({ en: 'TO', ar: 'إلى' })}</Label>
            <DateInput value={to} onChange={setTo} />
          </div>

          {/* sort */}
          <div className="col-span-12 lg:col-span-1">
            <Label>{t({ en: 'SORT', ar: 'ترتيب' })}</Label>
            <Select value={sort} onChange={setSort}>
              <option value="newest">{t({ en: 'Newest', ar: 'الأحدث' })}</option>
              <option value="oldest">{t({ en: 'Oldest', ar: 'الأقدم' })}</option>
              <option value="risk">{t({ en: 'Risk', ar: 'خطر' })}</option>
              <option value="confidence">{t({ en: 'Conf.', ar: 'ثقة' })}</option>
            </Select>
          </div>
        </div>

        <div className="mt-4 flex items-baseline justify-between gap-3 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55">
          <span className="tnum">
            {t({ en: 'SHOWING', ar: 'يُعرض' })} {filtered.length} / {cases.length}
          </span>
          {hasFilters && (
            <button onClick={reset} className="text-ember-400 hover:text-ember-300">
              {t({ en: '↻ RESET FILTERS', ar: '↻ إعادة ضبط' })}
            </button>
          )}
        </div>

        {/* ───── ledger ───── */}
        <div className="mt-6 border-t border-ember-500/25">
          {/* column headers */}
          <div className="hidden md:grid grid-cols-[140px_1fr_180px_90px_90px_120px_90px] gap-4 py-3 border-b border-ember-500/15 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55">
            <div>{t({ en: 'CASE NO.',    ar: 'الرقم' })}</div>
            <div>{t({ en: 'CLASSIFICATION', ar: 'التكييف' })}</div>
            <div>{t({ en: 'STATUTE',     ar: 'المادّة' })}</div>
            <div className="text-right">{t({ en: 'RISK',  ar: 'خطر' })}</div>
            <div className="text-right">{t({ en: 'CONF.', ar: 'ثقة' })}</div>
            <div>{t({ en: 'FILED',       ar: 'الإيداع' })}</div>
            <div className="text-right">{t({ en: 'STATUS', ar: 'الحالة' })}</div>
          </div>

          {filtered.length === 0 ? (
            <Empty t={t} hasFilters={hasFilters} display={display} arDir={arDir} />
          ) : (
            <ol>
              {filtered.map((c, i) => (
                <Row key={c.id} c={c} idx={i} t={t} lang={lang} arDir={arDir} display={display}
                     onOpen={() => { onSelect?.(c); navigate(`/app/result?id=${encodeURIComponent(c.id)}`); }}
                     onReport={() => navigate(`/app/report?id=${encodeURIComponent(c.id)}`)}
                     onDelete={() => {
                       if (confirm(t({ en: 'Delete this case from the docket?', ar: 'هل تريد حذف هذه القضية من السجل؟' }))) {
                         deleteCase(c.id);
                       }
                     }}
                />
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── row ─────────────────────────────────────────────────────────────────── */
function Row({ c, idx, t, lang, arDir, display, onOpen, onReport, onDelete }) {
  const r = c.result || {};
  const primary = r.articles?.find((a) => a.primary) || r.articles?.[0];
  const risk = c.recon?.risk ?? 0;
  const conf = r.confidence ?? 0;
  const status = c.status || 'open';

  const date = new Date(c.ts);
  const dateStr = date.toLocaleDateString('en-GB', { year: '2-digit', month: '2-digit', day: '2-digit' });
  const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });

  return (
    <motion.li
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(idx * 0.025, 0.4), ease: [0.16, 1, 0.3, 1] }}
      className="group grid grid-cols-1 md:grid-cols-[140px_1fr_180px_90px_90px_120px_90px] gap-x-4 gap-y-2 py-5 border-b border-ember-500/10 hover:bg-ember-500/[0.03] cursor-pointer"
      onClick={onOpen}
    >
      <div className="font-mono text-[12.5px] tnum text-ember-400 tracking-[0.04em]">{c.id}</div>

      <div className="min-w-0">
        <div
          className="text-[16px] text-ink-100 leading-tight truncate"
          style={{ fontFamily: display }}
          dir={arDir}
        >
          {lang === 'ar' ? (r.classification_ar || r.classification_en) : (r.classification_en || r.classification_ar) || '—'}
        </div>
        {c.description && (
          <div className="mt-1 text-[12.5px] text-ink-500 line-clamp-1" dir="auto">
            {c.description.slice(0, 140)}{c.description.length > 140 ? '…' : ''}
          </div>
        )}
      </div>

      <div className="font-mono text-[11.5px] text-ink-300 truncate">
        {primary ? `${primary.decree_id} · ${t({ en: 'Art.', ar: 'م.' })} ${primary.id}` : '—'}
      </div>

      <div className="md:text-right font-mono text-[14px] tnum">
        <span className={risk >= 70 ? 'text-seal-500' : risk >= 40 ? 'text-ember-400' : 'text-ink-300'}>
          {risk}
        </span>
        <span className="text-ember-500/45">/100</span>
      </div>

      <div className="md:text-right font-mono text-[14px] tnum text-ink-100">
        {(conf * 100).toFixed(0)}%
      </div>

      <div className="font-mono text-[11.5px] tnum text-ember-500/65">
        <div className="text-ink-300">{dateStr}</div>
        <div>{timeStr}</div>
      </div>

      <div className="md:text-right flex md:justify-end items-center gap-2">
        <StatusPill status={status} t={t} />
        <div
          className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 ml-2"
          onClick={(e) => e.stopPropagation()}
        >
          <IconBtn title={t({ en: 'Open report', ar: 'فتح التقرير' })} onClick={onReport}>▤</IconBtn>
          <IconBtn title={t({ en: 'Delete', ar: 'حذف' })} onClick={onDelete} danger>✕</IconBtn>
        </div>
      </div>
    </motion.li>
  );
}

/* ── primitives ──────────────────────────────────────────────────────────── */
function Label({ children }) {
  return <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-ember-500/55 mb-1.5">{children}</div>;
}

function Select({ value, onChange, children }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-transparent border-b border-ember-500/30 focus:border-ember-500 outline-none px-1 py-2 text-ink-100 text-[14px] font-mono"
      style={{ fontFamily: 'IBM Plex Mono, ui-monospace, monospace' }}
    >
      {children}
    </select>
  );
}

function DateInput({ value, onChange }) {
  return (
    <input
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-transparent border-b border-ember-500/30 focus:border-ember-500 outline-none px-1 py-2 text-ink-100 text-[13px] font-mono tnum"
      style={{ colorScheme: 'dark' }}
    />
  );
}

function Stat({ label, value, accent }) {
  return (
    <div className="px-5 py-5">
      <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55">{label}</div>
      <div className={`mt-1 font-display text-[40px] leading-none tnum ${accent ? 'text-seal-500' : 'text-ink-100'}`}
           style={{ fontFamily: 'var(--font-display), Fraunces, serif' }}>
        {String(value).padStart(2, '0')}
      </div>
    </div>
  );
}

function StatusPill({ status, t }) {
  const map = {
    open:     { en: 'OPEN',     ar: 'مفتوحة', cls: 'text-ember-400 border-ember-500/40' },
    referred: { en: 'REFERRED', ar: 'محالة',   cls: 'text-ink-100 border-ink-500/40' },
    closed:   { en: 'CLOSED',   ar: 'مُقفلة',  cls: 'text-ember-500/55 border-ember-500/25' },
  };
  const m = map[status] || map.open;
  return (
    <span className={`px-2 py-0.5 border ${m.cls} font-mono text-[9.5px] tracking-[0.22em] uppercase`}>
      {t ? t({ en: m.en, ar: m.ar }) : m.en}
    </span>
  );
}

function IconBtn({ children, onClick, title, danger }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`w-7 h-7 flex items-center justify-center border font-mono text-[12px] ${
        danger
          ? 'border-seal-500/40 text-seal-500 hover:border-seal-500'
          : 'border-ember-500/40 text-ember-400 hover:border-ember-500'
      }`}
    >
      {children}
    </button>
  );
}

function Empty({ t, hasFilters, display, arDir }) {
  return (
    <div className="py-24 text-center">
      <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/55">
        {hasFilters
          ? t({ en: 'NO MATCHES · 00', ar: 'لا توجد نتائج · ٠٠' })
          : t({ en: 'EMPTY DOCKET · 00', ar: 'السجلّ فارغ · ٠٠' })}
      </div>
      <div
        className="mt-4 text-[28px] text-ink-100 max-w-[40ch] mx-auto"
        style={{ fontFamily: display }}
        dir={arDir}
      >
        {hasFilters
          ? t({ en: 'No case matches these filters.', ar: 'لا توجد قضية تُطابق هذه المرشّحات.' })
          : t({ en: 'You haven’t filed a case yet.',   ar: 'لم تُودع أيّ قضية بعد.' })}
      </div>
    </div>
  );
}
