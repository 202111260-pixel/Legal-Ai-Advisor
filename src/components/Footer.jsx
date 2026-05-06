import { Section } from './ui.jsx';

export default function Footer() {
  return (
    <footer className="border-t border-ink-700/40 mt-12">
      <Section className="py-14">
        <div className="grid sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 grid place-items-center bg-ink-850 ring-1 ring-ember-500/40 rounded-sm">
                <span className="font-display-ar text-[18px] font-bold text-ember-400">ق</span>
              </div>
              <div className="leading-tight">
                <div className="font-display text-[17px] font-semibold tracking-tight">
                  Al-Qadiyya
                </div>
                <div className="text-[10px] font-mono tracking-[0.22em] text-ink-500">
                  Forensic AI · v1.0
                </div>
              </div>
            </div>
            <p className="mt-5 max-w-[42ch] text-[13.5px] leading-relaxed text-ink-500">
              A forensic reasoning engine built on the Cybercrime Law of the
              Sultanate of Oman and the field corpus of CERT Oman — an assistant
              for the investigator, under full human supervision.
            </p>
            <div
              className="mt-5 max-w-[42ch] text-[13px] leading-relaxed text-ink-500 italic"
              dir="rtl"
              style={{ fontFamily: 'var(--font-display-ar)' }}
            >
              منظومة استدلال جنائي رقمي مبنيّة على القانون العُماني وممارسات
              الفريق الوطني للاستجابة لطوارئ الأمن السيبراني.
            </div>
          </div>

          {COLS.map((c) => (
            <div key={c.title} className="lg:col-span-2">
              <div className="text-[10px] font-mono tracking-[0.22em] uppercase text-ink-500 mb-4">
                {c.title}
              </div>
              <ul className="space-y-2.5 text-[13.5px] text-ink-300">
                {c.items.map((it) => (
                  <li key={it}>
                    <a className="link-rule hover:text-ink-50" href="#">
                      {it}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 pt-6 border-t border-ink-700/40 text-[11px] tracking-widest font-mono text-ink-500">
          <div>© 2026 AL-QADIYYA · ALL RIGHTS RESERVED</div>
          <div className="flex items-center gap-5">
            <span>v0.1 · GRADUATION PROJECT</span>
            <span className="hidden sm:inline">·</span>
            <span>
              Made in the Sultanate of Oman <span dir="rtl" style={{ fontFamily: 'var(--font-display-ar)' }}>· صُنع في عُمان</span>
            </span>
          </div>
        </div>
      </Section>
    </footer>
  );
}

const COLS = [
  { title: 'Product',  items: ['The Engine', 'Case Files', 'Chain of Custody', 'Report Generator'] },
  { title: 'Resources', items: ['Investigator Handbook', 'Developer Docs', 'Privacy Policy', 'Security Statement'] },
  { title: 'Contact',   items: ['Request a demo', 'Research partnership', 'Academic outreach', 'CERT Oman'] },
];
