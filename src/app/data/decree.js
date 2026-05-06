/**
 * Legal corpus — Sultanate of Oman.
 *
 *   • RD 12 / 2011  — Cybercrime Law
 *   • RD 64 / 2008  — Electronic Transactions Law
 *   • RD  7 / 2018  — Penal Code
 *   • RD  6 / 2022  — Personal Data Protection Law (recent)
 *
 * Article texts paraphrased for prototype. Production must quote verbatim
 * from the Official Gazette.
 */

export const DECREES = [
  { id: 'RD-12-2011', short: 'RD 12 / 2011', title_en: 'Cybercrime Law',                 title_ar: 'قانون مكافحة جرائم تقنية المعلومات', year: 2011 },
  { id: 'RD-64-2008', short: 'RD 64 / 2008', title_en: 'Electronic Transactions Law',     title_ar: 'قانون المعاملات الإلكترونية',         year: 2008 },
  { id: 'RD-7-2018',  short: 'RD 7 / 2018',  title_en: 'Penal Code',                      title_ar: 'قانون الجزاء العُماني',               year: 2018 },
  { id: 'RD-6-2022',  short: 'RD 6 / 2022',  title_en: 'Personal Data Protection Law',    title_ar: 'قانون حماية البيانات الشخصية',         year: 2022 },
];

export const ARTICLES = [
  /* ── RD 12/2011 — Cybercrime Law ─────────────────────────────── */
  { id: '3',  decree_id: 'RD-12-2011',
    title_en: 'Unlawful access',
    title_ar: 'الدخول غير المشروع',
    text_en: 'Whoever intentionally and without right accesses an information system, website, or any means of information technology.',
    text_ar: 'يُعاقب كل من دخل عمدًا، بغير وجه حق، إلى موقع أو نظام معلوماتي أو وسيلة من وسائل تقنية المعلومات.',
    penalty_en: '1–6 months imprisonment + OMR 500–2,000 fine.',
    penalty_ar: 'السجن من شهر إلى ستة أشهر وغرامة من ٥٠٠ إلى ٢٠٠٠ ر.ع.',
    keywords: ['اختراق','دخول','حساب','سيرفر','نظام','كلمة سر','access','breach','login','hack'] },

  { id: '12', decree_id: 'RD-12-2011',
    title_en: 'Electronic fraud',
    title_ar: 'الاحتيال عبر تقنية المعلومات',
    text_en: 'Whoever, by means of information technology, obtains for himself or another, money or benefit, by fraudulent means or by adopting a false name or capacity.',
    text_ar: 'يُعاقب كل من توصّل، عن طريق وسيلة تقنية معلومات، إلى الاستيلاء لنفسه أو لغيره على مالٍ منقول أو منفعة أو سند، باستعمال طرق احتيالية أو اتخاذ اسم كاذب أو صفة غير صحيحة.',
    penalty_en: '1–3 years imprisonment + OMR 1,000–10,000 fine.',
    penalty_ar: 'السجن من سنة إلى ثلاث سنوات وغرامة من ١٠٠٠ إلى ١٠٠٠٠ ر.ع.',
    keywords: ['احتيال','تصيد','تصيّد','بنك','تحويل','رابط','بطاقة','مسقط','صحار','fraud','phishing','wire','transfer','scam','bank','OTP','card'] },

  { id: '14', decree_id: 'RD-12-2011',
    title_en: 'Information forgery',
    title_ar: 'التزوير المعلوماتي',
    text_en: 'Whoever forges an electronic document with intent to use or rely upon it.',
    text_ar: 'يُعاقب كل من زوّر مستندًا إلكترونيًا أو وثيقة معلوماتية رسمية أو خاصة بقصد استعمالها أو الاحتجاج بها.',
    penalty_en: '1–3 years imprisonment + OMR 1,000–3,000 fine.',
    penalty_ar: 'السجن من سنة إلى ثلاث سنوات وغرامة من ١٠٠٠ إلى ٣٠٠٠ ر.ع.',
    keywords: ['تزوير','وثيقة','محرر','مستند','forgery','forged','document','fake'] },

  { id: '16', decree_id: 'RD-12-2011',
    title_en: 'Online identity impersonation',
    title_ar: 'انتحال الشخصية الإلكترونية',
    text_en: 'Whoever impersonates another, or uses personal data belonging to another, through information technology, with intent to harm or extort.',
    text_ar: 'يُعاقب كل من انتحل شخصية الغير، أو استعمل بيانات شخصية تخصّ غيره، عبر وسيلة من وسائل تقنية المعلومات بقصد الإضرار به أو ابتزازه.',
    penalty_en: '1 month – 3 years imprisonment + OMR 1,000–3,000 fine.',
    penalty_ar: 'السجن من شهر إلى ثلاث سنوات وغرامة من ١٠٠٠ إلى ٣٠٠٠ ر.ع.',
    keywords: ['انتحال','هوية','حساب','مزيف','صفحة','تواصل','منصة','impersonation','spoof','fake account','identity'] },

  { id: '17', decree_id: 'RD-12-2011',
    title_en: 'Privacy violation',
    title_ar: 'انتهاك الحياة الخاصة',
    text_en: 'Whoever, through information technology, infringes family values or publishes images concerning a person\'s private life.',
    text_ar: 'يُعاقب كل من اعتدى، عبر وسيلة تقنية معلومات، على أي مبدأ من مبادئ القيم الأسرية أو نشر أخبارًا أو صورًا تتصل بالحياة الخاصة للأفراد.',
    penalty_en: '1 month – 1 year imprisonment + OMR 1,000–3,000 fine.',
    penalty_ar: 'السجن من شهر إلى سنة وغرامة من ١٠٠٠ إلى ٣٠٠٠ ر.ع.',
    keywords: ['تشهير','صور','تسريب','خصوصية','نشر','privacy','doxx','leak','image','photo'] },

  { id: '17 bis', decree_id: 'RD-12-2011',
    title_en: 'Cyber extortion',
    title_ar: 'الابتزاز الإلكتروني',
    text_en: 'Whoever uses information technology to threaten or extort a person to compel an act or omission, even if lawful.',
    text_ar: 'يُعاقب كل من استعمل وسيلة تقنية معلومات لتهديد شخص أو ابتزازه لحمله على القيام بفعلٍ أو الامتناع عنه، ولو كان مشروعًا.',
    penalty_en: '1–3 years imprisonment + OMR 1,000–3,000 fine.',
    penalty_ar: 'السجن من سنة إلى ثلاث سنوات وغرامة من ١٠٠٠ إلى ٣٠٠٠ ر.ع.',
    keywords: ['ابتزاز','تهديد','فضح','مبلغ','صور خاصة','extortion','blackmail','ransom','threat','pay'] },

  { id: '24', decree_id: 'RD-12-2011',
    title_en: 'Establishing a criminal website',
    title_ar: 'تأسيس موقع إجرامي',
    text_en: 'Whoever creates a website or publishes information on a network with intent to commit or facilitate a cybercrime.',
    text_ar: 'يُعاقب كل من أنشأ موقعًا أو نشر معلومات على شبكة معلوماتية بقصد ارتكاب جريمة من جرائم تقنية المعلومات أو تسهيلها.',
    penalty_en: '3–10 years imprisonment + OMR 3,000–50,000 fine.',
    penalty_ar: 'السجن من ثلاث إلى عشر سنوات وغرامة من ٣٠٠٠ إلى ٥٠٠٠٠ ر.ع.',
    keywords: ['موقع','tنظيم','criminal site','phishing kit','C2'] },

  { id: '26', decree_id: 'RD-12-2011',
    title_en: 'Electronic money laundering',
    title_ar: 'غسل الأموال إلكترونيًا',
    text_en: 'Whoever uses information technology to conceal the source of criminal proceeds, or to transfer or move them with intent to disguise their nature.',
    text_ar: 'يُعاقب كل من استعمل وسيلة تقنية معلومات في إخفاء مصدر أموال متحصّلة من جريمة، أو تحويلها أو نقلها بقصد تمويه طبيعتها.',
    penalty_en: '3–10 years imprisonment + OMR 5,000–50,000 fine.',
    penalty_ar: 'السجن من ثلاث إلى عشر سنوات وغرامة من ٥٠٠٠ إلى ٥٠٠٠٠ ر.ع.',
    keywords: ['غسل','أموال','تحويل','محفظة','crypto','laundering','wallet','USDT','BTC'] },

  /* ── RD 6/2022 — Personal Data Protection Law ─────────────── */
  { id: 'PDPL-19', decree_id: 'RD-6-2022',
    title_en: 'Unlawful processing of personal data',
    title_ar: 'المعالجة غير المشروعة للبيانات الشخصية',
    text_en: 'Whoever processes personal data without the lawful basis or explicit consent required under this Law.',
    text_ar: 'كل من يعالج بيانات شخصية بغير أساس قانوني أو موافقة صريحة وفقًا لأحكام هذا القانون.',
    penalty_en: 'Up to OMR 500,000 administrative fine; aggravated for sensitive data.',
    penalty_ar: 'غرامة إدارية حتى ٥٠٠٫٠٠٠ ر.ع. وتشدّد العقوبة في البيانات الحساسة.',
    keywords: ['بيانات شخصية','هوية مدنية','بطاقة شخصية','personal data','pii','consent','OTP','password'] },

  { id: 'PDPL-29', decree_id: 'RD-6-2022',
    title_en: 'Failure to notify a data breach',
    title_ar: 'الإخفاق في الإبلاغ عن انتهاك بيانات',
    text_en: 'Controllers must notify the authority and affected data subjects of a personal data breach without undue delay.',
    text_ar: 'يلتزم المتحكم بالإخطار الفوري للهيئة وأصحاب البيانات عن أي انتهاك للبيانات الشخصية.',
    penalty_en: 'Administrative fine; aggravated for sensitive data.',
    penalty_ar: 'غرامة إدارية وتشدّد العقوبة إذا تعلّقت بالبيانات الحساسة.',
    keywords: ['اختراق بيانات','تسرّب','breach','leak','database'] },

  /* ── RD 64/2008 — Electronic Transactions Law ─────────────── */
  { id: 'ET-26', decree_id: 'RD-64-2008',
    title_en: 'Misuse of electronic signature',
    title_ar: 'إساءة استعمال التوقيع الإلكتروني',
    text_en: 'Whoever uses an electronic signature, certificate or means thereof, belonging to another with intent to deceive.',
    text_ar: 'يُعاقب كل من استعمل توقيعًا أو شهادة إلكترونية تخصّ غيره بقصد التضليل.',
    penalty_en: 'Up to 2 years imprisonment + OMR 500–5,000 fine.',
    penalty_ar: 'السجن مدة لا تتجاوز سنتين وغرامة من ٥٠٠ إلى ٥٠٠٠ ر.ع.',
    keywords: ['توقيع','شهادة','signature','certificate','OTP'] },

  /* ── RD 7/2018 — Penal Code (cyber-enabled) ─────────────── */
  { id: 'PC-296', decree_id: 'RD-7-2018',
    title_en: 'Threats',
    title_ar: 'التهديد',
    text_en: 'Whoever threatens another with grave harm to person or property.',
    text_ar: 'كل من هدّد آخر بإيقاع أذى جسيم على نفسه أو ماله.',
    penalty_en: '6 months – 3 years imprisonment.',
    penalty_ar: 'السجن من ستة أشهر إلى ثلاث سنوات.',
    keywords: ['تهديد','تخويف','threat','harm','kill'] },
];

/* legacy export kept for any old import paths */
export const DECREE = { id: 'RD-12-2011', articles: ARTICLES };

export const PRECEDENTS = [
  { ref: 'ROP-2024-0114', article_id: '12',
    summary_en: 'SMS impersonating "Bank Muscat" linked to a fake update page; the domain was traced to a foreign ASN.',
    summary_ar: 'رسالة SMS بعنوان "تحديث بنك مسقط" أوقعت الضحية في صفحة وهمية؛ تم تتبّع النطاق إلى ASN خارج الإقليم.',
    outcome_en: 'Conviction · 18 mo + OMR 3,500 fine',
    outcome_ar: 'إدانة · ١٨ شهرًا حبس + غرامة ٣٥٠٠ ر.ع.' },
  { ref: 'ROP-2023-0488', article_id: '17 bis',
    summary_en: 'A government employee was extorted with private images via a messaging app; traced through CERT Oman.',
    summary_ar: 'تهديد بنشر صور خاصة لموظف حكومي ما لم يحوّل مبلغًا ماليًا.',
    outcome_en: 'Conviction · 24 mo + OMR 2,000 fine',
    outcome_ar: 'إدانة · سنتان حبس + غرامة ٢٠٠٠ ر.ع.' },
  { ref: 'ROP-2024-0297', article_id: '16',
    summary_en: 'Social-media account impersonating a financial institution offered fake loans against advance fees.',
    summary_ar: 'حساب على منصة تواصل ينتحل اسم بنك ويعرض قروضًا وهمية.',
    outcome_en: 'Conviction · 12 mo + OMR 1,500 fine',
    outcome_ar: 'إدانة · سنة حبس + غرامة ١٥٠٠ ر.ع.' },
  { ref: 'ROP-2025-0033', article_id: '17',
    summary_en: 'Unauthorised disclosure of private images intended to harm; admission obtained through metadata.',
    summary_ar: 'نشر صور خاصة بقصد الإضرار. اعترف المتهم بعد تحليل البيانات الوصفية.',
    outcome_en: 'Conviction · 8 mo + OMR 1,200 fine',
    outcome_ar: 'إدانة · ٨ أشهر حبس + غرامة ١٢٠٠ ر.ع.' },
  { ref: 'ROP-2024-0561', article_id: '3',
    summary_en: 'Unlawful access to a government mailbox using leaked credentials.',
    summary_ar: 'دخول غير مشروع إلى بريد إلكتروني تابع لجهة حكومية باستخدام كلمة سر مسرّبة.',
    outcome_en: 'Conviction · 4 mo + OMR 1,000 fine',
    outcome_ar: 'إدانة · ٤ أشهر حبس + غرامة ١٠٠٠ ر.ع.' },
];

/* ──────────────────────────────────────────────────────────────────────
   LIVE ARTICLE SCANNER
   ────────────────────────────────────────────────────────────────────── */
export function scanArticles(text) {
  if (!text || text.length < 6) return new Set();
  const lower = text.toLowerCase();
  const matched = new Set();
  for (const a of ARTICLES) {
    if (a.keywords.some((k) => lower.includes(k.toLowerCase()))) {
      matched.add(a.id);
    }
  }
  return matched;
}

export function getArticle(id) { return ARTICLES.find((a) => a.id === id) || null; }
export function getDecree(id)  { return DECREES.find((d) => d.id === id) || null; }
