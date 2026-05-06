/**
 * Cases store — localStorage docket.
 *
 * Each entry mirrors the shape that AnalysisResult and ReportPage consume:
 *   { id, ts, status, description, recon, result }
 *
 * Public API:
 *   listCases()                  → newest-first array
 *   saveCase(session)            → persist (id auto-derived from ts+desc)
 *   getCase(id)                  → single case or null
 *   updateCase(id, patch)        → merge patch (e.g. status: 'closed')
 *   deleteCase(id)               → remove
 *   buildCaseId(ts)              → `2026-Ω-NNNN`
 *   subscribe(fn)                → cross-tab + same-tab change notifier
 */

const KEY = 'qadiyya:cases:v1';
const EVENT = 'qadiyya:cases:changed';

/* ---------- internals ---------- */

function read() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(list) {
  window.localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event(EVENT));
}

/* tiny deterministic 32-bit hash → short hex */
function shortHash(str) {
  let h = 0xdeadbeef ^ 0;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 2654435761);
  }
  return ((h >>> 0).toString(16)).padStart(8, '0').slice(0, 6).toUpperCase();
}

/* ---------- public ---------- */

export function buildCaseId(ts, description = '') {
  const d = new Date(ts || Date.now());
  const year = d.getFullYear();
  const ord  = ((d.getMonth() + 1) * 100 + d.getDate()).toString().padStart(4, '0');
  const tag  = shortHash(`${ts}|${description.slice(0, 40)}`).slice(0, 4);
  return `${year}-Ω-${ord}-${tag}`;
}

export function listCases() {
  return read().sort((a, b) => b.ts - a.ts);
}

export function getCase(id) {
  return read().find((c) => c.id === id) || null;
}

export function saveCase(session) {
  if (!session?.result) return null;
  const ts = session.ts || Date.now();
  const id = session.id || buildCaseId(ts, session.description || '');
  const entry = {
    id,
    ts,
    status: session.status || 'open',
    description: session.description || '',
    recon:       session.recon || null,
    result:      session.result,
  };
  const list = read();
  const i = list.findIndex((c) => c.id === id);
  if (i === -1) list.unshift(entry);
  else          list[i] = entry;
  write(list);
  return entry;
}

export function updateCase(id, patch) {
  const list = read();
  const i = list.findIndex((c) => c.id === id);
  if (i === -1) return null;
  list[i] = { ...list[i], ...patch };
  write(list);
  return list[i];
}

export function deleteCase(id) {
  const list = read().filter((c) => c.id !== id);
  write(list);
}

/** Subscribe to changes (same tab + storage event from other tabs). */
export function subscribe(fn) {
  const onLocal = () => fn();
  const onStorage = (e) => { if (e.key === KEY) fn(); };
  window.addEventListener(EVENT, onLocal);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(EVENT, onLocal);
    window.removeEventListener('storage', onStorage);
  };
}

/** Quick stats for the registry header. */
export function caseStats(list = listCases()) {
  const total = list.length;
  const open  = list.filter((c) => c.status !== 'closed' && c.status !== 'archived').length;
  const high  = list.filter((c) => (c.recon?.risk ?? 0) >= 70).length;
  const today = (() => {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    return list.filter((c) => c.ts >= d0.getTime()).length;
  })();
  return { total, open, high, today };
}
