import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, BookMarked, BookOpen, CheckCircle2, ExternalLink, FileText, Newspaper,
  Plus, RefreshCw, Sparkles, Trophy, Video,
} from 'lucide-react';
import { useData } from '../lib/store';
import { addDays, fmtDate, statusTone, truncate, uid } from '../lib/utils';
import { Badge, Card, Empty, Note, PageHeader, StatCard, Tabs } from '../components/ui';
import { DataTable } from '../components/DataTable';

const CATEGORIES = ['All', 'Study Notes', 'YouTube Lecture', 'Study Resource', 'Competition', 'Exam', 'Olympiad', 'Scholarship', 'News'];

const defaultFeedUrl = () => new URL('intel/feed.json', document.baseURI).toString();

function categoryIcon(category = '') {
  if (category === 'YouTube Lecture') return Video;
  if (category === 'Study Notes' || category === 'Study Resource') return BookOpen;
  if (category === 'Competition' || category === 'Olympiad') return Trophy;
  if (category === 'Scholarship') return Sparkles;
  if (category === 'News') return Newspaper;
  return FileText;
}

function taskCategory(category = '') {
  if (['Competition', 'Olympiad'].includes(category)) return 'Competitions';
  if (category === 'Scholarship') return 'Applications';
  if (['Exam', 'News'].includes(category)) return 'Exams';
  return 'Academics';
}

export function Intel() {
  const { data, settings, setSetting, bulkUpsert, upsert } = useData();
  const [tab, setTab] = useState('All');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const dataRef = useRef(data);
  dataRef.current = data;

  const feedUrl = settings.intelFeedUrl?.trim() || defaultFeedUrl();
  const items = useMemo(() => (data.intel ?? [])
    .filter((r) => tab === 'All' || r.category === tab)
    .sort((a, b) => String(b.published || b.createdAt || '').localeCompare(String(a.published || a.createdAt || ''))), [data.intel, tab]);

  const loadFeed = useCallback(async () => {
    setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch(feedUrl, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Feed request failed (${response.status}). Check the URL and that the site is deployed.`);
      const payload = await response.json();
      const incoming = Array.isArray(payload?.items) ? payload.items : [];
      if (!incoming.length) throw new Error('The feed loaded but contained no items.');

      const existing = dataRef.current.intel ?? [];
      const byId = new Map(existing.map((item) => [String(item.id), item]));
      const keepStatus = ['Saved', 'Reviewing', 'Dismissed'];
      const merged = incoming.map((raw: any) => {
        const id = String(raw.id || uid());
        const prev = byId.get(id);
        const next = {
          ...raw, id,
          status: prev && keepStatus.includes(prev.status) ? prev.status : raw.status || 'New',
          verification: raw.verification || 'Needs Verification',
          published: raw.published || new Date().toISOString().slice(0, 10),
          createdAt: prev?.createdAt ?? new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          feedImported: true,
        };
        return next;
      });
      const changed = merged.filter((next: any) => {
        const prev = byId.get(String(next.id));
        return !prev || prev.title !== next.title || prev.summary !== next.summary || prev.url !== next.url || prev.published !== next.published;
      });
      if (changed.length) bulkUpsert('intel', changed);
      setSetting('lastIntelImport', new Date().toISOString());
      setMessage(`${incoming.length} feed items · ${changed.length} new or updated. Your saved/dismissed choices were kept.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [bulkUpsert, feedUrl, setSetting]);

  useEffect(() => {
    if (!settings.autoImportIntel) return;
    void loadFeed();
    const timer = window.setInterval(() => void loadFeed(), 15 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [settings.autoImportIntel, loadFeed]);

  const setStatus = (item: any, status: string) => {
    upsert('intel', { ...item, status, updatedAt: new Date().toISOString() });
    setMessage(`Marked “${truncate(item.title, 48)}” as ${status}.`);
  };

  const addTask = (item: any) => {
    upsert('tasks', {
      id: uid(),
      title: `Review: ${item.title}`,
      category: taskCategory(item.category),
      priority: item.priority || 'Medium',
      status: 'Not Started',
      deadlineType: 'Suggested',
      dueDate: addDays(2),
      startDate: new Date().toISOString().slice(0, 10),
      description: String(item.summary || '').slice(0, 1200),
      nextAction: item.action || 'Open the source, verify the claim, then add one revision action.',
      notes: `Intel source: ${item.source || '—'}\n${item.url || ''}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setMessage('A suggested task was added to Master Tasks.');
  };

  const newCount = (data.intel ?? []).filter((r) => r.status === 'New' || !r.status).length;
  const savedCount = (data.intel ?? []).filter((r) => r.status === 'Saved').length;
  const lectureCount = (data.intel ?? []).filter((r) => r.category === 'YouTube Lecture').length;

  return (
    <div>
      <PageHeader eyebrow="Automated intelligence" title="Intel Feed" description="Study notes, YouTube lectures, official resources and competition/exam alerts generated by the scheduled GitHub Action. Every item stays marked Needs Verification until you check the source." actions={
        <button className="btn btn-primary" disabled={busy} onClick={() => void loadFeed()}><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} /> {busy ? 'Refreshing…' : 'Refresh feed'}</button>
      } />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Newspaper} label="Feed items" value={(data.intel ?? []).length} sub={`${newCount} unread`} />
        <StatCard icon={BookMarked} label="Saved" value={savedCount} sub="Kept for revision" tone="green" />
        <StatCard icon={Video} label="YouTube lectures" value={lectureCount} sub="Requires YouTube key or channels" tone="blue" />
        <StatCard icon={CheckCircle2} label="Last import" value={settings.lastIntelImport ? fmtDate(settings.lastIntelImport.slice(0, 10)) : 'Never'} sub={settings.autoImportIntel ? 'Auto-import on' : 'Auto-import off'} tone="amber" />
      </div>

      <Card className="mb-5 p-4">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto_auto] lg:items-end">
          <div>
            <label className="label">Feed URL</label>
            <input className="input" value={settings.intelFeedUrl ?? ''} onChange={(e) => setSetting('intelFeedUrl', e.target.value)} placeholder={defaultFeedUrl()} />
            <div className="mt-1 text-[11px] text-slate-600">Leave blank to use the feed deployed with this site: {defaultFeedUrl()}</div>
          </div>
          <label className="flex items-center gap-2 pb-2 text-xs text-slate-400">
            <input type="checkbox" className="h-4 w-4 accent-sky-400" checked={Boolean(settings.autoImportIntel)} onChange={(e) => setSetting('autoImportIntel', e.target.checked)} />
            Auto-import every 15 min
          </label>
          <button className="btn pb-2" disabled={busy} onClick={() => void loadFeed()}>Check now</button>
        </div>
        {message && <p className="mt-3 text-xs text-emerald-300">{message}</p>}
        {error && <p className="mt-3 text-xs text-rose-300">{error}</p>}
      </Card>

      <Note tone="amber" className="mb-5"><AlertTriangle className="mr-1 inline h-3.5 w-3.5" /> The scheduled job can collect links and generate drafts, but it cannot guarantee that a lecture is accurate or that a date is current. Verify every claim through the linked official source before using it for applications or exams.</Note>

      <Tabs tabs={CATEGORIES} active={tab} onChange={setTab} />

      {items.length === 0 ? (
        <Empty icon={Newspaper} title="No feed items yet" description="Click Refresh feed to import the scheduled intel JSON. If this is a fresh deployment, the first GitHub Action run may not have happened yet." action={<button className="btn btn-primary" disabled={busy} onClick={() => void loadFeed()}>Refresh feed</button>} />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {items.map((item) => {
            const Icon = categoryIcon(item.category);
            return (
              <Card key={item.id} className="flex flex-col p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-400/15 bg-sky-400/10 text-sky-300"><Icon className="h-4 w-4" /></div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold leading-snug text-white">{item.title}</div>
                      <div className="mt-1 truncate text-[11px] text-slate-500">{item.source || 'MISSION 2028'} · {fmtDate(item.published)} · {item.category}</div>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <Badge tone={statusTone(item.status || 'New')}>{item.status || 'New'}</Badge>
                    <Badge tone={statusTone(item.verification || 'Needs Verification')}>{item.verification || 'Needs Verification'}</Badge>
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">{item.summary || 'No summary was provided. Open the source to review it.'}</p>
                {item.action && <div className="mt-3 rounded-lg border border-emerald-400/15 bg-emerald-400/[0.05] px-3 py-2 text-xs leading-relaxed text-emerald-200/90"><span className="font-semibold">Next action:</span> {item.action}</div>}
                {item.tags && <div className="mt-2 text-[11px] text-slate-600">Tags: {item.tags}</div>}

                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-3">
                  {item.url && <a className="btn" href={item.url} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4" /> Open source</a>}
                  <button className="btn btn-green" onClick={() => setStatus(item, 'Saved')}><CheckCircle2 className="h-4 w-4" /> Save</button>
                  <button className="btn" onClick={() => setStatus(item, 'Reviewing')}>Reviewing</button>
                  <button className="btn" onClick={() => setStatus(item, 'Dismissed')}>Dismiss</button>
                  <button className="btn btn-primary" onClick={() => addTask(item)}><Plus className="h-4 w-4" /> Add task</button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <section className="card mt-6 p-5">
        <div className="mb-4 flex items-center justify-between"><div><div className="text-sm font-semibold text-white">Full Intel Database</div><div className="mt-1 text-xs text-slate-500">Edit, export, add or delete any feed record. Status changes made here are preserved on the next import.</div></div><Badge>{data.intel?.length ?? 0} records</Badge></div>
        <DataTable collection="intel" defaults={{ status: 'New', verification: 'Needs Verification', published: new Date().toISOString().slice(0, 10) }} />
      </section>
    </div>
  );
}
