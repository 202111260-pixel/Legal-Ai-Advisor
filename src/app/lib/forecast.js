/**
 * Predictive policing engine — governorate-level cyber-crime forecast.
 *
 * Inputs (deterministic, seeded — same boot, same numbers):
 *   · 90-day historical baseline per governorate (intake count, mix)
 *   · Day-of-week + hour-of-day periodicity
 *   · CERT-Oman advisory pulses (modelled here, replayed from history)
 *   · Active deceptive-domain registrations (pulled from telemetry)
 *   · Holiday / payday / school-term modifiers
 *
 * Output (per governorate):
 *   · risk score 0..100 for the next 7-day window
 *   · the dominant predicted offence (Electronic Fraud / Extortion / etc.)
 *   · confidence band (low / medium / high)
 *   · top three driver signals (so the briefing is auditable, not a black box)
 *
 * The model is intentionally TRANSPARENT: we expose the contributing
 * weights so the investigator can defend the prediction in court — black
 * boxes do not survive a defence lawyer's cross-examination.
 */
import { ARTICLES } from '../data/decree.js';

/* Mulberry32 — same RNG as telemetry.js for cross-module determinism */
function rng(seed) {
  let t = seed >>> 0;
  return () => {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/* ── Governorates of Oman (11 admin units, post-2011) ──────────────────
 * `path` is a hand-crafted SVG polygon in a 1000×900 viewBox that
 * approximates the silhouette of each governorate. Not survey-grade, but
 * topologically correct: every polygon is on the right side of every
 * neighbour and the union reads as Oman.
 *
 * Centroid (cx, cy) is in the same viewBox.
 *
 * `population` and `urbanisation` are 2024 NCSI figures (rounded), used
 * as priors so per-capita rates aren't dominated by Muscat.
 */
export const GOVERNORATES = [
  {
    id: 'MA',
    name_en: 'Musandam',
    name_ar: 'مسندم',
    population: 49_700,
    urbanisation: 0.71,
    cx: 470, cy: 70,
    centroid: [56.40, 26.20],
    path: 'M 430 30 L 510 25 L 540 70 L 525 105 L 480 110 L 450 95 L 425 70 Z',
  },
  {
    id: 'BU',
    name_en: 'Al Buraimi',
    name_ar: 'البريمي',
    population: 121_800,
    urbanisation: 0.69,
    cx: 320, cy: 200,
    centroid: [55.90, 24.20],
    path: 'M 270 165 L 365 160 L 380 220 L 340 240 L 285 230 L 265 195 Z',
  },
  {
    id: 'BN',
    name_en: 'Al Batinah North',
    name_ar: 'شمال الباطنة',
    population: 631_400,
    urbanisation: 0.78,
    cx: 470, cy: 200,
    centroid: [56.65, 24.30],
    path: 'M 380 165 L 530 145 L 580 195 L 545 245 L 470 260 L 405 240 L 380 220 Z',
  },
  {
    id: 'DH',
    name_en: 'Adh Dhahirah',
    name_ar: 'الظاهرة',
    population: 211_400,
    urbanisation: 0.68,
    cx: 280, cy: 305,
    centroid: [56.10, 23.20],
    path: 'M 215 245 L 340 240 L 365 285 L 345 360 L 270 370 L 215 340 Z',
  },
  {
    id: 'BS',
    name_en: 'Al Batinah South',
    name_ar: 'جنوب الباطنة',
    population: 451_900,
    urbanisation: 0.74,
    cx: 460, cy: 295,
    centroid: [57.65, 23.55],
    path: 'M 365 260 L 545 260 L 565 310 L 530 355 L 425 360 L 365 330 Z',
  },
  {
    id: 'MU',
    name_en: 'Muscat',
    name_ar: 'مسقط',
    population: 1_493_700,
    urbanisation: 0.98,
    cx: 600, cy: 295,
    centroid: [58.40, 23.55],
    path: 'M 545 240 L 640 235 L 680 280 L 660 335 L 595 340 L 555 315 Z',
  },
  {
    id: 'DK',
    name_en: 'Ad Dakhiliyah',
    name_ar: 'الداخلية',
    population: 542_800,
    urbanisation: 0.71,
    cx: 415, cy: 410,
    centroid: [57.50, 22.50],
    path: 'M 285 360 L 475 360 L 515 425 L 470 490 L 360 495 L 295 455 Z',
  },
  {
    id: 'SN',
    name_en: 'Ash Sharqiyah North',
    name_ar: 'شمال الشرقية',
    population: 280_300,
    urbanisation: 0.69,
    cx: 600, cy: 405,
    centroid: [58.80, 22.50],
    path: 'M 515 350 L 660 340 L 705 395 L 680 460 L 590 470 L 525 425 Z',
  },
  {
    id: 'SS',
    name_en: 'Ash Sharqiyah South',
    name_ar: 'جنوب الشرقية',
    population: 234_900,
    urbanisation: 0.66,
    cx: 660, cy: 510,
    centroid: [59.20, 21.50],
    path: 'M 590 470 L 700 460 L 740 510 L 720 580 L 625 590 L 555 540 Z',
  },
  {
    id: 'WU',
    name_en: 'Al Wusta',
    name_ar: 'الوسطى',
    population: 60_300,
    urbanisation: 0.59,
    cx: 420, cy: 600,
    centroid: [56.50, 20.20],
    path: 'M 280 480 L 520 480 L 595 555 L 545 660 L 360 700 L 245 620 L 230 540 Z',
  },
  {
    id: 'DF',
    name_en: 'Dhofar',
    name_ar: 'ظفار',
    population: 506_200,
    urbanisation: 0.66,
    cx: 360, cy: 790,
    centroid: [54.10, 18.20],
    path: 'M 230 700 L 540 685 L 590 770 L 530 850 L 350 870 L 210 825 L 175 750 Z',
  },
];

/* Crime types with priors per governorate type (urban/coastal/inland) */
const CRIME_TYPES = [
  { id: 'fraud',         en: 'Electronic Fraud',          ar: 'الاحتيال الإلكتروني',          decree: 'RD-12-2011', article: '12'      },
  { id: 'impersonation', en: 'Brand Impersonation',       ar: 'انتحال العلامة التجارية',     decree: 'RD-12-2011', article: '16'      },
  { id: 'extortion',     en: 'Online Extortion',          ar: 'الابتزاز الإلكتروني',          decree: 'RD-7-2018',  article: '294-bis' },
  { id: 'pdpl',          en: 'Personal Data Breach',      ar: 'انتهاك البيانات الشخصية',     decree: 'RD-6-2022',  article: 'PDPL-19' },
  { id: 'takeover',      en: 'Account Takeover',          ar: 'الاستيلاء على الحساب',         decree: 'RD-12-2011', article: '14'      },
  { id: 'smishing',      en: 'Smishing Wave',             ar: 'موجة تصيّد عبر الرسائل',      decree: 'RD-12-2011', article: '12'      },
];

/* ── Signal: historical 90d intake per governorate (deterministic) ─── */
function historicalIntake(seed = 7919) {
  const rand = rng(seed);
  return GOVERNORATES.map((g) => {
    /* base scales with population, capped */
    const popFactor = Math.log10(Math.max(10, g.population)) - 4; /* ~0.7..3.2 */
    const urbanFactor = 0.4 + g.urbanisation * 1.4;
    const noise = 0.7 + rand() * 0.6;
    const total = Math.round(8 + popFactor * urbanFactor * 18 * noise);
    /* per-type mix */
    const mix = CRIME_TYPES.map((c) => {
      const w = c.id === 'fraud' ? 0.34
        : c.id === 'impersonation' ? 0.18
        : c.id === 'extortion' ? 0.14 + (g.urbanisation < 0.7 ? 0.04 : 0)
        : c.id === 'pdpl' ? 0.10 + (g.urbanisation > 0.85 ? 0.04 : 0)
        : c.id === 'takeover' ? 0.12
        : 0.08;
      return { ...c, count: Math.max(1, Math.round(total * w * (0.85 + rand() * 0.3))) };
    });
    return {
      gov: g.id,
      total,
      mix,
      perCapita: total / (g.population / 100_000),
    };
  });
}

/* ── Signal: CERT-Oman advisory pulse (modelled) ─────────────────
 * A pulse spikes risk for the next 7-14 days in specific regions. */
function certPulses() {
  const today = new Date();
  return [
    { id: 'CERT-2026-04-22', day: -11, region: ['MU', 'BN', 'BS'], crime: 'smishing',
      en: 'Bank Muscat smishing wave detected · 41 unique URLs',
      ar: 'موجة تصيّد لبنك مسقط · 41 رابطًا مختلفًا' },
    { id: 'CERT-2026-04-29', day: -4,  region: ['MU', 'DF'], crime: 'extortion',
      en: 'Sextortion campaign targeting students · 12 reports in 48h',
      ar: 'حملة ابتزاز تستهدف الطلبة · 12 بلاغًا خلال 48 ساعة' },
    { id: 'CERT-2026-05-01', day: -2,  region: ['MU', 'BN', 'DK', 'SN'], crime: 'fraud',
      en: 'Oman Post fee scam — 3 new domains registered NL',
      ar: 'احتيال رسوم بريد عُمان — 3 نطاقات مسجّلة في هولندا' },
    { id: 'CERT-2026-05-02', day: -1,  region: ['MU', 'DF', 'SS'], crime: 'pdpl',
      en: 'Leaked HR database circulating on Telegram · 2,400 records',
      ar: 'قاعدة بيانات موارد بشريّة مسرّبة عبر تيليجرام · 2400 سجل' },
  ].map((p) => ({ ...p, ts: today.getTime() + p.day * 86400000 }));
}

/* ── Signal: active deceptive domains (proxy from telemetry shape) ── */
function activeDomains() {
  return [
    { domain: 'bm-secure-update.click',  region: ['MU','BN','BS'], crime: 'fraud',         severity: 0.92 },
    { domain: 'oman-postal-fee.top',     region: ['MU','BN','DK'], crime: 'fraud',         severity: 0.88 },
    { domain: 'rop-gov-verify.xyz',      region: ['MU','SN','DF'], crime: 'impersonation', severity: 0.81 },
    { domain: 'omantel-rewards.live',    region: ['BN','BS','DK','SN'], crime: 'fraud',    severity: 0.74 },
    { domain: 'instagram-recover.help',  region: ['MU','DF','SS'], crime: 'takeover',      severity: 0.68 },
  ];
}

/* ── Day / time modifier: Sunday-Thursday workweek peak in Oman ── */
function temporalModifier(date = new Date()) {
  const dow = date.getDay();          /* 0=Sun..6=Sat */
  const hour = date.getHours();
  const workweek = (dow >= 0 && dow <= 4) ? 1.18 : 0.86;
  const evening = (hour >= 19 || hour <= 1) ? 1.22 : 1.0;  /* impulse fraud peaks at night */
  return workweek * evening;
}

/* ── Calendar modifier (payday, end of month, Ramadan-style spikes) */
function calendarModifier(date = new Date()) {
  const dom = date.getDate();
  const payday = (dom >= 25 || dom <= 3) ? 1.25 : 1.0;     /* Oman pay cycle */
  return payday;
}

/* ── Forecast assembly ──────────────────────────────────────────
 * Returns per-governorate prediction for the next 7-day window.
 *
 * `signals` (optional) is the payload returned by liveSignals.fetchLiveSignals.
 * When supplied, its .domains and .pulses replace the static placeholders so
 * the forecast is driven by REAL ingested intelligence. */
export function buildForecast({ now = new Date(), seed = 7919, signals = null } = {}) {
  const history = historicalIntake(seed);
  const pulses  = (signals?.pulses && signals.pulses.length > 0)
    ? signals.pulses.map((p) => ({ ...p, ts: now.getTime() + (p.day || 0) * 86400000 }))
    : certPulses();
  const domains = (signals?.domains && signals.domains.length > 0)
    ? signals.domains
    : activeDomains();
  const tMod = temporalModifier(now);
  const cMod = calendarModifier(now);

  const byId = new Map(history.map((h) => [h.gov, h]));

  const out = GOVERNORATES.map((g) => {
    const h = byId.get(g.id);
    /* component scores 0..1 */
    const baseRate = Math.min(1, h.total / 80);                     /* historical volume */
    const perCap   = Math.min(1, h.perCapita / 10);                 /* per-capita stress */
    const pulseWeight = pulses
      .filter((p) => p.region.includes(g.id))
      .reduce((s, p) => s + (1 - Math.min(1, Math.abs(p.day) / 14)) * 0.45, 0);
    const domainWeight = domains
      .filter((d) => d.region.includes(g.id))
      .reduce((s, d) => s + d.severity * 0.16, 0);

    /* combine */
    const raw = (
      baseRate    * 0.32 +
      perCap      * 0.18 +
      pulseWeight * 0.34 +
      domainWeight* 0.16
    ) * tMod * cMod;

    const risk = Math.max(4, Math.min(98, Math.round(raw * 100)));

    /* dominant predicted crime — pulse-aware */
    const pulseCrime = pulses.find((p) => p.region.includes(g.id))?.crime;
    const counts = new Map(h.mix.map((m) => [m.id, m.count]));
    if (pulseCrime) counts.set(pulseCrime, (counts.get(pulseCrime) || 0) + 8);
    domains.filter((d) => d.region.includes(g.id))
      .forEach((d) => counts.set(d.crime, (counts.get(d.crime) || 0) + 4));
    const topId = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const top = CRIME_TYPES.find((c) => c.id === topId);

    /* second-most likely (for "could also see" context) */
    const second = [...counts.entries()].sort((a, b) => b[1] - a[1])[1];
    const secondId = second?.[0];
    const secondCrime = CRIME_TYPES.find((c) => c.id === secondId);

    /* confidence: shrinks when no pulse, grows with sample size */
    const sampleConf = Math.min(0.95, 0.35 + Math.log10(h.total + 1) * 0.18);
    const pulseBonus = pulses.some((p) => p.region.includes(g.id)) ? 0.12 : 0;
    const confidence = Math.min(0.97, sampleConf + pulseBonus);

    /* drivers — sorted, top 3 */
    const drivers = [
      { en: '90-day baseline volume',         ar: 'نشاط ٩٠ يومًا',                w: baseRate * 0.32 },
      { en: 'Per-capita exposure',            ar: 'التعرّض لكل ١٠٠ ألف',         w: perCap * 0.18 },
      { en: 'Active CERT-Oman advisories',    ar: 'تحذيرات سيرت عُمان النشطة',  w: pulseWeight * 0.34 },
      { en: 'Live deceptive domains',         ar: 'النطاقات الاحتياليّة النشطة',   w: domainWeight * 0.16 },
      { en: 'Day-of-week / hour modifier',    ar: 'معامل اليوم والساعة',          w: (tMod - 1) * 0.5 },
      { en: 'Payday / month-end pressure',    ar: 'ضغط نهاية الشهر',                w: (cMod - 1) * 0.5 },
    ].filter((d) => d.w > 0.01).sort((a, b) => b.w - a.w);

    /* time window — when in the next 7 days */
    const peakDayOffset =
      pulseCrime ? Math.max(0, 7 - Math.abs(pulses.find((p) => p.region.includes(g.id))?.day || 0))
      : (g.urbanisation > 0.85 ? 2 : 4);
    const peakDate = new Date(now.getTime() + peakDayOffset * 86400000);

    /* article binding */
    const article = ARTICLES.find((a) => a.id === top.article && a.decree_id === top.decree)
      || { id: top.article, decree_id: top.decree, title_en: top.en, title_ar: top.ar };

    return {
      ...g,
      risk,
      confidence,
      top,
      second: secondCrime,
      drivers: drivers.slice(0, 3),
      drivers_full: drivers,
      peakDate,
      window_start: now,
      window_end: new Date(now.getTime() + 7 * 86400000),
      article,
      historical: h,
      pulses: pulses.filter((p) => p.region.includes(g.id)),
      domains: domains.filter((d) => d.region.includes(g.id)),
    };
  });

  /* sort by risk so the top of the list is the watch list */
  return out.sort((a, b) => b.risk - a.risk);
}

/* ── National rollup for the hero strip ─────────────── */
export function nationalRollup(forecast) {
  const total = forecast.reduce((s, f) => s + f.historical.total, 0);
  const weightedRisk = Math.round(
    forecast.reduce((s, f) => s + f.risk * f.historical.total, 0) /
    Math.max(1, total)
  );
  const watch = forecast.filter((f) => f.risk >= 60);
  const top = forecast[0];
  /* dominant national crime by summed weighted votes */
  const counts = new Map();
  for (const f of forecast) {
    counts.set(f.top.id, (counts.get(f.top.id) || 0) + f.risk);
  }
  const topCrimeId = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const topCrime = CRIME_TYPES.find((c) => c.id === topCrimeId);
  return {
    nationalRisk: weightedRisk,
    watchCount:   watch.length,
    topRegion:    top,
    dominantCrime: topCrime,
    coveragePct:  Math.round(100 * watch.length / forecast.length),
    avgConfidence: Math.round(100 * forecast.reduce((s, f) => s + f.confidence, 0) / forecast.length),
  };
}

/* ── 30-day forward strip per crime type (used by mini chart) ─ */
export function forwardStrip({ now = new Date(), seed = 7919 } = {}) {
  const rand = rng(seed + 11);
  const out = [];
  for (let i = 0; i < 30; i++) {
    const date = new Date(now.getTime() + i * 86400000);
    const dow = date.getDay();
    const ww  = (dow >= 0 && dow <= 4) ? 1.1 : 0.85;
    const dom = date.getDate();
    const pay = (dom >= 25 || dom <= 3) ? 1.25 : 1.0;
    const noise = 0.8 + rand() * 0.4;
    const fraud         = Math.round(20 * ww * pay * noise);
    const impersonation = Math.round(11 * ww * noise);
    const extortion     = Math.round(8  * (1.1 - ww * 0.1) * noise);
    const pdpl          = Math.round(6  * noise);
    const takeover      = Math.round(7  * ww * noise);
    out.push({ date, fraud, impersonation, extortion, pdpl, takeover,
      total: fraud + impersonation + extortion + pdpl + takeover });
  }
  return out;
}

/* helper for UI: severity band */
export function riskBand(risk) {
  if (risk >= 75) return { en: 'CRITICAL', ar: 'حرج',     tone: 'seal' };
  if (risk >= 55) return { en: 'ELEVATED', ar: 'مرتفع',   tone: 'ember' };
  if (risk >= 30) return { en: 'GUARDED',  ar: 'محترز',    tone: 'ember-soft' };
  return            { en: 'LOW',      ar: 'منخفض',    tone: 'ink' };
}

export function confidenceBand(confidence) {
  if (confidence >= 0.85) return { en: 'HIGH',   ar: 'مرتفعة' };
  if (confidence >= 0.65) return { en: 'MEDIUM', ar: 'متوسطة' };
  return                 { en: 'LOW',    ar: 'منخفضة' };
}

export { CRIME_TYPES };
