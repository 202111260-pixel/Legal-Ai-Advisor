import { motion } from 'framer-motion';

/** Editorial section wrapper — measured rhythm, no decorative containers. */
export function Section({ id, children, className = '', as: Tag = 'section' }) {
  return (
    <Tag id={id} className={`relative w-full px-6 sm:px-10 lg:px-16 ${className}`}>
      <div className="mx-auto max-w-[1280px]">{children}</div>
    </Tag>
  );
}

/** Numbered eyebrow with a fading hairline — replaces the "tag pill" cliché. */
export function Eyebrow({ children, num }) {
  return (
    <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.22em] text-ember-400/85 font-mono">
      {num != null && (
        <span className="tabular-nums text-ink-500">
          {String(num).padStart(2, '0')} /
        </span>
      )}
      <span>{children}</span>
      <span className="h-px flex-1 bg-gradient-to-r from-ember-500/40 to-transparent" />
    </div>
  );
}

/** Reveal — single, unified entrance motion across the site. */
export function Reveal({ children, delay = 0, y = 24, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Bilingual label — English primary, Arabic secondary in Amiri.
 *  The opposite layout of the Arabic-first version: now Arabic is the source-quote accent. */
export function Bilingual({ en, ar, level = 'h2', className = '', italic = true }) {
  const Tag = level;
  return (
    <Tag className={`font-display ${className}`}>
      <span className="block">{en}</span>
      {ar && (
        <span
          className={`block mt-3 text-[0.42em] tracking-[0.04em] text-ink-500 ${italic ? 'italic' : ''}`}
          style={{ fontFamily: 'var(--font-display-ar)' }}
          dir="rtl"
        >
          {ar}
        </span>
      )}
    </Tag>
  );
}

/** A horizontal pair: small caps label + bilingual content. */
export function FieldRow({ label, en, ar, mono }) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-x-6 py-3 border-t border-ink-700/40 first:border-t-0">
      <div className="text-[10px] tracking-[0.22em] uppercase font-mono text-ink-500 pt-1">
        {label}
      </div>
      <div>
        <div className={`text-[15px] text-ink-100 ${mono ? 'font-mono tnum' : ''}`}>{en}</div>
        {ar && (
          <div
            className="text-[13px] text-ink-500 mt-1"
            dir="rtl"
            style={{ fontFamily: 'var(--font-display-ar)' }}
          >
            {ar}
          </div>
        )}
      </div>
    </div>
  );
}
