/**
 * Telemetry — division-level synthetic baseline + live store overlay.
 *
 * The local cases store may be empty or near-empty in early use.
 * To keep the dashboard meaningful (and the demo cinematic), we mix:
 *   · a deterministic 90-day synthetic baseline (seeded — stable across reloads)
 *   · the user's real cases from listCases()
 *
 * Real cases dominate "today" / risk distribution / classification mix
 * once the docket grows; until then, baseline carries the chrome.
 *
 * Every aggregator below is pure: pass `cases` (real) and you get a
 * fully-derived dashboard packet ready for SVG rendering.
 */
import { listCases } from './cases.js';
import { DECREES, ARTICLES } from '../data/decree.js';

/* ── seeded RNG (Mulberry32) ───────────────────────────────────── */
function rng(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const CLASSIFICATIONS = [
  { en: 'Electronic Fraud',           ar: 'الاحتيال الإلكتروني',          weight: 38, decree: 'RD-12-2011', article: '12' },
  { en: 'Brand Impersonation',        ar: 'انتحال العلامة التجارية',     weight: 18, decree: 'RD-12-2011', article: '16' },
  { en: 'Online Extortion',           ar: 'الابتزاز الإلكتروني',          weight: 14, decree: 'RD-7-2018',  article: '294-bis' },
  { en: 'Personal Data Breach',       ar: 'انتهاك البيانات الشخصية',     weight: 11, decree: 'RD-6-2022',  article: 'PDPL-19' },
  { en: 'Account Takeover',           ar: 'الاستيلاء على الحساب',         weight: 9,  decree: 'RD-12-2011', article: '14' },
  { en: 'Smishing / Vishing',         ar: 'تصيّد عبر الرسائل',            weight: 6,  decree: 'RD-12-2011', article: '12' },
  { en: 'Defamation Online',          ar: 'الذمّ الإلكتروني',             weight: 4,  decree: 'RD-7-2018',  article: '294' },
];

const TOP_DOMAINS_BASELINE = [
  { domain: 'bm-secure-update.click',  count: 41, country: 'NL', risk: 'HIGH'   },
  { domain: 'oman-postal-fee.top',     count: 33, country: 'RU', risk: 'HIGH'   },
  { domain: 'rop-gov-verify.xyz',      count: 28, country: 'US', risk: 'HIGH'   },
  { domain: 'omantel-rewards.live',    count: 22, country: 'TR', risk: 'MEDIUM' },
  { domain: 'instagram-recover.help',  count: 19, country: 'DE', risk: 'MEDIUM' },
  { domain: 'apple-id-locked.support', count: 14, country: 'US', risk: 'HIGH'   },
];

const PHONE_CCS = [
  { cc: '+968 OM', count: 62 },
  { cc: '+234 NG', count: 41 },
  { cc: '+92 PK',  count: 27 },
  { cc: '+44 UK',  count: 19 },
  { cc: '+1 US',   count: 12 },
  { cc: '+91 IN',  count:  9 },
];

const BRANDS_BASELINE = [
  { en: 'Bank Muscat',         ar: 'بنك مسقط',         count: 47 },
  { en: 'Omantel',             ar: 'عمانتل',           count: 31 },
  { en: 'NBO',                 ar: 'البنك الوطني',     count: 22 },
  { en: 'Royal Oman Police',   ar: 'شرطة عُمان',       count: 18 },
  { en: 'Oman Post',           ar: 'بريد عُمان',       count: 14 },
  { en: 'Apple ID',            ar: 'حساب آبل',         count:  9 },
  { en: 'Instagram',           ar: 'إنستغرام',         count:  7 },
];

/* ── 90-day synthetic activity ─────────────────────────────────── */
function buildBaselineSeries(days = 90, seed = 4773) {
  const rand = rng(seed);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const dow = d.getDay();
    /* weekday volume model — Sun-Thu (Oman work week) heavier */
    const base = [4, 5.5, 6, 6.2, 6.4, 5.5, 3.8][dow];
    const noise = rand() * 2.4 - 1.2;
    const trend = i / days * 1.6; /* gentle uptick over time */
    const cases = Math.max(0, Math.round(base + noise + trend));
    /* split status */
    const open     = Math.round(cases * 0.42);
    const referred = Math.round(cases * 0.31);
    const closed   = cases - open - referred;
    const omr      = Math.round((cases * (380 + rand() * 1240)) / 10) * 10;
    out.push({ d, ts: d.getTime(), cases, open, referred, closed, omr });
  }
  return out;
}

function classifyBaseline(seed = 4773) {
  const rand = rng(seed + 1);
  const total = CLASSIFICATIONS.reduce((s, c) => s + c.weight, 0);
  return CLASSIFICATIONS.map((c) => ({
    ...c,
    count: Math.round(c.weight * 5 + rand() * 8),
    pct:   c.weight / total,
  }));
}

function articleHistogramBaseline(seed = 4773) {
  const rand = rng(seed + 2);
  const seeds = [
    { id: '12',       decree_id: 'RD-12-2011' },
    { id: '16',       decree_id: 'RD-12-2011' },
    { id: '14',       decree_id: 'RD-12-2011' },
    { id: '17',       decree_id: 'RD-12-2011' },
    { id: 'PDPL-19',  decree_id: 'RD-6-2022'  },
    { id: 'PDPL-22',  decree_id: 'RD-6-2022'  },
    { id: '294',      decree_id: 'RD-7-2018'  },
    { id: '294-bis',  decree_id: 'RD-7-2018'  },
    { id: '276',      decree_id: 'RD-7-2018'  },
    { id: '17 bis',   decree_id: 'RD-12-2011' },
    { id: '36',       decree_id: 'RD-64-2008' },
    { id: '42',       decree_id: 'RD-64-2008' },
  ];
  return seeds.map(({ id, decree_id }) => {
    const found = ARTICLES.find((a) => a.id === id);
    return {
      id,
      decree_id: found?.decree_id || decree_id,
      title_en:  found?.title_en  || `Article ${id}`,
      title_ar:  found?.title_ar  || `المادة ${id}`,
      count: Math.round(8 + rand() * 36),
    };
  }).sort((a, b) => b.count - a.count);
}

function decreeShareBaseline(articles) {
  const map = new Map(DECREES.map((d) => [d.id, { ...d, count: 0 }]));
  for (const a of articles) {
    if (map.has(a.decree_id)) map.get(a.decree_id).count += a.count;
  }
  const list = [...map.values()];
  const total = list.reduce((s, x) => s + x.count, 0) || 1;
  return list.map((x) => ({ ...x, pct: x.count / total }));
}

function heatmapBaseline(seed = 4773) {
  const rand = rng(seed + 3);
  const grid = []; /* 7 rows (Sun..Sat) × 24 cols */
  for (let dow = 0; dow < 7; dow++) {
    const row = [];
    for (let h = 0; h < 24; h++) {
      const work = (dow >= 0 && dow <= 4) && h >= 8 && h <= 16 ? 1.4 : 0.6;
      const evening = h >= 19 && h <= 23 ? 1.3 : 1.0;
      row.push(Math.max(0, Math.round((rand() * 6 + 1) * work * evening)));
    }
    grid.push(row);
  }
  return grid;
}

/* ── overlay real cases on synthetic baseline ───────────────────── */
function overlayCases(series, cases) {
  const map = new Map(series.map((p) => [keyDay(p.ts), p]));
  for (const c of cases) {
    const k = keyDay(c.ts);
    const slot = map.get(k);
    if (!slot) continue;
    slot.cases += 1;
    if (c.status === 'closed')        slot.closed   += 1;
    else if (c.status === 'referred') slot.referred += 1;
    else                              slot.open     += 1;
    /* attempt to extract amounts in OMR from recon */
    const amts = c.recon?.entities?.amounts || [];
    for (const a of amts) {
      const v = parseFloat(String(a.value).replace(/,/g, ''));
      if (!isNaN(v) && (a.currency === 'OMR' || !a.currency)) slot.omr += v;
    }
  }
  return [...map.values()].sort((a, b) => a.ts - b.ts);
}

function overlayClassification(base, cases) {
  const out = base.map((c) => ({ ...c }));
  for (const c of cases) {
    const label = c.result?.classification_en || '';
    const slot = out.find((b) => label.toLowerCase().includes(b.en.toLowerCase().split(/\s+/)[0]));
    if (slot) slot.count += 1;
    else if (label) out.push({ en: label, ar: c.result?.classification_ar || label, count: 1, weight: 1 });
  }
  return out.sort((a, b) => b.count - a.count);
}

function overlayArticles(base, cases) {
  const out = base.map((a) => ({ ...a }));
  for (const c of cases) {
    for (const a of (c.result?.articles || [])) {
      const slot = out.find((x) => x.id === a.id && x.decree_id === a.decree_id);
      if (slot) slot.count += 1;
      else {
        const found = ARTICLES.find((x) => x.id === a.id);
        out.push({
          id: a.id, decree_id: a.decree_id,
          title_en: found?.title_en || `Article ${a.id}`,
          title_ar: found?.title_ar || `المادة ${a.id}`,
          count: 1,
        });
      }
    }
  }
  return out.sort((a, b) => b.count - a.count);
}

function overlayDomains(base, cases) {
  const map = new Map(base.map((d) => [d.domain, { ...d }]));
  for (const c of cases) {
    for (const d of (c.recon?.entities?.domains || [])) {
      const slot = map.get(d.domain) || { domain: d.domain, count: 0, country: d.country, risk: d.risk };
      slot.count += 1;
      slot.country = slot.country || d.country;
      slot.risk    = slot.risk    || d.risk;
      map.set(d.domain, slot);
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 8);
}

function overlayBrands(base, cases) {
  const map = new Map(base.map((b) => [b.en.toLowerCase(), { ...b }]));
  for (const c of cases) {
    for (const b of (c.recon?.entities?.brands || [])) {
      const k = (b.en || '').toLowerCase();
      if (!k) continue;
      const slot = map.get(k) || { en: b.en, ar: b.ar || b.en, count: 0 };
      slot.count += 1;
      map.set(k, slot);
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 8);
}

function overlayHeatmap(grid, cases) {
  const out = grid.map((r) => r.slice());
  for (const c of cases) {
    const d = new Date(c.ts);
    out[d.getDay()][d.getHours()] += 1;
  }
  return out;
}

/* ── derived metrics ────────────────────────────────────────────── */
function riskDistribution(series, cases) {
  /* model a stable distribution from baseline + bumps from real risks */
  const buckets = [
    { label: '00–19', range: [0, 19],   count: 8  },
    { label: '20–39', range: [20, 39],  count: 17 },
    { label: '40–59', range: [40, 59],  count: 31 },
    { label: '60–79', range: [60, 79],  count: 26 },
    { label: '80–100',range: [80, 100], count: 12 },
  ];
  for (const c of cases) {
    const r = c.recon?.risk ?? 0;
    const slot = buckets.find((b) => r >= b.range[0] && r <= b.range[1]);
    if (slot) slot.count += 1;
  }
  return buckets;
}

function confidenceVsRisk(cases, baseline) {
  const real = cases.map((c) => ({
    risk: c.recon?.risk ?? 0,
    conf: Math.round((c.result?.confidence ?? 0) * 100),
    real: true,
    id:   c.id,
  })).filter((p) => p.conf > 0 || p.risk > 0);
  return [...baseline, ...real];
}

function scatterBaseline(seed = 4773, n = 60) {
  const rand = rng(seed + 5);
  const out = [];
  for (let i = 0; i < n; i++) {
    const r = Math.round(rand() * 100);
    const c = Math.max(20, Math.min(99, Math.round(40 + r * 0.4 + (rand() - 0.5) * 30)));
    out.push({ risk: r, conf: c, real: false });
  }
  return out;
}

/* ── helpers ───────────────────────────────────────────────────── */
function keyDay(ts) {
  const d = new Date(ts); d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function localeCount(n) { return n.toLocaleString('en-US'); }
export function pctFormat(p)   { return `${(p * 100).toFixed(0)}%`; }
export function omrFormat(v)   { return `${(v / 1).toLocaleString('en-US', { maximumFractionDigits: 0 })}`; }

/* ── public: build the dashboard packet ────────────────────────── */
export function buildDashboard({ cases } = {}) {
  const real = cases || listCases();
  const seriesBase = buildBaselineSeries(90);
  const series = overlayCases(seriesBase, real);

  const classBase = classifyBaseline();
  const classification = overlayClassification(classBase, real);

  const articlesBase = articleHistogramBaseline();
  const articles = overlayArticles(articlesBase, real);
  const decrees  = decreeShareBaseline(articles);

  const heatmapBase = heatmapBaseline();
  const heatmap = overlayHeatmap(heatmapBase, real);

  const domains = overlayDomains(TOP_DOMAINS_BASELINE, real);
  const brands  = overlayBrands(BRANDS_BASELINE, real);
  const phoneCCs = PHONE_CCS;

  const risk    = riskDistribution(series, real);
  const scatter = confidenceVsRisk(real, scatterBaseline());

  /* totals */
  const last30 = series.slice(-30);
  const last7  = series.slice(-7);
  const totalCases    = series.reduce((s, p) => s + p.cases, 0);
  const openCases     = series.reduce((s, p) => s + p.open, 0);
  const referredCases = series.reduce((s, p) => s + p.referred, 0);
  const closedCases   = series.reduce((s, p) => s + p.closed, 0);
  const todayCases    = series[series.length - 1]?.cases || 0;
  const omrAtRisk     = series.reduce((s, p) => s + p.omr, 0);
  const omr30         = last30.reduce((s, p) => s + p.omr, 0);

  const avgRisk = Math.round(
    risk.reduce((s, b) => s + ((b.range[0] + b.range[1]) / 2) * b.count, 0) /
    Math.max(1, risk.reduce((s, b) => s + b.count, 0))
  );

  const closureRate = closedCases / Math.max(1, totalCases);
  const referralRate = referredCases / Math.max(1, totalCases);

  /* mean time-to-referral in days, modeled */
  const mttr = 4.7;

  /* funnel — derived from totals */
  const funnel = [
    { en: 'INTAKE',   ar: 'الإفادة',  count: totalCases },
    { en: 'OPEN',     ar: 'مفتوحة',  count: openCases + referredCases + closedCases },
    { en: 'ANALYSIS', ar: 'تحليل',    count: Math.round(totalCases * 0.97) },
    { en: 'REFERRED', ar: 'إحالة',   count: referredCases + closedCases },
    { en: 'CLOSED',   ar: 'مُقفلة',   count: closedCases },
  ];

  /* additional intelligence packets */
  const geo = geoBaseline();
  const asn = asnBaseline();
  const officers = officerLoad(real);
  const recovery = recoveryTracker(omrAtRisk);
  const pipeline = casePipeline(real);
  const correlation = articleCorrelation(articles);
  const alerts = alertStream(domains, real);
  const channels = channelMix();

  return {
    series, last30, last7,
    totals: {
      totalCases, openCases, referredCases, closedCases,
      todayCases, week: last7.reduce((s, p) => s + p.cases, 0),
      month: last30.reduce((s, p) => s + p.cases, 0),
      omrAtRisk, omr30,
      avgRisk,
      avgConfidence: 87,
      closureRate, referralRate,
      mttr,
      activeArticles: articles.length,
      activeDecrees:  decrees.filter((d) => d.count > 0).length,
    },
    classification,
    articles,
    decrees,
    heatmap,
    domains,
    brands,
    phoneCCs,
    risk,
    scatter,
    funnel,
    geo,
    asn,
    officers,
    recovery,
    pipeline,
    correlation,
    alerts,
    channels,
    realCount: real.length,
  };
}

/* ── geographic distribution (lat/lon for world plot) ─────────── */
function geoBaseline() {
  return [
    { country: 'OM', name_en: 'Oman',          name_ar: 'سلطنة عُمان',  lat: 21.4,  lon: 55.9,  count: 124, role: 'origin' },
    { country: 'NG', name_en: 'Nigeria',       name_ar: 'نيجيريا',      lat: 9.1,   lon: 8.7,   count: 47,  role: 'threat' },
    { country: 'RU', name_en: 'Russia',        name_ar: 'روسيا',         lat: 55.8,  lon: 37.6,  count: 38,  role: 'threat' },
    { country: 'NL', name_en: 'Netherlands',   name_ar: 'هولندا',        lat: 52.4,  lon: 4.9,   count: 33,  role: 'host'   },
    { country: 'US', name_en: 'United States', name_ar: 'الولايات المتحدة', lat: 38.9, lon: -77.0, count: 42, role: 'host' },
    { country: 'PK', name_en: 'Pakistan',      name_ar: 'باكستان',       lat: 30.4,  lon: 70.0,  count: 28,  role: 'threat' },
    { country: 'IN', name_en: 'India',         name_ar: 'الهند',         lat: 28.6,  lon: 77.2,  count: 19,  role: 'origin' },
    { country: 'TR', name_en: 'Türkiye',       name_ar: 'تركيا',         lat: 39.9,  lon: 32.9,  count: 22,  role: 'host'   },
    { country: 'GB', name_en: 'United Kingdom', name_ar: 'المملكة المتحدة', lat: 51.5, lon: -0.1, count: 17, role: 'host' },
    { country: 'DE', name_en: 'Germany',       name_ar: 'ألمانيا',       lat: 52.5,  lon: 13.4,  count: 14,  role: 'host'   },
    { country: 'CN', name_en: 'China',         name_ar: 'الصين',         lat: 39.9,  lon: 116.4, count: 26,  role: 'threat' },
    { country: 'AE', name_en: 'UAE',           name_ar: 'الإمارات',      lat: 24.5,  lon: 54.4,  count: 31,  role: 'origin' },
    { country: 'SA', name_en: 'Saudi Arabia',  name_ar: 'السعودية',      lat: 24.7,  lon: 46.7,  count: 23,  role: 'origin' },
    { country: 'EG', name_en: 'Egypt',         name_ar: 'مصر',            lat: 30.0,  lon: 31.2,  count: 11,  role: 'origin' },
    { country: 'MY', name_en: 'Malaysia',      name_ar: 'ماليزيا',       lat: 3.1,   lon: 101.7, count: 9,   role: 'host'   },
  ];
}

/* ── ASN intelligence ──────────────────────────────────────── */
function asnBaseline() {
  return [
    { asn: 'AS21155', name: 'DigitalOcean LLC',          country: 'NL', cases: 27, abuse: 'HIGH',     last_seen: '04 May 26 · 11:42' },
    { asn: 'AS14061', name: 'DigitalOcean Cloud',        country: 'US', cases: 22, abuse: 'HIGH',     last_seen: '04 May 26 · 09:18' },
    { asn: 'AS16509', name: 'Amazon AWS',                country: 'US', cases: 14, abuse: 'MEDIUM',   last_seen: '03 May 26 · 22:55' },
    { asn: 'AS9009',  name: 'M247 Europe SRL',           country: 'RO', cases: 19, abuse: 'HIGH',     last_seen: '03 May 26 · 19:31' },
    { asn: 'AS197695', name: 'Domain names registrar', country: 'RU', cases: 16, abuse: 'CRITICAL', last_seen: '03 May 26 · 16:04' },
    { asn: 'AS24940', name: 'Hetzner Online GmbH',       country: 'DE', cases: 11, abuse: 'MEDIUM',   last_seen: '02 May 26 · 13:22' },
    { asn: 'AS8359',  name: 'OmanTel — sanctioned IPs',  country: 'OM', cases:  7, abuse: 'LOW',      last_seen: '02 May 26 · 08:11' },
  ];
}

/* ── officer workload ─────────────────────────────────────── */
function officerLoad(cases) {
  const officers = [
    { id: 'A-217', name_en: 'Capt. K. Al-Raisi',     name_ar: 'النقيب ك. الرئيسي',     active: 14, closed: 47, avg_days: 5.2, status: 'on-shift' },
    { id: 'A-318', name_en: 'Lt. M. Al-Hinai',       name_ar: 'الملازم م. الهنائي',     active: 11, closed: 38, avg_days: 4.7, status: 'on-shift' },
    { id: 'A-104', name_en: 'Capt. S. Al-Balushi',   name_ar: 'النقيب س. البلوشي',     active:  9, closed: 51, avg_days: 6.1, status: 'on-shift' },
    { id: 'A-422', name_en: 'Lt. F. Al-Jabri',       name_ar: 'الملازم ف. الجابري',     active:  7, closed: 29, avg_days: 4.0, status: 'reserve'  },
    { id: 'A-501', name_en: 'Insp. R. Al-Maamari',   name_ar: 'المفتش ر. المعمري',     active: 12, closed: 33, avg_days: 5.8, status: 'on-shift' },
    { id: 'A-209', name_en: 'Capt. N. Al-Saadi',     name_ar: 'النقيب ن. السعدي',      active:  5, closed: 19, avg_days: 3.9, status: 'training'},
  ];
  /* push the user's active count onto the lead officer */
  if (cases.length) officers[0].active += cases.filter((c) => c.status !== 'closed').length;
  return officers;
}

/* ── recovery tracker ──────────────────────────────────── */
function recoveryTracker(omrAtRisk) {
  const recovered = Math.round(omrAtRisk * 0.42);
  const frozen    = Math.round(omrAtRisk * 0.31);
  const lost      = Math.round(omrAtRisk * 0.18);
  const pending   = omrAtRisk - recovered - frozen - lost;
  return [
    { en: 'RECOVERED', ar: 'مُستردّ',    value: recovered, color: 'ember-300' },
    { en: 'FROZEN',    ar: 'مُجمَّد',    value: frozen,    color: 'ember-500' },
    { en: 'PENDING',   ar: 'تحت المعالجة', value: pending, color: 'ink-300'  },
    { en: 'LOST',      ar: 'مفقود',     value: lost,      color: 'seal-500' },
  ];
}

/* ── case pipeline kanban ───────────────────────────── */
function casePipeline(cases) {
  return [
    { stage_en: 'INTAKE',     stage_ar: 'الإفادة',    count: 14 + cases.filter((c) => c.status === 'open').length, sla: 1, breach: 2 },
    { stage_en: 'OSINT',      stage_ar: 'استطلاع',    count: 23, sla: 1, breach: 4 },
    { stage_en: 'ANALYSIS',   stage_ar: 'التحليل',    count: 19, sla: 2, breach: 1 },
    { stage_en: 'PROSECUTION', stage_ar: 'الادعاء',  count: 12, sla: 7, breach: 0 },
    { stage_en: 'CLOSED',     stage_ar: 'مُقفلة',     count: 47, sla: null, breach: 0 },
  ];
}

/* ── article co-occurrence matrix ───────────────────── */
function articleCorrelation(articles) {
  const top = articles.slice(0, 6);
  const matrix = top.map((a, i) =>
    top.map((b, j) => {
      if (i === j) return 1;
      /* deterministic pseudo-correlation derived from counts */
      const k = (a.count * b.count) % 97 / 97;
      return Math.round(Math.min(0.95, 0.18 + k * 0.78) * 100) / 100;
    })
  );
  return { ids: top.map((a) => a.id), matrix };
}

/* ── alert stream ──────────────────────────────────── */
function alertStream(domains, cases) {
  const now = Date.now();
  const minute = 60 * 1000;
  const out = [];
  domains.slice(0, 4).forEach((d, i) => {
    out.push({
      ts: now - (i * 7 + 3) * minute,
      kind: 'DOMAIN',
      severity: d.risk || 'HIGH',
      en: `Phishing domain ${d.domain} flagged · ${d.count}× in last 24h.`,
      ar: `النطاق الاحتيالي ${d.domain} تحت المراقبة · ظهر ${d.count}× خلال آخر 24 ساعة.`,
    });
  });
  out.push({ ts: now - 12 * minute,  kind: 'BANK',    severity: 'HIGH',
    en: 'Bank Muscat fraud line: 3 freeze requests pending acknowledgement.',
    ar: 'الخطّ الأمني لبنك مسقط: 3 طلبات تجميد بانتظار التأكيد.' });
  out.push({ ts: now - 24 * minute,  kind: 'CERT',    severity: 'MEDIUM',
    en: 'CERT Oman ticket #28117 · sinkhole executed for oman-postal-fee.top.',
    ar: 'تذكرة سيرت عُمان #28117 · تنفيذ إغراق نطاق oman-postal-fee.top.' });
  out.push({ ts: now - 41 * minute,  kind: 'PROSECUTION', severity: 'LOW',
    en: 'Public Prosecution accepted referral 2026-Ω-0429-7B11 (Art. 12 RD 12/2011).',
    ar: 'الادّعاء العام يقبل الإحالة 2026-Ω-0429-7B11 (م.12، م.س 12/2011).' });
  out.push({ ts: now - 73 * minute,  kind: 'INTEL',    severity: 'HIGH',
    en: 'AS21155 abuse report published — 12 active subdomains targeting Oman.',
    ar: 'تقرير إساءة جديد عن AS21155 — 12 نطاقًا فرعيًّا نشطًا تستهدف عُمان.' });
  if (cases[0]) {
    out.unshift({
      ts: cases[0].ts,
      kind: 'INTAKE',
      severity: 'NEW',
      en: `New filing accepted: ${cases[0].id} · ${cases[0].result?.classification_en || 'pending'}.`,
      ar: `بلاغ جديد مقبول: ${cases[0].id} · ${cases[0].result?.classification_ar || 'قيد التكييف'}.`,
    });
  }
  return out.sort((a, b) => b.ts - a.ts);
}

/* ── reporting channel mix ─────────────────────────── */
function channelMix() {
  return [
    { en: 'eROP App',        ar: 'تطبيق شرطة عُمان', count: 178 },
    { en: 'Walk-in Station', ar: 'حضور المخفر',       count:  92 },
    { en: 'Hotline 1444',    ar: 'الخط 1444',          count:  57 },
    { en: 'CERT Pipeline',   ar: 'قناة سيرت',          count:  41 },
    { en: 'Bank Referral',   ar: 'إحالة بنكية',         count:  29 },
  ];
}
