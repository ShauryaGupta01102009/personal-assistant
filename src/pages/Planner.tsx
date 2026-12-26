import { useState } from 'react';
import { CalendarDays, Plus } from 'lucide-react';
import { useData } from '../lib/store';
import { fmtDate, localISO, uid } from '../lib/utils';
import { Modal, PageHeader, Tabs } from '../components/ui';
import { RecordForm } from '../components/RecordForm';
import { DataTable } from '../components/DataTable';

export function Planner() {
  const [tab, setTab] = useState('Daily');
  const [open, setOpen] = useState(false);
  const { data, upsert } = useData();
  const plans = (data.plans ?? []).filter((p) => p.type === tab).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const latest = plans[0];

  return (
    <div>
      <PageHeader eyebrow="Daily · weekly · monthly planning" title="Planning" description="Execute daily, review weekly, and reset monthly. Plans are records you can edit, not static notes." actions={<button className="btn btn-primary" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New {tab.toLowerCase()} plan</button>} />
      <Tabs tabs={['Daily', 'Weekly', 'Monthly']} active={tab} onChange={setTab} />
      {latest && <div className="mb-5 rounded-xl border border-white/[0.07] bg-ink-900/70 p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white"><CalendarDays className="h-4 w-4 text-sky-300" /> Latest {tab.toLowerCase()} plan · {fmtDate(latest.date)}</div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[['Top priorities', latest.topThree], ['Goals completed', latest.wins], ['Missed / blockers', latest.misses], ['Syllabus covered', latest.syllabusCovered], ['Weak topics', latest.weakTopics], ['Upcoming deadlines', latest.deadlines], ['Next targets', latest.nextTargets], ['Reflection', latest.reflection], ["Tomorrow's priorities", latest.tomorrow]].map(([label, value]) => (
            <div key={String(label)}><div className="label">{label}</div><div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">{value || '—'}</div></div>
          ))}
        </div>
      </div>}
      <DataTable collection="plans" fixedFilter={{ type: tab }} defaults={{ type: tab, date: localISO() }} compact />
      <Modal open={open} onClose={() => setOpen(false)} title={`New ${tab.toLowerCase()} plan`}>
        <RecordForm collection="plans" defaults={{ type: tab, date: localISO() }} onSave={(v) => { upsert('plans', { ...v, id: uid() }); setOpen(false); }} onCancel={() => setOpen(false)} />
      </Modal>
    </div>
  );
}
