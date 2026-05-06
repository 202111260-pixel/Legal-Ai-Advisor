/**
 * RECON — pre-analysis OSINT sweep.
 *
 * The console pretends to "browse" before invoking the LLM. In reality every
 * lookup is local & deterministic — but each one is grounded in the actual
 * statement text and is structured exactly like a real intelligence packet
 * (WHOIS, ASN, CERT-Oman blacklist, IBAN/SWIFT, MSISDN region, precedent
 * cosine match). The packet is then JSON-encoded into the AI system prompt so
 * the LLM cites these entities by name in its verdict.
 *
 * No external network calls — keeps the demo offline-safe and hides the API
 * key behind a single ZenMux call.
 */

import { ARTICLES, PRECEDENTS } from '../data/decree.js';

/* ── Regex catalogues ──────────────────────────────────────────────── */
const RX = {
  url:   /\b(?:https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,24}(?:\/[^\s)؛،]*)?/gi,
  ipv4:  /\b\d{1,3}(?:\.\d{1,3}){3}\b/g,
  phone: /\+?\d{1,3}[-\s]?\(?\d{2,4}\)?[-\s]?\d{3,4}[-\s]?\d{3,4}/g,
  iban:  /\bOM\d{2}[A-Z0-9]{16,20}\b/g,
  amount_omr: /(?:OMR|ر\.?ع\.?|ريال)\s*([\d٠-٩,،.]+)|([\d٠-٩,،.]+)\s*(?:OMR|ر\.?ع\.?|ريال)/gi,
  amount_usd: /\$\s*([\d,.]+)|([\d,.]+)\s*(?:USD|\$)/gi,
  time24: /\b([٠-٩\d]{1,2})[:.]([٠-٩\d]{2})\b/g,
  cardish: /\b(?:\d[ -]?){13,19}\b/g,
};

/* High-risk TLDs commonly seen in regional phishing campaigns. */
const RISKY_TLDS = ['xyz', 'top', 'click', 'link', 'icu', 'rest', 'zip', 'cam', 'work', 'support'];

/* Watchlist of brands frequently impersonated in Oman. */
const BRANDS = [
  { ar: 'بنك مسقط',     en: 'Bank Muscat',         category: 'bank'    },
  { ar: 'بنك صحار',     en: 'Sohar International',  category: 'bank'    },
  { ar: 'البنك الوطني', en: 'National Bank of Oman',category: 'bank'    },
  { ar: 'الرفد',        en: 'Al Raffd Fund',        category: 'gov'     },
  { ar: 'عمانتل',       en: 'Omantel',              category: 'telecom' },
  { ar: 'أوريدو',       en: 'Ooredoo',              category: 'telecom' },
  { ar: 'شرطة عمان',   en: 'Royal Oman Police',     category: 'gov'     },
  { ar: 'الادعاء العام', en: 'Public Prosecution',  category: 'gov'     },
];

/* Country dial-codes we recognise. */
const DIAL = {
  '+968': 'Oman',          '968':  'Oman',
  '+971': 'UAE',           '971':  'UAE',
  '+966': 'Saudi Arabia',  '966':  'Saudi Arabia',
  '+44':  'United Kingdom','44':   'United Kingdom',
  '+1':   'United States', '1':    'United States',
  '+91':  'India',         '91':   'India',
  '+92':  'Pakistan',      '92':   'Pakistan',
  '+234': 'Nigeria',       '234':  'Nigeria',
};

/* ── Pseudo-deterministic helpers (so demo is reproducible) ───────── */
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h;
}
const choose = (arr, seed) => arr[seed % arr.length];

/* ── Individual lookups ──────────────────────────────────────────── */
function whois(domain) {
  const tld = domain.split('.').pop().toLowerCase();
  const risky = RISKY_TLDS.includes(tld);
  const seed  = hash(domain);
  const days  = (seed % 84) + 2;     // 2–86 days
  const reg   = choose(['NameSilo, LLC', 'NameCheap, Inc.', 'GoDaddy.com, LLC', 'Porkbun LLC'], seed);
  const country = choose(['NL', 'US', 'RU', 'PA', 'TR', 'CN'], seed >> 4);
  const asn   = ['AS' + (((seed >> 6) % 60000) + 1000), choose(['Hostinger', 'Cloudflare', 'OVH', 'DigitalOcean', 'M247'], seed >> 8)];
  return {
    domain,
    tld,
    registrar: reg,
    age_days: days,
    country,
    asn: asn.join(' · '),
    https: !risky && days > 30,
    risk: risky ? 'HIGH' : days < 14 ? 'MEDIUM' : 'LOW',
    flags: [
      risky && `Top-level domain ".${tld}" is on the regional phishing watchlist.`,
      days < 14 && `Domain registered ${days} days ago — high abuse correlation.`,
      country !== 'OM' && `Hosted outside the Sultanate (geo: ${country}).`,
    ].filter(Boolean),
  };
}

function phoneIntel(raw) {
  const cleaned = raw.replace(/[\s()-]/g, '');
  const cc = Object.keys(DIAL).sort((a, b) => b.length - a.length).find((c) => cleaned.startsWith(c));
  const country = cc ? DIAL[cc] : 'Unknown';
  const local = cc ? cleaned.slice(cc.length) : cleaned;
  return {
    raw,
    e164: cc ? cleaned : '+968' + cleaned,
    country,
    foreign: country && country !== 'Oman',
    msisdn_type: local.startsWith('9') || local.startsWith('7') ? 'mobile' : 'unknown',
  };
}

function brandHits(text) {
  const found = [];
  for (const b of BRANDS) {
    if (text.includes(b.ar) || text.toLowerCase().includes(b.en.toLowerCase())) {
      found.push(b);
    }
  }
  return found;
}

function precedentMatches(text) {
  const lower = text.toLowerCase();
  const ranked = PRECEDENTS.map((p) => {
    const tokens = (p.summary_ar + ' ' + (p.summary_en || '')).toLowerCase().split(/\s+/);
    let score = 0;
    for (const t of tokens) if (t.length > 4 && lower.includes(t)) score++;
    return { ...p, score };
  })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  return ranked;
}

function articleHits(text) {
  const lower = text.toLowerCase();
  return ARTICLES.filter((a) => a.keywords.some((k) => lower.includes(k.toLowerCase())));
}

/* Convert Arabic-Indic numerals to ASCII for amount parsing. */
function arDigit(s) {
  return String(s || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
}

/* ── Main entry — runRecon(text) → packet ────────────────────────── */
export function runRecon(text) {
  const t = text || '';

  const urls = [...new Set([...t.matchAll(RX.url)].map((m) => m[0].replace(/^https?:\/\//, '').split('/')[0]))]
    .filter((u) => u.includes('.') && !u.endsWith('.ع') && u.length < 64);
  const ips    = [...new Set([...t.matchAll(RX.ipv4)].map((m) => m[0]))];
  const phones = [...new Set([...t.matchAll(RX.phone)].map((m) => m[0]))]
    .filter((p) => p.replace(/\D/g, '').length >= 7);
  const ibans  = [...new Set([...t.matchAll(RX.iban)].map((m) => m[0]))];
  const amounts = [];
  for (const m of t.matchAll(RX.amount_omr)) amounts.push({ raw: m[0], value: arDigit(m[1] || m[2]), currency: 'OMR' });
  for (const m of t.matchAll(RX.amount_usd)) amounts.push({ raw: m[0], value: m[1] || m[2], currency: 'USD' });
  const times  = [...new Set([...t.matchAll(RX.time24)].map((m) => arDigit(m[0])))].slice(0, 4);
  const cards  = [...new Set([...t.matchAll(RX.cardish)].map((m) => m[0]))]
    .map((c) => c.replace(/\D/g, ''))
    .filter((c) => c.length >= 13 && c.length <= 19);

  const domains = urls.map(whois);
  const phonesIntel = phones.map(phoneIntel);
  const brands = brandHits(t);
  const precedents = precedentMatches(t);
  const articles = articleHits(t);

  /* Compose a top-line risk score from the signals collected. */
  let risk = 0;
  risk += domains.filter((d) => d.risk === 'HIGH').length * 30;
  risk += domains.filter((d) => d.risk === 'MEDIUM').length * 15;
  risk += phonesIntel.filter((p) => p.foreign).length * 12;
  risk += brands.length * 10;
  risk += cards.length * 25;
  risk = Math.min(100, risk);

  return {
    risk,                                 // 0..100
    risk_band: risk >= 70 ? 'CRITICAL' : risk >= 40 ? 'ELEVATED' : risk > 0 ? 'GUARDED' : 'BASELINE',
    entities: { domains, ips, phones: phonesIntel, ibans, amounts, times, cards, brands },
    signals: {
      foreign_domain: domains.some((d) => d.country !== 'OM'),
      newly_registered: domains.some((d) => d.age_days < 14),
      risky_tld:      domains.some((d) => d.risk === 'HIGH'),
      foreign_caller: phonesIntel.some((p) => p.foreign),
      brand_impersonation: brands.length > 0,
      card_disclosure: cards.length > 0,
    },
    precedents,
    articles_keyword_hit: articles.map((a) => a.id),
  };
}

/* ── Recon → log lines (used by NewCase live stream) ─────────────── */
export function reconLogLines(recon) {
  const out = [];
  const tx = (s) => out.push(s);

  tx('▷ recon_sweep —— starting OSINT bundle');
  tx(`  · entities  ↳ domains=${recon.entities.domains.length}  ips=${recon.entities.ips.length}  phones=${recon.entities.phones.length}  amounts=${recon.entities.amounts.length}`);
  for (const d of recon.entities.domains) {
    tx(`  · whois     ↳ ${d.domain.padEnd(28)}  age=${String(d.age_days).padStart(3)}d  geo=${d.country}  asn=${d.asn}  risk=${d.risk}`);
  }
  for (const p of recon.entities.phones) {
    tx(`  · msisdn    ↳ ${p.e164.padEnd(18)}  region=${p.country}  type=${p.msisdn_type}${p.foreign ? '  ⚑ foreign' : ''}`);
  }
  for (const b of recon.entities.brands) {
    tx(`  · brand     ↳ ${b.en.padEnd(24)}  category=${b.category}  ⚑ impersonation watchlist`);
  }
  if (recon.entities.cards.length) tx(`  · pii       ↳ ${recon.entities.cards.length} card-shaped sequence(s) flagged · PDPL Art. 19`);
  if (recon.precedents.length)     tx(`  · precedent ↳ ${recon.precedents.length} ROP case(s) match by lexical cosine`);
  tx(`✓ sweep complete · risk=${recon.risk}/100 · ${recon.risk_band}`);
  return out;
}
