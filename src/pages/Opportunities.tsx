import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, CheckCircle2, ClipboardCopy, ExternalLink, FileCheck2, Mail, Plus,
  RefreshCw, Rocket, Search, ShieldAlert, Sparkles, Trophy,
} from 'lucide-react';
import type { AnyRecord } from '../lib/types';
import { useData } from '../lib/store';
import { addDays, fmtDate, localISO, makeRecord, statusTone, truncate } from '../lib/utils';
import { Badge, Card, Empty, Modal, Note, PageHeader, StatCard, Tabs } from '../components/ui';
import { RecordForm } from '../components/RecordForm';

const ELIGIBILITY_TABS = ['All', 'Strong match', 'Verify eligibility', 'Save for later', 'Preparing', 'Applied', 'Saved', 'Dismissed'];
const CATEGORIES = ['All', 'Competition', 'Hackathon', 'Workshop', 'Internship', 'Research Programme', 'Scholarship', 'Olympiad', 'Programme / Bootcamp', 'Open Source', 'Portal', 'Other'];
const KEEP_STATES = ['Preparing', 'Applied', 'Saved', 'Dismissed', 'Reviewing'];

const DEFAULT_CHECKLIST = [
  'Class 10 CBSE marksheet (89.50%)',
  'Class 11 school ID / enrolment proof',
  'Passport-size photo',
  'Parent / guardian consent (needed for minors)',
  '1-page student resume / profile summary',
  'Achievement certificates (WRO regional 1st, national rank 20, FIT 1 German)',
  'Project abstract (ThermoVolt, MittiFlow, AI in Public Policy, Her Haven, Iris)',
  'Working email and phone number',
  'Official deadline verified on organiser website',
];

const defaultFeedUrl = () => new URL('opportunities/feed.json', document.baseURI).toString();

function lines(value: any): string[] {
  return String(value ?? '').split('\n').map((s) => s.trim()).filter(Boolean);
}

function isGoogleForm(url = '') {
  return /docs\.google\.com\/forms\//i.test(url);
}

function matchTone(eligibility = '') {
  if (eligibility === 'Strong match') return 'text-emerald-300 bg-emerald-400/10 border-emerald-400/20';
  if (eligibility === 'Verify eligibility') return 'text-amber-300 bg-amber-400/10 border-amber-400/20';
  return 'text-slate-400 bg-white/5 border-white/10';
}

export function Opportunities() {
  const { data, settings, upsert, bulkUpsert, setSetting } = useData();
  const [tab, setTab] = useState('All');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [prepItem, setPrepItem] = useState<AnyRecord | null>(null);
  const [verifyItem, setVerifyItem] = useState<AnyRecord | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [copied, setCopied] = useState('');
  const dataRef = useRef(data);
  dataRef.current = data;

  const feedUrl = settings.opportunityFeedUrl?.trim() || defaultFeedUrl();

  const loadFeed = useCallback(async () => {
    setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch(feedUrl, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Feed request failed (${response.status}). Check the feed URL and that the site is deployed.`);
      const payload: any = await response.json();
      const incoming: any[] = Array.isArray(payload?.items) ? payload.items : [];
      if (!incoming.length) throw new Error('The feed loaded but contained no opportunities.');

      const existing = dataRef.current.opportunities ?? [];
      const byId = new Map(existing.map((item) => [String(item.id), item]));
      const merged = incoming.map((raw) => {
        const id = String(raw.id || `manual-${Date.now()}`);
        const prev = byId.get(id);
        return {
          ...raw,
          id,
          status: prev && KEEP_STATES.includes(prev.status) ? prev.status : raw.status || 'New',
          verification: prev?.verification === 'Verified' ? 'Verified' : raw.verification || 'Needs Verification',
          verifiedDeadline: prev?.verifiedDeadline ?? '',
          lastVerified: prev?.lastVerified ?? '',
          officialUrl: prev?.officialUrl || raw.officialUrl || raw.url || '',
          checklist: prev?.checklist ?? '',
          prepText: prev?.prepText ?? '',
          prefillEntries: prev?.prefillEntries ?? '',
          notes: prev?.notes ?? '',
          createdAt: prev?.createdAt ?? new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          feedImported: true,
        };
      });
      const changed = merged.filter((next) => {
        const prev = byId.get(String(next.id));
        return !prev || prev.title !== next.title || prev.summary !== next.summary || prev.eligibility !== next.eligibility || prev.matchScore !== next.matchScore;
      });
      if (changed.length) bulkUpsert('opportunities', changed);
      setSetting('lastOpportunityImport', new Date().toISOString());
      setMessage(`${incoming.length} opportunities scanned · ${changed.length} new or updated. Your saved, preparing and applied choices were kept.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [bulkUpsert, feedUrl, setSetting]);

  useEffect(() => {
    if (settings.autoImportOpportunities === false) return;
    void loadFeed();
    const timer = window.setInterval(() => void loadFeed(), 30 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [settings.autoImportOpportunities, loadFeed]);

  const all = useMemo(() => (data.opportunities ?? []).sort((a, b) => {
    if (tab === 'Applied' || tab === 'Preparing') {
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    }
    return (Number(b.matchScore) || 0) - (Number(a.matchScore) || 0) || String(b.published || '').localeCompare(String(a.published || ''));
  }), [data.opportunities, tab]);

  const items = useMemo(() => all.filter((item) => {
    const eligibleOk = tab === 'All'
      || (tab === 'Applied' || tab === 'Preparing' || tab === 'Saved' || tab === 'Dismissed' ? item.status === tab : item.eligibility === tab);
    const catOk = category === 'All' || item.category === category;
    const q = query.trim().toLowerCase();
    const searchOk = !q || `${item.title || ''} ${item.summary || ''} ${item.tags || ''} ${item.source || ''} ${item.notes || ''}`.toLowerCase().includes(q);
    return eligibleOk && catOk && searchOk;
  }), [all, tab, category, query]);

  const strongCount = all.filter((r) => r.eligibility === 'Strong match').length;
  const appliedCount = all.filter((r) => r.status === 'Applied' || r.status === 'Preparing').length;
  const verifiedCount = all.filter((r) => r.verification === 'Verified').length;

  const setStatus = (item: AnyRecord, status: string) => {
    upsert('opportunities', { ...item, status });
    setMessage(`Marked “${truncate(item.title, 46)}” as ${status}.`);
  };

  const highlights = useMemo(() => {
    const itemsList: string[] = [];
    (data.achievements ?? []).forEach((r: AnyRecord) => { if (r.title) itemsList.push(String(r.title)); });
    (data.projects ?? []).forEach((r: AnyRecord) => { if (r.title) itemsList.push(String(r.title)); });
    (data.skills ?? []).forEach((r: AnyRecord) => { if (r.skill && r.level !== 'Beginner') itemsList.push(`${r.skill} (${r.level})`); });
    return itemsList.slice(0, 7);
  }, [data.achievements, data.projects, data.skills]);

  const buildPrepText = (item: AnyRecord) => {
    const name = settings.studentName && settings.studentName !== 'Mission Owner' ? settings.studentName : '[Your full name]';
    const interests = lines((item.interestTags || '').toString().includes(',') ? String(item.interestTags).split(',') : item.interestTags).join(', ');
    return [
      `Application draft — ${item.title || 'Opportunity'}`,
      '',
      `Hello,`,
      `My name is ${name}. I am a ${settings.session || 'Class 11 CBSE PCM'} student based in India, and I would like to apply for ${item.title || 'this opportunity'}.`,
      '',
      `Why I am a strong fit:`,
      ...(highlights.length ? highlights.map((h) => `• ${h}`) : ['• Add your verified achievements and projects here from the app trackers.']),
      ...(interests ? [`• Relevant interests shown by the matcher: ${interests}`] : []),
      '',
      `I will confirm the official eligibility rules, age/class requirements and deadline on the organiser's website before submitting.`,
      `Thank you for considering my application.`,
      '',
      `Note: Because I am a school student (minor), I may need parent/guardian consent and a school verification letter. Attach certificates only if the official form asks for them.`,
    ].join('\n');
  };

  const openPrep = (item: AnyRecord) => {
    setPrepItem({
      ...item,
      checklist: item.checklist || DEFAULT_CHECKLIST.map((c) => `[ ] ${c}`).join('\n'),
      prepText: item.prepText || buildPrepText(item),
    });
    setCopied('');
  };

  const savePrep = (patch: Record<string, any>) => {
    if (!prepItem) return;
    const next = { ...prepItem, ...patch, status: prepItem.status === 'New' ? 'Preparing' : prepItem.status };
    setPrepItem(next);
    upsert('opportunities', next);
  };

  const toggleCheck = (index: number) => {
    if (!prepItem) return;
    const rows = lines(prepItem.checklist).map((row, i) => {
      if (i !== index) return row;
      return row.startsWith('[x] ') ? row.replace(/^\[x\] /, '[ ] ') : row.replace(/^\[ \] /, '[x] ').replace(/^([^[])/, '[x] $1');
    });
    savePrep({ checklist: rows.join('\n') });
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      window.setTimeout(() => setCopied(''), 2200);
    } catch {
      setError('Copy failed — select the text manually and press Ctrl + C.');
    }
  };

  const trackApplication = (item: AnyRecord) => {
    const due = item.verifiedDeadline || addDays(3);
    upsert('opportunities', { ...item, status: 'Applied' });
    upsert('tasks', makeRecord({
      title: `Apply: ${item.title}`,
      category: 'Applications',
      priority: item.priority || 'Medium',
      status: 'Not Started',
      startDate: localISO(),
      dueDate: due,
      deadlineType: item.verifiedDeadline ? 'Official' : 'Suggested',
      description: String(item.summary || '').slice(0, 1200),
      nextAction: 'Verify the official deadline and Class 11 eligibility, fill the form, then save confirmation.',
      notes: `Opportunity: ${item.title}\nOfficial link: ${item.officialUrl || item.url || '—'}\nVerification: ${item.verification || 'Needs Verification'}`,
    }));
    setPrepItem(null);
    setMessage(`Tracked as an application and added a Master Task (${item.verifiedDeadline ? 'verified deadline' : 'suggested 3-day review'}).`);
  };

  const prefillEntries = (item: AnyRecord): Array<{ id: string; value: string }> => {
    try {
      const parsed = JSON.parse(item.prefillEntries || '[]');
      return Array.isArray(parsed) && parsed.length ? parsed : [{ id: '', value: '' }];
    } catch { return [{ id: '', value: '' }]; }
  };

  const formUrl = (item: AnyRecord) => (isGoogleForm(item.officialUrl) ? item.officialUrl : isGoogleForm(item.url) ? item.url : '');
  const prefillLink = (item: AnyRecord, entries: Array<{ id: string; value: string }>) => {
    const base = formUrl(item).split('?')[0];
    const params = new URLSearchParams();
    entries.forEach((e) => { if (e.id.trim()) params.append(`entry.${e.id.trim()}`, e.value || ''); });
    const qs = params.toString();
    return qs ? `${base}?${qs}` : '';
  };

  return (
    <div>
      <PageHeader eyebrow="Opportunity Agent" title="Find & prepare opportunities" description="A daily agent that scans for programmes, workshops, internships, competitions, hackathons, olympiads and scholarships — both in your interest fields and beyond — then checks how well each fits your Class 11 profile and prepares your application kit." actions={
        <>
          <button className="btn" onClick={() => setShowAdd(true)}><Plus className="h-4 w-4" /> Add manually</button>
          <button className="btn btn-primary" disabled={busy} onClick={() => void loadFeed()}><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} /> {busy ? 'Scanning…' : 'Scan now'}</button>
        </>
      } />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Rocket} label="Opportunities found" value={all.length} sub={`${settings.lastOpportunityImport ? `Last scan ${fmtDate(settings.lastOpportunityImport.slice(0, 10))}` : 'Not scanned yet'}`} />
        <StatCard icon={Trophy} label="Strong matches" value={strongCount} sub="Interest + Class 11 signals" tone="green" />
        <StatCard icon={FileCheck2} label="In progress / applied" value={appliedCount} sub="Tracked in Master Tasks" tone="blue" />
        <StatCard icon={ShieldAlert} label="Verified details" value={verifiedCount} sub="Everything else: Needs Verification" tone="amber" />
      </div>

      <Note className="mb-5" tone="amber">
        <strong>Safe by design:</strong> this agent never logs into websites with your passwords, bypasses CAPTCHAs or submits forms on your behalf. It finds opportunities, scores eligibility, prepares your text and checklist, pre-fills Google Forms where possible, and opens the official page — <strong>you click the final Submit</strong>. Every date and rule stays <em>Needs Verification</em> until you check the official source.
      </Note>

      {message && <div className="mb-4 rounded-lg border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-2 text-xs text-emerald-200">{message}</div>}
      {error && <div className="mb-4 rounded-lg border border-rose-400/25 bg-rose-400/[0.07] px-3 py-2 text-xs text-rose-200">{error}</div>}

      <Card className="mb-5 p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-600" />
            <input className="input pl-9" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title, interest, organiser or note…" />
          </div>
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
          <span>Feed: {feedUrl}</span>
          <label className="flex items-center gap-1.5">
            <input type="checkbox" className="accent-sky-400" checked={settings.autoImportOpportunities !== false} onChange={(e) => setSetting('autoImportOpportunities', e.target.checked)} />
            Auto-scan on open
          </label>
          <Link to="/settings" className="text-sky-300 underline">Feed settings</Link>
        </div>
      </Card>

      <Tabs tabs={ELIGIBILITY_TABS} active={tab} onChange={setTab} />

      {!items.length ? (
        <Empty icon={Rocket} title="No opportunities in this filter" description="Click Scan now to load the daily agent results, or switch to another tab." action={<button className="btn btn-primary" disabled={busy} onClick={() => void loadFeed()}><RefreshCw className="h-4 w-4" /> Scan now</button>} />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {items.map((item) => {
            const sourceLink = item.officialUrl || item.url || '';
            return (
              <Card key={item.id} className="flex flex-col p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className={matchTone(item.eligibility)}>{item.eligibility || 'Verify eligibility'}</Badge>
                  <Badge>{item.category || 'Other'}</Badge>
                  <Badge tone={statusTone(item.verification || 'Needs Verification')}>{item.verification || 'Needs Verification'}</Badge>
                  <span className="ml-auto font-mono text-xs text-slate-500">{Number(item.matchScore) || 0}% match</span>
                </div>

                <h2 className="mt-3 text-sm font-semibold leading-snug text-white sm:text-base">{item.title}</h2>
                <div className="mt-1 text-[11px] text-slate-500">{item.source || '—'} · {item.published ? fmtDate(String(item.published).slice(0, 10)) : '—'}</div>
                {item.summary && <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-slate-400">{item.summary}</p>}

                {item.aiNote && <div className="mt-2.5 rounded-lg border border-sky-400/15 bg-sky-400/[0.05] px-3 py-2 text-[11px] leading-relaxed text-sky-200/90"><Sparkles className="mr-1 inline h-3 w-3" /> {item.aiNote}</div>}

                {lines(item.matchReasons || (item.interestTags || '').toString().split(',')).length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {lines(item.matchReasons || (item.interestTags || '').toString().split(',')).slice(0, 3).map((r, i) => (
                      <span key={i} className="rounded-md border border-emerald-400/15 bg-emerald-400/[0.05] px-2 py-0.5 text-[10px] text-emerald-200/80">✓ {r}</span>
                    ))}
                  </div>
                )}

                {lines(item.blockers).length > 0 && (
                  <div className="mt-2 rounded-lg border border-amber-400/20 bg-amber-400/[0.05] px-2.5 py-2 text-[11px] text-amber-200/90">
                    <AlertTriangle className="mr-1 inline h-3 w-3" /> {lines(item.blockers).slice(0, 2).join(' · ')}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                  <span>Deadline: <strong className={item.verifiedDeadline ? 'text-emerald-300' : 'text-amber-300'}>{item.verifiedDeadline ? fmtDate(item.verifiedDeadline) : 'Needs Verification'}</strong></span>
                  {item.lastVerified && <span>Verified {fmtDate(item.lastVerified)}</span>}
                  {item.status && item.status !== 'New' && <Badge tone={statusTone(item.status)}>{item.status}</Badge>}
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.06] pt-3">
                  {sourceLink && <a className="btn btn-xs" href={sourceLink} target="_blank" rel="noreferrer"><ExternalLink className="h-3.5 w-3.5" /> Open official page</a>}
                  <button className="btn btn-xs btn-primary" onClick={() => openPrep(item)}><FileCheck2 className="h-3.5 w-3.5" /> Prepare application</button>
                  <button className="btn btn-xs" onClick={() => { setVerifyItem(item); setCopied(''); }}><CheckCircle2 className="h-3.5 w-3.5" /> Verify details</button>
                  {item.status !== 'Applied' && <button className="btn btn-xs" onClick={() => trackApplication(item)}>Track as applied</button>}
                  {item.status !== 'Saved' && <button className="btn btn-xs" onClick={() => setStatus(item, 'Saved')}>Save</button>}
                  {item.status !== 'Dismissed' && <button className="btn btn-xs text-slate-500" onClick={() => setStatus(item, 'Dismissed')}>Dismiss</button>}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Application preparation modal */}
      <Modal open={Boolean(prepItem)} onClose={() => setPrepItem(null)} title="Application kit" wide>
        {prepItem && (() => {
          const entries = prefillEntries(prepItem);
          const gform = formUrl(prepItem);
          const prefilled = prefillLink(prepItem, entries);
          const checked = lines(prepItem.checklist).filter((l) => l.startsWith('[x] ')).length;
          const totalCheck = lines(prepItem.checklist).length;
          return (
            <div className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2"><Badge className={matchTone(prepItem.eligibility)}>{prepItem.eligibility}</Badge><Badge>{prepItem.category}</Badge><Badge tone={statusTone(prepItem.verification || 'Needs Verification')}>{prepItem.verification || 'Needs Verification'}</Badge></div>
                <h3 className="mt-2 text-base font-semibold text-white">{prepItem.title}</h3>
                <p className="mt-1 text-xs text-slate-400">Deadline: <strong className="text-amber-300">{prepItem.verifiedDeadline ? fmtDate(prepItem.verifiedDeadline) : 'Needs Verification — confirm on the official page'}</strong></p>
                {(prepItem.officialUrl || prepItem.url) && <a className="mt-2 inline-flex items-center gap-1.5 text-xs text-sky-300 underline" href={prepItem.officialUrl || prepItem.url} target="_blank" rel="noreferrer"><ExternalLink className="h-3.5 w-3.5" /> Open official registration page</a>}
              </div>

              <Note tone="amber">Check the official page for age/class rules, deadlines, fees and documents before submitting. Your kit is saved on this device; no password or automatic submission is involved.</Note>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <div className="label !mb-0">1 · Ready-to-paste application text</div>
                  <button className="btn btn-xs" onClick={() => void copyText(String(prepItem.prepText || ''), 'text')}><ClipboardCopy className="h-3.5 w-3.5" /> {copied === 'text' ? 'Copied!' : 'Copy text'}</button>
                </div>
                <textarea className="input min-h-[220px] font-mono text-xs" value={prepItem.prepText || ''} onChange={(e) => savePrep({ prepText: e.target.value })} />
                <div className="mt-1.5 text-[11px] text-slate-500">Built from your tracked achievements, projects and skills. Edit it to match each form's word limit.</div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <div className="label !mb-0">2 · Document checklist ({checked}/{totalCheck})</div>
                </div>
                <div className="space-y-1.5 rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
                  {lines(prepItem.checklist).map((row, i) => (
                    <label key={i} className="flex cursor-pointer items-start gap-2 text-xs text-slate-300">
                      <input type="checkbox" className="mt-0.5 accent-emerald-400" checked={row.startsWith('[x] ')} onChange={() => toggleCheck(i)} />
                      <span>{row.replace(/^\[[ x]\] /, '')}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div className="label">3 · Email of intent (optional)</div>
                <div className="space-y-2">
                  <input className="input" placeholder="Organiser email (copy from official site)" value={prepItem.organiserEmail || ''} onChange={(e) => savePrep({ organiserEmail: e.target.value })} />
                  <a className="btn btn-xs" href={`mailto:${encodeURIComponent(prepItem.organiserEmail || '')}?subject=${encodeURIComponent(`Enquiry / application: ${prepItem.title}`)}&body=${encodeURIComponent(String(prepItem.prepText || ''))}`}><Mail className="h-3.5 w-3.5" /> Open in email app</a>
                </div>
              </div>

              <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
                <div className="label">4 · Google Form pre-fill (optional, advanced)</div>
                {gform ? (
                  <div className="space-y-2">
                    <p className="text-[11px] leading-relaxed text-slate-500">This form is a Google Form. If you know a field's entry ID (from the form's HTML <code>name="entry.123456"</code>), add it below to build a link with that field already filled.</p>
                    {entries.map((entry, i) => (
                      <div key={i} className="grid grid-cols-[140px_1fr] gap-2">
                        <input className="input" placeholder="entry ID (digits)" value={entry.id} onChange={(e) => {
                          const next = [...entries]; next[i] = { ...next[i], id: e.target.value };
                          savePrep({ prefillEntries: JSON.stringify(next) });
                        }} />
                        <input className="input" placeholder="Value to pre-fill" value={entry.value} onChange={(e) => {
                          const next = [...entries]; next[i] = { ...next[i], value: e.target.value };
                          savePrep({ prefillEntries: JSON.stringify(next) });
                        }} />
                      </div>
                    ))}
                    <div className="flex flex-wrap gap-2">
                      <button className="btn btn-xs" onClick={() => savePrep({ prefillEntries: JSON.stringify([...entries, { id: '', value: '' }]) })}><Plus className="h-3.5 w-3.5" /> Add field</button>
                      {prefilled && <>
                        <button className="btn btn-xs" onClick={() => void copyText(prefilled, 'link')}><ClipboardCopy className="h-3.5 w-3.5" /> {copied === 'link' ? 'Copied!' : 'Copy pre-filled link'}</button>
                        <a className="btn btn-xs btn-primary" href={prefilled} target="_blank" rel="noreferrer"><ExternalLink className="h-3.5 w-3.5" /> Open pre-filled form</a>
                      </>}
                    </div>
                  </div>
                ) : <p className="text-[11px] leading-relaxed text-slate-500">The official link is not a Google Form, so fields cannot be pre-filled automatically. Use the copied application text and checklist on the official form.</p>}
              </div>

              <div>
                <div className="label">My notes (saved on this device)</div>
                <textarea className="input min-h-[70px]" placeholder="e.g. Checked official site on 26 Dec — open for Class 11, fee ₹…" value={prepItem.notes || ''} onChange={(e) => savePrep({ notes: e.target.value })} />
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-white/[0.07] pt-4">
                <button className="btn" onClick={() => setPrepItem(null)}>Close</button>
                <button className="btn btn-primary" onClick={() => trackApplication(prepItem)}>Track as applied + create task</button>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Verify details modal */}
      <Modal open={Boolean(verifyItem)} onClose={() => setVerifyItem(null)} title="Verify official details">
        {verifyItem && <div className="space-y-4">
          <p className="text-xs leading-relaxed text-slate-400">Only mark <strong>Verified</strong> after checking the organiser's official website. Never trust a third-party date without confirming it there.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label">Verification</label><select className="input" value={verifyItem.verification || 'Needs Verification'} onChange={(e) => setVerifyItem({ ...verifyItem, verification: e.target.value, lastVerified: e.target.value === 'Verified' ? localISO() : '' })}><option>Needs Verification</option><option>Verified</option><option>Estimated</option></select></div>
            <div><label className="label">Official deadline (YYYY-MM-DD)</label><input className="input" type="date" value={String(verifyItem.verifiedDeadline || '').slice(0, 10)} onChange={(e) => setVerifyItem({ ...verifyItem, verifiedDeadline: e.target.value })} /></div>
          </div>
          <div><label className="label">Official registration URL</label><input className="input" value={verifyItem.officialUrl || ''} onChange={(e) => setVerifyItem({ ...verifyItem, officialUrl: e.target.value })} /></div>
          <div><label className="label">Notes</label><textarea className="input min-h-[80px]" value={verifyItem.notes || ''} onChange={(e) => setVerifyItem({ ...verifyItem, notes: e.target.value })} /></div>
          <div className="flex justify-end gap-2">
            <button className="btn" onClick={() => setVerifyItem(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => { upsert('opportunities', verifyItem); setVerifyItem(null); setMessage('Verification details saved.'); }}>Save verification</button>
          </div>
        </div>}
      </Modal>

      {/* Manual add modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add an opportunity manually">
        <RecordForm collection="opportunities" defaults={{ status: 'New', eligibility: 'Verify eligibility', verification: 'Needs Verification', deadline: 'Needs Verification' }} onSave={(values) => {
          upsert('opportunities', makeRecord(values));
          setShowAdd(false);
          setMessage('Opportunity added to your tracker.');
        }} onCancel={() => setShowAdd(false)} />
      </Modal>
    </div>
  );
}
