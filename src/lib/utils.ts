import type { AnyRecord, FieldDef } from './types';

export const uid = () => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`);

export const localISO = (d = new Date()) => {
  const x = new Date(d);
  const off = x.getTimezoneOffset() * 60000;
  return new Date(x.getTime() - off).toISOString().slice(0, 10);
};

export const addDays = (days: number, from = new Date()) => {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return localISO(d);
};

export const daysUntil = (date?: string) => {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const target = new Date(`${date}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
};

export const fmtDate = (date?: string) => {
  if (!date) return '—';
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const num = (v: any) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export const avg = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0);

export const pct = (v: any) => Math.max(0, Math.min(100, Math.round(num(v))));

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ');

export const csvEscape = (value: any) => {
  const s = value == null ? '' : String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const toCSV = (records: AnyRecord[], fields: FieldDef[]) => {
  const header = fields.map((f) => f.label).join(',');
  const rows = records.map((r) => fields.map((f) => csvEscape(r[f.key])).join(','));
  return [header, ...rows].join('\r\n');
};

export const parseCSV = (text: string): AnyRecord[] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  if (!head) return [];
  return body.filter((r) => r.some((c) => c.trim())).map((r) => {
    const obj: AnyRecord = { id: uid(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    head.forEach((h, i) => { obj[h.toLowerCase().replace(/[^a-z0-9]+/g, '')] = r[i] ?? ''; });
    return obj;
  });
};

export const download = (filename: string, content: string, type = 'application/json') => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const statusTone = (status = '') => {
  const s = status.toLowerCase();
  if (['mastered', 'completed', 'done', 'verified', 'submitted', 'active'].includes(s)) return 'text-emerald-300 bg-emerald-400/10 border-emerald-400/20';
  if (['needs attention', 'needs verification', 'blocked', 'paused', 'overdue'].includes(s)) return 'text-amber-300 bg-amber-400/10 border-amber-400/20';
  if (['critical', 'high'].includes(s)) return 'text-rose-300 bg-rose-400/10 border-rose-400/20';
  if (['learning', 'practicing', 'in progress', 'revision', 'interview', 'eligibility check'].includes(s)) return 'text-sky-300 bg-sky-400/10 border-sky-400/20';
  return 'text-slate-300 bg-white/5 border-white/10';
};

export const priorityTone = (priority = '') => {
  const p = priority.toLowerCase();
  if (p === 'critical') return 'text-rose-300 bg-rose-400/10 border-rose-400/20';
  if (p === 'high') return 'text-amber-300 bg-amber-400/10 border-amber-400/20';
  return 'text-slate-400 bg-white/5 border-white/10';
};

export const makeRecord = (partial: Record<string, any>): AnyRecord => {
  const now = new Date().toISOString();
  return { id: uid(), createdAt: now, updatedAt: now, ...partial };
};

export const truncate = (text: any, max = 90) => {
  const s = String(text ?? '');
  return s.length > max ? `${s.slice(0, max)}…` : s;
};

export const uniq = (values: string[]) => Array.from(new Set(values.filter(Boolean)));
