import { useEffect, useMemo, useState } from 'react';
import { Save } from 'lucide-react';
import type { AnyRecord, FieldDef } from '../lib/types';
import { fieldsFor } from '../lib/schema';
import { useData } from '../lib/store';
import { cx } from '../lib/utils';

const labelKeys = ['title', 'name', 'skill', 'topic', 'university', 'exam', 'idea', 'habit', 'language', 'activity', 'word', 'project', 'date', 'label', 'chapter'];

export function refLabel(record: AnyRecord): string {
  for (const key of labelKeys) if (record[key] && typeof record[key] === 'string') return record[key];
  return record.id?.slice(0, 8) ?? '—';
}

export function RecordForm({ collection, record, defaults = {}, onSave, onCancel }: {
  collection: string;
  record?: AnyRecord | null;
  defaults?: Record<string, any>;
  onSave: (values: Record<string, any>) => void;
  onCancel: () => void;
}) {
  const { data } = useData();
  const fields = fieldsFor(collection);
  const [values, setValues] = useState<Record<string, any>>(() => ({ ...defaults, ...(record ?? {}) }));

  useEffect(() => setValues({ ...defaults, ...(record ?? {}) }), [record, collection]);

  const refOptions = useMemo(() => {
    const map: Record<string, string[]> = {};
    fields.filter((f) => f.type === 'ref').forEach((f) => {
      map[f.key] = (data[f.ref ?? ''] ?? []).map(refLabel);
    });
    return map;
  }, [data, fields]);

  const set = (key: string, value: any) => setValues((v) => ({ ...v, [key]: value }));

  const renderField = (f: FieldDef) => {
    const value = values[f.key] ?? '';
    if (f.type === 'textarea') {
      return <textarea className="input min-h-[88px]" value={value} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />;
    }
    if (f.type === 'select') {
      return <select className="input" value={value} onChange={(e) => set(f.key, e.target.value)}>
        <option value="">— Select —</option>
        {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>;
    }
    if (f.type === 'ref') {
      return <select className="input" value={value} onChange={(e) => set(f.key, e.target.value)}>
        <option value="">— None —</option>
        {(refOptions[f.key] ?? []).map((o) => <option key={o} value={o}>{o}</option>)}
      </select>;
    }
    if (f.type === 'checkbox') {
      return <label className="flex h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 text-sm text-slate-300">
        <input type="checkbox" className="h-4 w-4 accent-sky-400" checked={Boolean(value)} onChange={(e) => set(f.key, e.target.checked)} />
        {value ? 'Yes' : 'No'}
      </label>;
    }
    if (f.type === 'number') {
      return <input className="input" type="number" min="0" max={f.key.toLowerCase().includes('progress') || f.key.toLowerCase().includes('accuracy') ? 100 : undefined} value={value} placeholder={f.placeholder} onChange={(e) => set(f.key, e.target.value)} />;
    }
    if (f.type === 'date') {
      return <input className="input" type="date" value={value} onChange={(e) => set(f.key, e.target.value)} />;
    }
    return <input className="input" type="text" value={value} placeholder={f.placeholder ?? f.label} onChange={(e) => set(f.key, e.target.value)} />;
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(values); }} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className={cx(f.half || ['textarea', 'tags'].includes(f.type) ? '' : 'sm:col-span-2')}>
            <label className="label">{f.label}</label>
            {renderField(f)}
            {f.help && <p className="mt-1 text-[11px] text-slate-600">{f.help}</p>}
          </div>
        ))}
      </div>
      <div className="sticky bottom-0 -mx-5 flex justify-end gap-2 border-t border-white/[0.07] bg-ink-900 px-5 pt-4">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary"><Save className="h-4 w-4" /> Save record</button>
      </div>
    </form>
  );
}
