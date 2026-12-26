import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Download, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import type { AnyRecord, FieldDef } from '../lib/types';
import { META, fieldsFor } from '../lib/schema';
import { useData } from '../lib/store';
import { cx, daysUntil, fmtDate, priorityTone, statusTone, toCSV, truncate } from '../lib/utils';
import { Badge, Card, Confirm, Empty, Modal, Progress } from './ui';
import { RecordForm } from './RecordForm';

interface Props {
  collection: string;
  fixedFilter?: Record<string, any>;
  defaults?: Record<string, any>;
  compact?: boolean;
  hideActions?: boolean;
  initialLimit?: number;
  predicate?: (record: AnyRecord) => boolean;
}

const STATUS_KEYS = ['status', 'priority', 'subject', 'class', 'category', 'verification', 'level', 'format', 'platform', 'type', 'errorType'];

function valueText(v: any): string {
  if (v == null) return '';
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (Array.isArray(v)) return v.join(', ');
  return String(v);
}

export function DataTable({ collection, fixedFilter, defaults = {}, compact = false, hideActions = false, initialLimit = 50, predicate }: Props) {
  const { data, upsert, remove } = useData();
  const all = data[collection] ?? [];
  const fields = fieldsFor(collection);
  const meta = META[collection];
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sortKey, setSortKey] = useState<string>('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [limit, setLimit] = useState(initialLimit);
  const [editing, setEditing] = useState<AnyRecord | 'new' | null>(null);
  const [viewing, setViewing] = useState<AnyRecord | null>(null);
  const [deleting, setDeleting] = useState<AnyRecord | null>(null);

  const rows = useMemo(() => {
    let out = all.filter((r) => Object.entries(fixedFilter ?? {}).every(([k, v]) => String(r[k]) === String(v)));
    if (predicate) out = out.filter(predicate);
    out = out.filter((r) => Object.entries(filters).every(([k, v]) => v ? String(r[k] ?? '') === v : true));
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      out = out.filter((r) => fields.some((f) => valueText(r[f.key]).toLowerCase().includes(q)));
    }
    if (sortKey) {
      out = [...out].sort((a, b) => {
        const av = a[sortKey], bv = b[sortKey];
        if (typeof av === 'number' || typeof bv === 'number') return (Number(av) - Number(bv)) * (sortDir === 'asc' ? 1 : -1);
        return valueText(av).localeCompare(valueText(bv)) * (sortDir === 'asc' ? 1 : -1);
      });
    }
    return out;
  }, [all, fixedFilter, predicate, filters, query, sortKey, sortDir, fields]);

  const filterFields = fields.filter((f) => STATUS_KEYS.includes(f.key));
  const primary = fields[0];
  const statusField = meta?.statusField;
  const dateField = meta?.dateField;
  const progressField = meta?.progressField;
  const visible = fields.filter((f) => f.key !== primary?.key && f.key !== statusField && f.key !== dateField && f.key !== progressField && !['description', 'notes', 'prerequisites', 'resources', 'evidence'].includes(f.key)).slice(0, compact ? 2 : 4);

  const displayed = rows.slice(0, limit);

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  const save = (values: Record<string, any>) => {
    const base = editing === 'new' ? values : editing;
    if (!base) return;
    upsert(collection, {
      ...base, ...values,
      id: base.id ?? (globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}`),
      createdAt: (base as AnyRecord).createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setEditing(null);
  };

  const cell = (r: AnyRecord, f: FieldDef) => {
    const v = r[f.key];
    if (f.type === 'checkbox') return v ? 'Yes' : 'No';
    return valueText(v);
  };

  const renderStatus = (r: AnyRecord) => {
    const status = statusField ? r[statusField] : '';
    const priority = r.priority;
    return <div className="flex flex-wrap gap-1">
      {status && <Badge tone={statusTone(status)}>{status}</Badge>}
      {priority && <Badge tone={priorityTone(priority)}>{priority}</Badge>}
      {r.verification === 'Needs Verification' && <Badge tone="text-amber-300 bg-amber-400/10 border-amber-400/20">Needs Verification</Badge>}
    </div>;
  };

  const renderDate = (r: AnyRecord) => {
    const d = dateField ? r[dateField] : '';
    if (!d) return <span className="muted">—</span>;
    const days = daysUntil(d);
    const urgent = days !== null && days <= 7;
    return <span className={cx('whitespace-nowrap font-mono text-xs', urgent && days >= 0 ? 'text-amber-300' : days !== null && days < 0 ? 'text-rose-300' : 'text-slate-400')}>{fmtDate(d)}</span>;
  };

  return (
    <div className="space-y-4">
      {!hideActions && (
        <Card className="p-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600" />
                <input className="input pl-9" placeholder="Search records…" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(initialLimit); }} />
              </div>
              <div className="flex flex-wrap gap-2">
                {filterFields.map((f) => (
                  <div key={f.key} className="relative">
                    <select className="input appearance-none pr-8 text-xs" value={filters[f.key] ?? ''} onChange={(e) => { setFilters((s) => ({ ...s, [f.key]: e.target.value })); setLimit(initialLimit); }}>
                      <option value="">All {f.label.toLowerCase()}</option>
                      {Array.from(new Set(all.map((r) => valueText(r[f.key])).filter(Boolean))).sort().map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn" onClick={() => {
                const csv = toCSV(rows, fields);
                const a = document.createElement('a');
                a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
                a.download = `${collection}-export.csv`;
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
              }}><Download className="h-4 w-4" /> CSV</button>
              <button className="btn btn-primary" onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Add record</button>
            </div>
          </div>
          <div className="mt-2 text-xs text-slate-600">{rows.length} record{rows.length === 1 ? '' : 's'} in view{rows.length > limit ? ` · showing ${displayed.length}` : ''}</div>
        </Card>
      )}

      {rows.length === 0 ? (
        <Empty title="No records found" description="Add a record or adjust the filters and search." action={!hideActions ? <button className="btn btn-primary" onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Add record</button> : undefined} />
      ) : (
        <>
          <Card className="hidden overflow-hidden sm:block">
            <div className="table-wrap">
              <table className="w-full border-collapse">
                <thead className="border-b border-white/[0.06] bg-white/[0.02]">
                  <tr>
                    {[primary, ...(statusField ? [] : []), ...visible, ...(statusField ? [{ key: statusField, label: 'Status' } as FieldDef] : []), ...(dateField ? [{ key: dateField, label: 'Date' } as FieldDef] : []), ...(progressField ? [{ key: progressField, label: 'Progress' } as FieldDef] : [])].map((f) => (
                      <th key={f.key} className="th cursor-pointer select-none" onClick={() => toggleSort(f.key)}>
                        <span className="inline-flex items-center gap-1">{f.label}{sortKey === f.key ? (sortDir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />) : null}</span>
                      </th>
                    ))}
                    {!hideActions && <th className="th text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {displayed.map((r) => (
                    <tr key={r.id} className="tr-hover">
                      <td className="td min-w-[190px] font-medium text-slate-100">
                        <button className="text-left hover:text-sky-300" onClick={() => setViewing(r)}>{truncate(r[primary?.key ?? ''] || r.id, 80)}</button>
                        <div className="mt-0.5 max-w-[260px] truncate text-[11px] font-normal text-slate-600">{truncate(r.unit || r.category || r.subject || r.description || r.problem || r.field || '', 60)}</div>
                      </td>
                      {visible.map((f) => <td key={f.key} className="td max-w-[180px] truncate text-xs text-slate-400">{cell(r, f) || '—'}</td>)}
                      {statusField && <td className="td">{renderStatus(r)}</td>}
                      {dateField && <td className="td">{renderDate(r)}</td>}
                      {progressField && <td className="td w-32"><Progress value={r[progressField]} color={Number(r[progressField]) >= 80 ? '#34d399' : '#4d8dff'} /></td>}
                      {!hideActions && <td className="td text-right"><div className="flex justify-end gap-1">
                        <button className="btn-icon" title="View details" onClick={() => setViewing(r)}><ChevronDown className="h-3.5 w-3.5" /></button>
                        <button className="btn-icon" title="Edit" onClick={() => setEditing(r)}><Pencil className="h-3.5 w-3.5" /></button>
                        <button className="btn-icon hover:!text-rose-300" title="Delete" onClick={() => setDeleting(r)}><Trash2 className="h-3.5 w-3.5" /></button>
                      </div></td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="space-y-2 sm:hidden">
            {displayed.map((r) => (
              <Card key={r.id} className="p-3">
                <div className="flex items-start justify-between gap-3">
                  <button className="text-left text-sm font-semibold text-slate-100" onClick={() => setViewing(r)}>{truncate(r[primary?.key ?? ''] || r.id, 70)}</button>
                  <div className="flex shrink-0 gap-1">
                    <button className="btn-icon" onClick={() => setEditing(r)}><Pencil className="h-3.5 w-3.5" /></button>
                    <button className="btn-icon" onClick={() => setDeleting(r)}><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">{renderStatus(r)}</div>
                <div className="mt-2 space-y-1 text-xs text-slate-500">
                  {visible.slice(0, 2).map((f) => <div key={f.key} className="flex justify-between gap-3"><span>{f.label}:</span><span className="truncate text-slate-300">{cell(r, f) || '—'}</span></div>)}
                  {dateField && <div className="flex justify-between gap-3"><span>Date:</span><span>{renderDate(r)}</span></div>}
                </div>
                {progressField && <Progress className="mt-3" value={r[progressField]} />}
              </Card>
            ))}
          </div>

          {rows.length > limit && <div className="flex justify-center"><button className="btn" onClick={() => setLimit((l) => l + initialLimit)}>Load more ({rows.length - limit} remaining)</button></div>}
        </>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'New record' : 'Edit record'} wide>
        {editing && <RecordForm collection={collection} record={editing === 'new' ? null : editing} defaults={{ ...defaults, ...(collection === 'tasks' ? { status: 'Not Started', priority: 'Medium', startDate: new Date().toISOString().slice(0, 10) } : {}), ...(collection === 'syllabus' ? { status: 'Not Started', confidence: 'None', verification: 'Needs Verification' } : {}) }} onSave={save} onCancel={() => setEditing(null)} />}
      </Modal>

      <Modal open={viewing !== null} onClose={() => setViewing(null)} title={viewing ? String(viewing[primary?.key ?? ''] ?? 'Record details') : 'Record details'} wide>
        {viewing && <div className="space-y-4">
          <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {fields.filter((f) => viewing[f.key] !== '' && viewing[f.key] != null).map((f) => (
              <div key={f.key} className={cx(f.type === 'textarea' ? 'sm:col-span-2' : '')}>
                <div className="label">{f.label}</div>
                <div className="whitespace-pre-wrap break-words text-sm text-slate-300">{f.key === 'progress' || f.key === 'coverage' || f.key.includes('theory') || f.key.includes('practice') || f.key.includes('revision') || f.key === 'questionBank' ? `${viewing[f.key]}%` : f.type === 'url' ? <a className="break-all text-sky-300 underline" href={viewing[f.key]} target="_blank" rel="noreferrer">{viewing[f.key]}</a> : valueText(viewing[f.key])}</div>
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 border-t border-white/[0.07] pt-4">
            <button className="btn" onClick={() => setViewing(null)}>Close</button>
            {!hideActions && <button className="btn btn-primary" onClick={() => { setEditing(viewing); setViewing(null); }}>Edit record</button>}
          </div>
        </div>}
      </Modal>

      <Confirm open={deleting !== null} onClose={() => setDeleting(null)} onConfirm={() => deleting && remove(collection, deleting.id)} title="Delete record" description={`Delete “${deleting ? String(deleting[primary?.key ?? '']) : ''}”? This removes the record from your local data.`} />
    </div>
  );
}
