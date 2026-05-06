/**
 * ZenMux — OpenAI-compatible router. JSON-mode chat completion.
 * Default model: anthropic/claude-sonnet-4.5
 *
 * Workflow:
 *   1. UI calls runRecon(text) locally → structured OSINT packet.
 *   2. UI calls analyzeIncident(text, recon) here.
 *   3. We embed both the legal corpus AND the recon packet into the system
 *      prompt so the LLM cites concrete entities and the correct decree
 *      articles by ID, in BOTH English and Arabic, regardless of the
 *      input language.
 *
 * SECURITY: VITE_* keys ship to the client. Demo only — proxy in production.
 */
import { ARTICLES, DECREES, PRECEDENTS } from '../data/decree.js';

const KEY  = import.meta.env.VITE_ZENMUX_API_KEY;
const BASE = import.meta.env.VITE_ZENMUX_BASE_URL || 'https://zenmux.ai/api/v1';
const MODEL = import.meta.env.VITE_ZENMUX_MODEL || 'anthropic/claude-sonnet-4.5';

const corpus = `
LEGAL CORPUS — Sultanate of Oman (cite by article ID exactly as stored)
${DECREES.map((d) => `· ${d.short} — ${d.title_en} (${d.title_ar})`).join('\n')}

ARTICLES (use ONLY these IDs — do not invent):
${ARTICLES.map((a) => (
  `- [${a.decree_id} · Art. ${a.id}] ${a.title_en} / ${a.title_ar}\n` +
  `  EN: ${a.text_en}\n` +
  `  AR: ${a.text_ar}\n` +
  `  Penalty EN: ${a.penalty_en}\n` +
  `  Penalty AR: ${a.penalty_ar}`
)).join('\n')}

PRECEDENT INDEX (cite ref exactly):
${PRECEDENTS.map((p) => `· ${p.ref} (Art. ${p.article_id}) — EN: ${p.summary_en} → ${p.outcome_en} | AR: ${p.summary_ar} ← ${p.outcome_ar}`).join('\n')}
`;

const SYSTEM_BASE = `You are a senior digital-forensics legal analyst attached to the Royal Oman Police, Cybercrime Division. You receive an investigator's free-form statement (Arabic, English, or mixed) and a machine-generated OSINT recon packet. You produce a precise, sober, BILINGUAL verdict citing the correct Royal Decree articles by ID.

INPUT LANGUAGE INDEPENDENCE
- The investigator may write in Arabic, English, or both. You MUST always return BOTH languages for every translatable field, regardless of input language.
- Arabic output must be formal Modern Standard Arabic (فصحى) of judicial register — no colloquialisms, no transliterations of English words when an Arabic legal term exists. Use the precise legal vocabulary used in the LEGAL CORPUS Arabic article texts (e.g. "الاحتيال الإلكتروني", "انتحال الهوية الإلكترونية", "الابتزاز الإلكتروني", "حماية البيانات الشخصية").
- English output must be clean administrative English of the same register.

HARD RULES
1. Never invent article IDs. Use ONLY the IDs that appear in LEGAL CORPUS.
2. Cite ONE primary article and up to TWO supporting articles, drawing from any of the four decrees as appropriate.
3. The OSINT packet is ground truth — reference its concrete entities (domain X, phone Y, brand Z, amount W) by name in the rationale, in BOTH languages.
4. Tone: precise, factual, no opinions, no emoji, no markdown.
5. Return JSON only, exactly matching the schema below.

OUTPUT SCHEMA (every translatable field MUST contain BOTH _en and _ar):
{
  "classification_en": string,                       // 3–6 word charge label
  "classification_ar": string,                       // judicial Arabic equivalent
  "confidence": number,                              // 0..1
  "summary_en": string,                              // 1–2 sentence factual recap
  "summary_ar": string,                              // 1–2 sentence factual recap (MSA)
  "articles": [
    {
      "id":           string,                        // exactly as stored: "12", "PDPL-19", "17 bis", etc.
      "decree_id":    string,                        // e.g. "RD-12-2011"
      "rationale_en": string,                        // 1–2 sentences citing OSINT entities
      "rationale_ar": string,                        // same content, judicial Arabic
      "primary":      boolean
    }
  ],
  "investigation_steps": [
    {
      "en":   string,
      "ar":   string,
      "kind": "evidence"|"legal"|"coordination"|"protection"|"forensics"
    }
  ],
  "evidence_to_collect": [ { "en": string, "ar": string } ],
  "similar_cases":       [ { "ref": string, "en": string, "ar": string } ],
  "recommendation": {
    "based_on_ref":        string,                  // ref of the closest precedent
    "approach_en":         string,                  // 1–2 sentences — mirror the precedent's playbook
    "approach_ar":         string,                  // judicial Arabic
    "mirror_en":           [ string, ... ],         // 3–5 concrete tactical mirrors (verbs)
    "mirror_ar":           [ string, ... ],
    "expected_outcome_en": string,                   // realistic forecast (judicial register)
    "expected_outcome_ar": string,
    "caveats_en":          [ string, ... ],         // 1–3 divergences from the precedent
    "caveats_ar":          [ string, ... ]
  },
  "next_referral_en":    string,                     // e.g. "Public Prosecution · Cybercrime Section"
  "next_referral_ar":    string,                     // e.g. "الادعاء العام · قسم الجرائم الإلكترونية"
  "risk_factors":        [ { "en": string, "ar": string } ]
}

CONSTRAINTS
- 4 to 6 investigation_steps.
- 4 to 8 evidence_to_collect items.
- 1 to 2 similar_cases (only refs that exist in PRECEDENT INDEX).
- recommendation.based_on_ref MUST be one of the similar_cases refs.
- recommendation.mirror_en/ar: 3–5 short imperative phrases ("Freeze the receiving account…", "Coordinate with CERT…"). Match the precedent's actual playbook — not generic advice.
- 2 to 5 risk_factors.
- Every "_ar" field must be present and non-empty. If a name is intrinsically Latin (a domain, a phone number), keep it Latin inside the Arabic sentence and let the rest of the sentence flow in Arabic — do not transliterate domains.
${corpus}`;

/* Soft-degrade reasons: when the upstream router can't serve a real
 * completion (no key, no credit, rate-limited, auth refused) we fall back
 * to the local mock and tag the verdict so the UI can show a soft banner
 * instead of erroring the investigator out of the workflow. */
const SOFT_FAIL_STATUS = new Set([401, 402, 403, 429]);

function softDegrade(description, recon, reason) {
  // eslint-disable-next-line no-console
  console.warn('[zenmux] soft-degrading to local mock:', reason);
  return mock(description, recon).then((m) => ({
    ...m,
    degraded: true,
    degraded_reason_en: reason.en,
    degraded_reason_ar: reason.ar,
  }));
}

export async function analyzeIncident(description, recon, { signal } = {}) {
  if (!KEY) {
    return softDegrade(description, recon, {
      en: 'Demo mode — no ZenMux API key configured.',
      ar: 'وضع تجريبي — لم يُهيَّأ مفتاح ZenMux.',
    });
  }

  const userMessage =
    `INVESTIGATOR STATEMENT (verbatim — may be Arabic, English, or mixed):\n"""\n${description}\n"""\n\n` +
    `OSINT RECON PACKET (machine-generated, treat as fact):\n` +
    JSON.stringify(recon, null, 2) +
    `\n\nReturn JSON only, with EVERY translatable field provided in BOTH English and Arabic.`;

  let res;
  try {
    res = await fetch(`${BASE}/chat/completions`, {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.2,
        max_tokens: 4096,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_BASE },
          { role: 'user',   content: userMessage  },
        ],
      }),
    });
  } catch (e) {
    if (e?.name === 'AbortError') throw e;
    return softDegrade(description, recon, {
      en: `Network unreachable — ${e.message || 'fetch failed'}.`,
      ar: 'تعذّر الوصول إلى الشبكة — انتقل إلى التحليل المحليّ.',
    });
  }

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    if (SOFT_FAIL_STATUS.has(res.status)) {
      const map = {
        401: { en: 'ZenMux 401 — API key rejected.',                ar: 'ZenMux 401 — رُفض مفتاح الواجهة.' },
        402: { en: 'ZenMux 402 — credit required for this model.',   ar: 'ZenMux 402 — يلزم رصيد لتشغيل النموذج.' },
        403: { en: 'ZenMux 403 — model access forbidden.',            ar: 'ZenMux 403 — لا يُسمح باستخدام هذا النموذج.' },
        429: { en: 'ZenMux 429 — rate limit reached, retry shortly.', ar: 'ZenMux 429 — بلغ الحدّ الأعلى، أعد المحاولة لاحقًا.' },
      };
      return softDegrade(description, recon, map[res.status]);
    }
    throw new Error(`ZenMux ${res.status}: ${text.slice(0, 240)}`);
  }
  const data = await res.json();
  const raw  = data?.choices?.[0]?.message?.content;
  if (!raw) throw new Error('Empty completion');

  let parsed;
  try { parsed = JSON.parse(raw); }
  catch {
    const m = raw.match(/\{[\s\S]*\}/);
    if (!m) throw new Error('Non-JSON completion');
    parsed = JSON.parse(m[0]);
  }
  return normalize(parsed);
}

function normalize(p) {
  const pairArr = (arr, max) =>
    Array.isArray(arr) ? arr.slice(0, max).map((x) => {
      if (typeof x === 'string') return { en: x, ar: x };
      return { en: x.en || x.text || '', ar: x.ar || x.en || '' };
    }) : [];

  return {
    classification_en: p.classification_en || 'Unclassified',
    classification_ar: p.classification_ar || 'غير مصنف',
    confidence: Math.max(0, Math.min(1, Number(p.confidence) || 0)),
    summary_en: p.summary_en || '',
    summary_ar: p.summary_ar || '',
    articles: Array.isArray(p.articles) ? p.articles.slice(0, 4).map((a) => ({
      id:            a.id,
      decree_id:     a.decree_id,
      primary:       Boolean(a.primary),
      rationale_en:  a.rationale_en || '',
      rationale_ar:  a.rationale_ar || a.rationale_en || '',
    })) : [],
    investigation_steps: Array.isArray(p.investigation_steps)
      ? p.investigation_steps.slice(0, 7).map((s) => ({
          en:   s.en || '',
          ar:   s.ar || s.en || '',
          kind: s.kind || 'procedure',
        }))
      : [],
    evidence_to_collect: pairArr(p.evidence_to_collect, 10),
    similar_cases: Array.isArray(p.similar_cases)
      ? p.similar_cases.slice(0, 3).map((c) => ({
          ref: c.ref || '',
          en:  c.en || '',
          ar:  c.ar || c.en || '',
        }))
      : [],
    recommendation: normalizeRecommendation(p.recommendation, p.similar_cases),
    next_referral_en: p.next_referral_en || p.next_referral || 'Public Prosecution · Cybercrime Section',
    next_referral_ar: p.next_referral_ar || 'الادعاء العام · قسم الجرائم الإلكترونية',
    risk_factors: pairArr(p.risk_factors, 6),
  };
}

function normalizeRecommendation(r, similar) {
  const arrify = (v) => Array.isArray(v) ? v.filter(Boolean).map(String) : [];
  const fallbackRef = Array.isArray(similar) && similar[0]?.ref ? similar[0].ref : '';
  if (!r || typeof r !== 'object') {
    return {
      based_on_ref: fallbackRef,
      approach_en: '', approach_ar: '',
      mirror_en: [],   mirror_ar: [],
      expected_outcome_en: '', expected_outcome_ar: '',
      caveats_en: [],  caveats_ar: [],
    };
  }
  return {
    based_on_ref:        r.based_on_ref || fallbackRef,
    approach_en:         r.approach_en || '',
    approach_ar:         r.approach_ar || r.approach_en || '',
    mirror_en:           arrify(r.mirror_en).slice(0, 6),
    mirror_ar:           arrify(r.mirror_ar).slice(0, 6),
    expected_outcome_en: r.expected_outcome_en || '',
    expected_outcome_ar: r.expected_outcome_ar || r.expected_outcome_en || '',
    caveats_en:          arrify(r.caveats_en).slice(0, 4),
    caveats_ar:          arrify(r.caveats_ar).slice(0, 4),
  };
}

/* Local fallback (no key). */
function mock(_, recon) {
  const dom = recon?.entities?.domains?.[0]?.domain;
  return Promise.resolve({
    classification_en: 'Electronic fraud via phishing',
    classification_ar: 'احتيال إلكتروني عبر التصيّد',
    confidence: 0.91,
    summary_en: `The complainant received a smishing message impersonating a financial institution. Credentials were captured via the deceptive domain ${dom || 'redacted'}; an unauthorised transfer followed.`,
    summary_ar: `استلم المُبلِّغ رسالة تصيّد تنتحل صفة مؤسسة مالية، وأُخذت بياناته المصرفية عبر النطاق الاحتيالي ${dom || 'محجوب'}، ثم جرى تحويل غير مشروع من حسابه.`,
    articles: [
      { id: '12', decree_id: 'RD-12-2011', primary: true,
        rationale_en: `The use of a deceptive domain to obtain banking credentials and trigger an unauthorised transfer falls squarely under Art. 12 of RD 12/2011.`,
        rationale_ar: `استخدام نطاق احتيالي للاستيلاء على البيانات المصرفية وتنفيذ تحويل غير مشروع ينطبق صراحةً على المادة 12 من المرسوم السلطاني 12/2011.` },
      { id: '16', decree_id: 'RD-12-2011', primary: false,
        rationale_en: 'Imitating the brand of a regulated financial institution constitutes online identity impersonation under Art. 16.',
        rationale_ar: 'انتحال هوية مؤسسة مالية مرخّصة عبر الإنترنت يندرج تحت المادة 16 الخاصة بانتحال الهوية الإلكترونية.' },
      { id: 'PDPL-19', decree_id: 'RD-6-2022', primary: false,
        rationale_en: 'Capture and processing of card and authentication data without lawful basis violates Art. 19 of the Personal Data Protection Law.',
        rationale_ar: 'جمع ومعالجة بيانات البطاقة والمصادقة دون أساس قانوني يخالف المادة 19 من قانون حماية البيانات الشخصية.' },
    ],
    investigation_steps: [
      { en: 'Preserve the original message, headers, and a verified screenshot under chain of custody.',
        ar: 'حفظ الرسالة الأصلية وترويستها ولقطة شاشة موثّقة ضمن سلسلة الحيازة.', kind: 'evidence' },
      { en: 'Coordinate with CERT Oman for an IP/ASN trace of the deceptive domain.',
        ar: 'التنسيق مع مركز الاستجابة للطوارئ السيبرانية «سيرت عمان» لتتبع عنوان IP وشبكة ASN للنطاق الاحتيالي.', kind: 'coordination' },
      { en: 'Request the beneficiary bank to freeze the receiving account and reverse the wire.',
        ar: 'مخاطبة البنك المستفيد لتجميد الحساب الوسيط وعكس عملية التحويل.', kind: 'coordination' },
      { en: 'Conduct browser memory and SMS app forensics on the complainant\'s handset.',
        ar: 'إجراء فحص جنائي لذاكرة المتصفح وتطبيق الرسائل النصية على جهاز المُبلِّغ.', kind: 'forensics' },
      { en: 'Draft a referral memorandum to Public Prosecution citing Art. 12 (primary) and Arts. 16, PDPL-19 (supporting).',
        ar: 'إعداد مذكرة إحالة إلى الادعاء العام تستند إلى المادة 12 (أصلية) والمادتين 16 و PDPL-19 (مساندتان).', kind: 'legal' },
    ],
    evidence_to_collect: [
      { en: 'Original SMS / message and full headers',                   ar: 'الرسالة النصية الأصلية وترويستها الكاملة' },
      { en: 'Bank statement showing the unauthorised transfer',          ar: 'كشف حساب بنكي يُظهر التحويل غير المشروع' },
      { en: 'WHOIS and DNS history for the deceptive domain',            ar: 'بيانات WHOIS وسجل DNS التاريخي للنطاق الاحتيالي' },
      { en: 'CERT Oman incident reference',                              ar: 'الرقم المرجعي لحادثة سيرت عمان' },
      { en: 'Handset image (logical, where consented)',                  ar: 'نسخة جنائية منطقية لجهاز المُبلِّغ بموافقته' },
    ],
    similar_cases: [
      { ref: 'ROP-2024-0114',
        en: 'Same Bank Muscat smishing pattern with foreign-ASN domain.',
        ar: 'نمط تصيّد مشابه باسم بنك مسقط من خلال نطاق بشبكة ASN أجنبية.' },
      { ref: 'ROP-2024-0297',
        en: 'Brand impersonation of a financial institution with advance-fee fraud.',
        ar: 'انتحال هوية مؤسسة مالية مع احتيال «الرسوم المقدّمة».' },
    ],
    recommendation: {
      based_on_ref: 'ROP-2024-0114',
      approach_en: 'Mirror the playbook used in ROP-2024-0114: lock the money trail within the first banking cycle, escalate the deceptive domain to CERT Oman for sinkholing, and refer to Public Prosecution citing Art. 12 as primary with Art. 16 and PDPL-19 in support.',
      approach_ar: 'اتّباع النهج ذاته المعتمد في القضية ROP-2024-0114: إغلاق مسار المبالغ خلال دورة المقاصّة المصرفيّة الأولى، ثم رفع النطاق الاحتيالي إلى «سيرت عمان» لتفعيل أسلوب الإغراق، والإحالة إلى الادّعاء العام بالاستناد إلى المادّة 12 أصليّة والمادّتين 16 و PDPL-19 مساندتين.',
      mirror_en: [
        'Freeze the receiving account within 24 hours via the beneficiary bank.',
        'Open a CERT Oman ticket for IP/ASN trace and request domain takedown.',
        'Preserve message headers and phone artefacts under chain of custody.',
        'File the prosecution memorandum citing Art. 12 as the primary charge.',
      ],
      mirror_ar: [
        'تجميد الحساب المستفيد خلال 24 ساعة عبر البنك المعني.',
        'فتح بلاغ لدى «سيرت عمان» لتتبّع عنوان IP وشبكة ASN وطلب إسقاط النطاق.',
        'حفظ ترويسات الرسائل وإثباتات الجهاز ضمن سلسلة الحيازة.',
        'إيداع مذكّرة الإحالة لدى الادّعاء العام باستناد أصليّ إلى المادّة 12.',
      ],
      expected_outcome_en: 'Following ROP-2024-0114, recovery of approximately 60–80% of the transferred funds is realistic if the beneficiary bank acts within the first cycle, with a custodial conviction range of 1–3 years upon prosecution.',
      expected_outcome_ar: 'استنادًا إلى ROP-2024-0114، يُتوقّع استرداد ما يقارب 60–80% من المبالغ المحوّلة حال تدخّل البنك المستفيد خلال الدورة الأولى، مع عقوبة سالبة للحريّة تتراوح بين سنة وثلاث سنوات عند إحالة الدعوى.',
      caveats_en: [
        'If the receiving account is hosted abroad, recovery odds drop — escalate to MLA / FIU early.',
        'PDPL-19 only applies if card or authentication data was actually exfiltrated.',
      ],
      caveats_ar: [
        'إذا كان الحساب المستفيد خارجيًا، تتراجع فرص الاسترداد — تُحال القضيّة إلى دائرة التعاون الدوليّ ووحدة التحرّيات الماليّة فورًا.',
        'لا تسري المادّة PDPL-19 إلّا إذا ثبت الاستيلاء الفعليُ على بيانات البطاقة أو المصادقة.',
      ],
    },
    next_referral_en: 'Public Prosecution · Cybercrime Section',
    next_referral_ar: 'الادعاء العام · قسم الجرائم الإلكترونية',
    risk_factors: [
      { en: `Domain ${dom || 'unknown'} on the high-risk TLD watchlist.`,
        ar: `النطاق ${dom || 'غير معلوم'} ضمن قائمة الامتدادات عالية الخطورة.` },
      { en: 'Impersonation of a regulated financial brand.',
        ar: 'انتحال هوية مؤسسة مالية خاضعة للرقابة.' },
      { en: 'Card-shaped numeric sequence appears in the statement (PDPL).',
        ar: 'تسلسل رقمي يشبه بطاقة مصرفية في الإفادة (وفق قانون حماية البيانات الشخصية).' },
    ],
  });
}

/* ── Predictive briefing ─────────────────────────────────────────────
 * Generates a 3-paragraph intelligence narrative for a single
 * governorate's 7-day forecast. Used by the Forecast page.
 *
 * Falls back to a deterministic local briefing if no key / soft fail.
 */
const FORECAST_SYSTEM = `You are a senior intelligence analyst at the Royal Oman Police Cybercrime Division. You produce sober, judicial-register briefings on cyber-crime risk forecasts at the GOVERNORATE level inside the Sultanate of Oman.

OUTPUT — JSON ONLY, exactly:
{
  "headline_en": string,                  // ≤ 12 words
  "headline_ar": string,                  // ≤ 12 words, formal MSA
  "narrative_en": string,                 // 3 short paragraphs separated by \\n\\n
  "narrative_ar": string,                 // 3 short paragraphs separated by \\n\\n
  "preventive_actions": [
    { "en": string, "ar": string }        // 4–6 concrete prevention steps
  ],
  "watch_items": [
    { "en": string, "ar": string }        // 3–5 specific things to monitor over the next 7 days
  ],
  "caveats": [
    { "en": string, "ar": string }        // 2–3 honest limitations of the forecast
  ]
}

HARD RULES
1. Never invent statutes; the article ID will be supplied to you, cite it as given.
2. Refer to entities (CERT advisories, domains) by their exact strings.
3. No emoji, no markdown, no opinions. Factual register only.
4. Both _en and _ar are mandatory for every translatable field.
5. Arabic must be Modern Standard Arabic of judicial register.`;

export async function predictRegion(forecast, { signal } = {}) {
  const userMessage = JSON.stringify({
    governorate_en: forecast.name_en,
    governorate_ar: forecast.name_ar,
    risk_score:     forecast.risk,
    confidence:     forecast.confidence,
    window_days:    7,
    predicted_crime_en: forecast.top.en,
    predicted_crime_ar: forecast.top.ar,
    cite_article: { id: forecast.article.id, decree_id: forecast.article.decree_id },
    drivers:        forecast.drivers_full,
    cert_pulses:    forecast.pulses.map((p) => ({ id: p.id, en: p.en, ar: p.ar })),
    active_domains: forecast.domains.map((d) => d.domain),
    historical_90d: forecast.historical.total,
    population:     forecast.population,
  }, null, 2);

  if (!KEY) return mockBriefing(forecast, { en: 'Demo mode — no ZenMux API key.', ar: 'وضع تجريبي — لا يوجد مفتاح.' });

  let res;
  try {
    res = await fetch(`${BASE}/chat/completions`, {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.3,
        max_tokens: 2200,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: FORECAST_SYSTEM },
          { role: 'user',   content: `FORECAST INPUT:\n${userMessage}\n\nReturn the JSON briefing only.` },
        ],
      }),
    });
  } catch (e) {
    if (e?.name === 'AbortError') throw e;
    return mockBriefing(forecast, { en: `Network unreachable — ${e.message}`, ar: 'تعذّر الوصول إلى الشبكة.' });
  }

  if (!res.ok) {
    if (SOFT_FAIL_STATUS.has(res.status)) {
      const map = {
        401: { en: 'ZenMux 401 — key rejected.',                      ar: 'ZenMux 401 — رُفض المفتاح.' },
        402: { en: 'ZenMux 402 — credit required.',                    ar: 'ZenMux 402 — يلزم رصيد.' },
        403: { en: 'ZenMux 403 — model access forbidden.',              ar: 'ZenMux 403 — لا يُسمح بالنموذج.' },
        429: { en: 'ZenMux 429 — rate limited.',                        ar: 'ZenMux 429 — تجاوز الحدّ.' },
      };
      return mockBriefing(forecast, map[res.status]);
    }
    throw new Error(`ZenMux ${res.status}`);
  }
  const data = await res.json();
  const raw  = data?.choices?.[0]?.message?.content;
  if (!raw) return mockBriefing(forecast, { en: 'Empty completion.', ar: 'استجابة فارغة.' });
  let parsed;
  try { parsed = JSON.parse(raw); }
  catch {
    const m = raw.match(/\{[\s\S]*\}/);
    parsed = m ? JSON.parse(m[0]) : null;
  }
  if (!parsed) return mockBriefing(forecast, { en: 'Non-JSON completion.', ar: 'استجابة غير قابلة للقراءة.' });
  return normalizeBriefing(parsed);
}

function normalizeBriefing(p) {
  const pair = (x) => (typeof x === 'string'
    ? { en: x, ar: x }
    : { en: x?.en || '', ar: x?.ar || x?.en || '' });
  const arr = (v, n) => Array.isArray(v) ? v.slice(0, n).map(pair) : [];
  return {
    headline_en:  p.headline_en  || '',
    headline_ar:  p.headline_ar  || p.headline_en || '',
    narrative_en: p.narrative_en || '',
    narrative_ar: p.narrative_ar || p.narrative_en || '',
    preventive_actions: arr(p.preventive_actions, 6),
    watch_items:        arr(p.watch_items, 5),
    caveats:            arr(p.caveats, 3),
    degraded: false,
  };
}

function mockBriefing(f, reason) {
  const pulse = f.pulses[0];
  const dom   = f.domains[0]?.domain;
  const dec   = f.article.decree_id.replace(/^RD-/, 'RD ').replace(/-/g, '/');
  return Promise.resolve({
    headline_en: `${f.name_en}: ${f.top.en} risk elevated for the next seven days.`,
    headline_ar: `${f.name_ar}: ارتفاع مخاطر ${f.top.ar} خلال السبعة أيّام القادمة.`,
    narrative_en:
      `The forecast assigns a ${f.risk}-of-100 risk score to ${f.name_en} for the seven-day window beginning ${f.window_start.toDateString()}. The dominant predicted offence is ${f.top.en}, addressable under ${dec} Article ${f.article.id}. Confidence is ${(f.confidence * 100).toFixed(0)} percent.\n\n` +
      `Three drivers carry the score: ${f.drivers.map((d) => d.en.toLowerCase()).join('; ')}. ` +
      (pulse ? `An active CERT-Oman advisory (${pulse.id}) is the strongest pulse signal, having flagged ${pulse.en.toLowerCase()}. ` : '') +
      (dom   ? `The deceptive domain "${dom}" remains live and continues to harvest credentials. ` : '') +
      `Historic 90-day intake for the governorate stands at ${f.historical.total} cases.\n\n` +
      `The recommended posture is anticipatory: pre-position outreach to the affected demographic, harden referral channels with the targeted financial institutions, and brief patrol officers on the indicators of compromise listed below. The window closes ${f.window_end.toDateString()} and should be re-scored every 24 hours.`,
    narrative_ar:
      `يُقدِّر النموذج درجة خطر تساوي ${f.risk} من 100 لمحافظة ${f.name_ar} خلال نافذة سبعة أيّام تبدأ ${f.window_start.toLocaleDateString('ar-OM')}. الجريمة المتوقّع هيمنتها هي ${f.top.ar}، وتُعالَج بموجب ${dec} المادة ${f.article.id}، وثقة التنبؤ ${(f.confidence * 100).toFixed(0)}٪.\n\n` +
      `يقوم التقدير على ثلاثة محرّكات رئيسية: ${f.drivers.map((d) => d.ar).join('، ')}. ` +
      (pulse ? `أبرز إشارة فعّالة هي تحذير سيرت عُمان (${pulse.id}): ${pulse.ar}. ` : '') +
      (dom   ? `لا يزال النطاق الاحتيالي «${dom}» نشطًا ويواصل جمع البيانات. ` : '') +
      `بلغت قضايا التسعين يومًا في المحافظة ${f.historical.total} قضيّة.\n\n` +
      `الوضعية الموصى بها استباقيّة: التواصل المسبق مع الفئة المستهدَفة، وتعزيز قنوات الإحالة مع المؤسسات المالية المعنيّة، وإطلاع دوريّات الميدان على مؤشّرات الاختراق المُدرجة أدناه. تنتهي النافذة في ${f.window_end.toLocaleDateString('ar-OM')} ويُعاد التقدير كلّ 24 ساعة.`,
    preventive_actions: [
      { en: 'Issue an SMS public service alert via the eROP channel within the governorate.',
        ar: 'إصدار تنبيه عام عبر تطبيق شرطة عُمان لسكّان المحافظة.' },
      { en: 'Brief Bank Muscat / NBO fraud-line operators on the active deceptive domain set.',
        ar: 'إحاطة موظّفي خطّ الاحتيال في بنك مسقط والوطني العماني بمجموعة النطاقات النشطة.' },
      { en: 'Pre-position a referral channel with CERT-Oman for accelerated takedown requests.',
        ar: 'تجهيز قناة إحالة مع سيرت عُمان لتسريع طلبات الإسقاط.' },
      { en: 'Coordinate with telecom operators to block the smishing sender numbers.',
        ar: 'التنسيق مع شركات الاتصال لحجب أرقام إرسال رسائل التصيّد.' },
    ],
    watch_items: [
      { en: `New domain registrations resembling "${dom || 'targeted-brand'}" on .top, .click, .live, .xyz.`,
        ar: `تسجيلات نطاقات جديدة مشابهة لـ«${dom || 'العلامة المُستهدَفة'}» على ‎.top و‎.click و‎.live و‎.xyz.` },
      { en: 'Spike in 1444 hotline calls citing "bank update" or "postal fee" pretexts.',
        ar: 'ارتفاع مكالمات الخطّ 1444 التي تشير إلى ذرائع «تحديث البنك» أو «رسوم البريد».' },
      { en: 'Telegram channel chatter referencing leaked HR or customer databases.',
        ar: 'مناقشات على قنوات تيليجرام تشير إلى تسريب قواعد بيانات موارد بشريّة أو عملاء.' },
    ],
    caveats: [
      { en: 'Forecast quality declines for governorates with fewer than 25 historical cases.',
        ar: 'تقلّ دقّة التنبؤ في المحافظات التي تقلّ بياناتها التاريخية عن 25 قضيّة.' },
      { en: 'CERT advisories arrive irregularly — absence does not imply low risk.',
        ar: 'لا تَرِد تحذيرات سيرت بنمط منتظم — وغيابها لا يعني انخفاض الخطر.' },
      { en: reason.en, ar: reason.ar },
    ],
    degraded: true,
    degraded_reason_en: reason.en,
    degraded_reason_ar: reason.ar,
  });
}


