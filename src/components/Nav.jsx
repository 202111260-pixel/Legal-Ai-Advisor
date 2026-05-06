import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import PrefToggle from './PrefToggle.jsx';
import { usePrefs } from '../app/lib/preferences.jsx';

const links = [
  { href: '#how',          key: 'nav.method',       num: '01' },
  { href: '#analysis',     key: 'nav.engine',       num: '02' },
  { href: '#capabilities', key: 'nav.capabilities', num: '03' },
  { href: '#anchor',       key: 'nav.anchor',       num: '04' },
  { href: '#story',        key: 'nav.story',        num: '05' },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { t } = usePrefs();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-500 ${
        scrolled
          ? 'bg-ink-900/85 backdrop-blur-md border-b border-ink-700/40'
          : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 sm:px-10 lg:px-16 h-16">
        <a href="#top" className="group flex items-center gap-3 select-none">
          <Mark />
          <div className="leading-tight">
            <div className="font-display text-[17px] font-semibold text-ink-50 tracking-tight">
              Al-Qadiyya
            </div>
            <div className="text-[10px] tracking-[0.22em] uppercase text-ink-500 font-mono">
              Forensic AI · v1.0
            </div>
          </div>
        </a>

        <nav className="hidden md:flex items-center gap-7 text-[13px] text-ink-300">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="group flex items-baseline gap-1.5 hover:text-ink-50 transition-colors"
            >
              <span className="font-mono text-[10px] text-ink-600 tnum group-hover:text-ember-400 transition-colors">
                {l.num}
              </span>
              <span>{t(l.key)}</span>
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <PrefToggle />
          <span className="h-4 w-px bg-ember-500/25" />
          <a
            href="/app/new-case"
            className="group inline-flex items-baseline gap-2 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-400/85 hover:text-ember-300 transition-colors"
          >
            <span className="tnum text-ember-500/55 group-hover:text-ember-400">06</span>
            <span>{t('nav.investigator')}</span>
            <span className="text-ember-500/65 group-hover:translate-x-0.5 transition-transform">↗</span>
          </a>
          <span className="h-4 w-px bg-ember-500/25" />
          <a
            href="#cta"
            className="btn-warm group relative inline-flex items-center gap-2 px-4 py-2 text-[13px] text-ink-50 bg-ember-600 hover:bg-ember-500 rounded-sm"
          >
            <span>{t('nav.demo')}</span>
            <span className="text-ember-300 group-hover:text-ink-950 transition-colors">→</span>
          </a>
        </div>

        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Open menu"
          className="md:hidden text-ink-100 p-2"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-ink-700/40 bg-ink-900/95 backdrop-blur"
          >
            <div className="px-6 py-5 flex flex-col gap-4">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline gap-3 text-[15px] text-ink-300 hover:text-ink-50"
                >
                  <span className="font-mono text-[11px] text-ink-600 tnum">{l.num}</span>
                  {t(l.key)}
                </a>
              ))}
              <div className="mt-2"><PrefToggle /></div>
              <a
                href="#cta"
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex w-fit items-center gap-2 px-4 py-2 text-[14px] bg-ember-600 text-ink-50 rounded-sm"
              >
                {t('nav.demo')} →
              </a>
              <a
                href="/app/new-case"
                onClick={() => setOpen(false)}
                className="mt-1 inline-flex w-fit items-baseline gap-2 font-mono text-[11px] tracking-[0.22em] uppercase text-ember-400"
              >
                <span className="tnum text-ember-500/65">06</span>
                <span>{t('nav.openInv')} ↗</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Mark() {
  return (
    <div className="mark-glow relative h-9 w-9 grid place-items-center bg-ink-850 ring-1 ring-ember-500/40 rounded-sm overflow-hidden transition-shadow">
      <span className="font-display-ar text-[20px] font-bold text-ember-400 leading-none">ق</span>
      <span className="absolute -bottom-0.5 inset-x-0 h-0.5 bg-ember-500" aria-hidden />
    </div>
  );
}
