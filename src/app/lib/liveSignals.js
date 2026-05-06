/**
 * liveSignals.js — REAL hourly threat-intelligence ingestion.
 *
 * Pulls fresh CORS-enabled feeds and converts them into the signal shape
 * consumed by `buildForecast()`. No mock data unless every feed fails.
 *
 * Sources (all public, all CORS-enabled):
 *   • URLhaus           (abuse.ch) — recent malware URLs.
 *   • Phishing.Database (mitchellkrogza/Phishing.Database) — new phishing
 *                        domains added in the past 24h.
 *   • CIRCL CVE-Search  (cve.circl.lu) — latest published CVEs, used as
 *                        CERT-style pulses.
 *
 * Refresh cadence: caller invokes this every hour. Results are cached in
 * sessionStorage with a TTL so a tab reload doesn't re-hit the network.
 */

const CACHE_KEY = 'qadiyya:livesignals:v1';
const CACHE_TTL_MS = 55 * 60 * 1000;          // refresh every ~hour

const PHISH_URL  = 'https://raw.githubusercontent.com/mitchellkrogza/Phishing.Database/master/phishing-domains-NEW-today.txt';
const URLHAUS    = 'https://urlhaus.abuse.ch/downloads/json_recent/';
const CIRCL_CVE  = 'https://cve.circl.lu/api/last/30';

/* Oman-relevant lexical signals — drives crime classification + region weight */
const OMAN_BRAND_WEIGHTS = [
  { rx: /omantel|ooredoo[-_]?om/i,               crime: 'smishing',     boost: 1.4, regions: ['MU', 'BU', 'BN'] },
  { rx: /bank[-_]?muscat|nbo|sohar[-_]?bank|abom|hsbc[-_]?om/i, crime: 'fraud',  boost: 1.5, regions: ['MU', 'BU', 'DH'] },
  { rx: /rop|royal[-_]?oman|gov[-_]?om|tawasul/i, crime: 'impersonation', boost: 1.5, regions: ['MU'] },
  { rx: /muscat|seeb|nizwa|salalah|sohar|sur|ibri|ibra|buraimi|musandam|dhofar|shinas|barka/i, crime: 'fraud', boost: 1.2, regions: ['MU', 'DH', 'BN'] },
  { rx: /\.om(\b|\/|$)/i,                         crime: 'fraud',         boost: 1.3, regions: ['MU', 'BU', 'BN', 'DH'] },
  { rx: /postal|post[-_]?oman|courier|dhl[-_]?om|aramex/i, crime: 'fraud', boost: 1.25, regions: ['MU', 'BU', 'BN'] },
];

/* ── Public API ──────────────────────────────────────────────── */

export async function fetchLiveSignals({ signal, force = false } = {}) {
  if (!force) {
    const cached = readCache();
    if (cached) return cached;
  }
  const startedAt = new Date();

  const [phishRes, urlhausRes, cveRes] = await Promise.allSettled([
    fetchPhishingDomains(signal),
    fetchURLhaus(signal),
    fetchCVE(signal),
  ]);

  const phish   = phishRes.status   === 'fulfilled' ? phishRes.value   : [];
  const urlhaus = urlhausRes.status === 'fulfilled' ? urlhausRes.value : [];
  const cve     = cveRes.status     === 'fulfilled' ? cveRes.value     : [];

  const errors = [phishRes, urlhausRes, cveRes]
    .filter((r) => r.status === 'rejected')
    .map((r) => r.reason?.message || 'unknown');

  const domains = scoreDomains([...phish, ...urlhaus]);
  const pulses  = cveToPulses(cve, startedAt);

  const out = {
    domains,
    pulses,
    fetchedAt:  startedAt.toISOString(),
    sources: {
      phishingDb:  phishRes.status   === 'fulfilled' ? phish.length   : 0,
      urlhaus:     urlhausRes.status === 'fulfilled' ? urlhaus.length : 0,
      circlCve:    cveRes.status     === 'fulfilled' ? cve.length     : 0,
    },
    errors,
    degraded: domains.length === 0 && pulses.length === 0,
  };

  writeCache(out);
  return out;
}

export function lastFetchedAt() {
  const c = readCache(true);
  return c?.fetchedAt ? new Date(c.fetchedAt) : null;
}

/* ── Per-source fetchers ────────────────────────────────────── */

async function fetchPhishingDomains(signal) {
  const res = await fetch(PHISH_URL, { signal, cache: 'no-store' });
  if (!res.ok) throw new Error(`Phishing.Database ${res.status}`);
  const text = await res.text();
  const lines = text.split(/\r?\n/).filter((l) => l && !l.startsWith('#'));
  /* prioritise Oman-relevant domains then fill from latest */
  const omanRx = /omantel|muscat|oman|\.om$|rop|gov|nbo|sohar|salalah/i;
  const oman = lines.filter((d) => omanRx.test(d));
  const fillers = lines.slice(-180); // last 180 (most recent)
  const merged = unique([...oman, ...fillers]).slice(0, 60);
  return merged.map((domain) => ({
    domain,
    source: 'Phishing.Database',
    raw_url: null,
    seen: new Date().toISOString(),
  }));
}

async function fetchURLhaus(signal) {
  const res = await fetch(URLHAUS, { signal, cache: 'no-store' });
  if (!res.ok) throw new Error(`URLhaus ${res.status}`);
  const data = await res.json();
  /* URLhaus shape: { "1": [{ url, host, date_added, threat, tags, ... }, ...] } */
  const entries = Object.values(data).flat().filter(Boolean);
  return entries.slice(0, 80).map((e) => ({
    domain:  e.host,
    source:  'URLhaus',
    raw_url: e.url,
    threat:  e.threat,
    tags:    e.tags || [],
    seen:    e.date_added,
  })).filter((e) => e.domain);
}

async function fetchCVE(signal) {
  const res = await fetch(CIRCL_CVE, { signal, cache: 'no-store' });
  if (!res.ok) throw new Error(`CIRCL CVE ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data.slice(0, 20) : [];
}

/* ── Transformers ─────────────────────────────────────────── */

function scoreDomains(rawList) {
  const seen = new Map();
  for (const r of rawList) {
    if (!r.domain) continue;
    const d = r.domain.toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
    if (!d || d.length > 80) continue;

    let crime = 'fraud';
    let severity = 0.55;
    let regions = ['MU', 'BU', 'BN', 'DH']; // default urban watch

    for (const w of OMAN_BRAND_WEIGHTS) {
      if (w.rx.test(d)) {
        crime = w.crime;
        severity = Math.min(0.98, severity * w.boost);
        regions = w.regions;
        break;
      }
    }

    /* URLhaus threat hints */
    if (r.tags) {
      if (r.tags.includes('phishing'))    { crime = 'fraud'; severity = Math.min(0.98, severity + 0.1); }
      if (r.tags.includes('credential'))  { crime = 'takeover'; severity = Math.min(0.98, severity + 0.12); }
      if (r.tags.includes('Cobalt-Strike') || r.tags.includes('emotet')) {
        crime = 'pdpl'; severity = Math.min(0.98, severity + 0.18);
      }
    }

    /* prefer Oman-tagged signals over generic */
    const omanish = /omantel|muscat|oman|\.om(\b|\/)|nbo|sohar|salalah|rop/i.test(d);
    if (omanish) severity = Math.min(0.98, severity + 0.15);

    /* keep highest-severity occurrence */
    const prev = seen.get(d);
    if (!prev || prev.severity < severity) {
      seen.set(d, {
        domain: d,
        crime,
        severity,
        region: regions,
        source: r.source,
        seen: r.seen,
        raw_url: r.raw_url,
      });
    }
  }

  /* keep top 24 by severity, biased to Oman signals */
  return [...seen.values()]
    .sort((a, b) => b.severity - a.severity)
    .slice(0, 24);
}

function cveToPulses(cveList, now) {
  if (!cveList || cveList.length === 0) return [];
  return cveList.slice(0, 8).map((c, i) => {
    const id = c.id || c.cveMetadata?.cveId || `CVE-PULSE-${i}`;
    /* CIRCL legacy + new shape */
    const summary = c.summary
      || c.containers?.cna?.descriptions?.[0]?.value
      || 'No summary published.';
    const cvss = Number(c.cvss || c.containers?.cna?.metrics?.[0]?.cvssV3_1?.baseScore || 5);

    /* heuristic crime mapping */
    let crime = 'pdpl';
    if (/sql|injection|rce|exec/i.test(summary)) crime = 'pdpl';
    else if (/auth|bypass|session|token|credential/i.test(summary)) crime = 'takeover';
    else if (/phish|spoof|impersonat/i.test(summary)) crime = 'impersonation';
    else if (/ransom|extort/i.test(summary)) crime = 'extortion';

    const dateAdded = c.Published || c.cveMetadata?.datePublished || now.toISOString();
    const dt = new Date(dateAdded);
    const dayOffset = Math.round((dt - now) / 86400000);

    return {
      id,
      day: dayOffset,
      region: ['MU', 'BU', 'BN', 'DH'], // national exposure for CVEs
      crime,
      cvss,
      en: truncate(summary, 220),
      ar: `استشارة ${id} — درجة CVSS ${cvss.toFixed(1)}.`,
      source: 'CIRCL CVE-Search',
      published: dateAdded,
    };
  });
}

/* ── Cache ─────────────────────────────────────────────────── */

function readCache(allowStale = false) {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!allowStale && Date.now() - new Date(parsed.fetchedAt).getTime() > CACHE_TTL_MS) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(payload) {
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload)); } catch { /* ignore quota */ }
}

/* ── Helpers ────────────────────────────────────────────────── */

function unique(arr) { return [...new Set(arr)]; }
function truncate(s, n) { return s && s.length > n ? s.slice(0, n - 1) + '…' : s; }
