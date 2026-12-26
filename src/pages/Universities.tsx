import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarClock, ExternalLink, ShieldCheck } from 'lucide-react';
import { useData } from '../lib/store';
import { fmtDate } from '../lib/utils';
import { DataTable } from '../components/DataTable';
import { Badge, Card, Note, PageHeader, Tabs } from '../components/ui';

const TABS = ['All pathways', 'MIT', 'MEXT / Tokyo', 'Singapore', 'India', 'Application tasks'];

export function Universities() {
  const [params] = useSearchParams();
  const focus = params.get('focus');
  const initial = focus === 'MIT' ? 'MIT' : focus === 'MEXT' ? 'MEXT / Tokyo' : 'All pathways';
  const [tab, setTab] = useState(initial);
  const { data } = useData();
  const apps = data.universities ?? [];

  const predicate = tab === 'MIT' ? (r: any) => String(r.university).includes('MIT')
    : tab === 'MEXT / Tokyo' ? (r: any) => /Tokyo|MEXT/i.test(String(r.university))
    : tab === 'Singapore' ? (r: any) => /NUS|NTU|SUTD|Singapore/i.test(String(r.university))
    : tab === 'India' ? (r: any) => /IIT|NIT|India/i.test(String(r.university))
    : undefined;

  return (
    <div>
      <PageHeader eyebrow="University application command center" title="Applications" description="Track MIT, MEXT / University of Tokyo, Singapore and Indian engineering pathways. Every requirement and date is editable and must be checked against official sources before use." />
      <Note tone="amber" className="mb-5">Application deadlines are intentionally blank. Nothing here is an official requirement until you verify it and set the last-verified date on the record. Official links are seeded in Settings → Resource Library.</Note>

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {apps.map((u) => <Card key={u.id} className="card-hover p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0"><div className="truncate text-sm font-semibold text-white">{u.university}</div><div className="text-[11px] text-slate-500">{u.country} · {u.cycle}</div></div>
            <Badge>{u.status}</Badge>
          </div>
          <div className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-400">{u.degree || u.program}</div>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" /> {u.deadline ? fmtDate(u.deadline) : 'Deadline unverified'}</span>
            <span className="inline-flex items-center gap-1 text-amber-300/80"><ShieldCheck className="h-3.5 w-3.5" /> {u.verification}</span>
          </div>
          {u.officialLink && <a href={u.officialLink} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs text-sky-300 hover:underline">Official source <ExternalLink className="h-3 w-3" /></a>}
        </Card>)}
      </div>

      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'Application tasks' ? (
        <DataTable collection="tasks" fixedFilter={{ category: 'Applications' }} defaults={{ category: 'Applications', status: 'Not Started', priority: 'High', deadlineType: 'Suggested' }} />
      ) : (
        <DataTable collection="universities" predicate={predicate} defaults={{ status: 'Research', verification: 'Needs Verification', country: 'India', cycle: '2028', interview: 'Not Applicable' }} />
      )}
    </div>
  );
}
