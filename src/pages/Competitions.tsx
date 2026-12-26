import { useState } from 'react';
import { useData } from '../lib/store';
import { DataTable } from '../components/DataTable';
import { Card, Note, PageHeader, StatCard, Tabs } from '../components/ui';
import { Trophy, Medal, CalendarClock } from 'lucide-react';

export function Competitions() {
  const [tab, setTab] = useState('Competitions');
  const { data } = useData();
  const comps = data.competitions ?? [];
  return (
    <div>
      <PageHeader eyebrow="Competitions & achievements" title="Competition Command" description="Robotics, research and innovation opportunities with roles, deliverables, results and evidence." />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Trophy} label="Competitions tracked" value={comps.length} sub="WRO, NRL, IRIS/ISEF and more" />
        <StatCard icon={Medal} label="Achievements recorded" value={(data.achievements ?? []).length} tone="green" />
        <StatCard icon={CalendarClock} label="Dated submissions" value={comps.filter((c) => c.submissionDeadline || c.eventDate).length} sub="Add dates from official announcements" tone="amber" />
      </div>
      <Note tone="amber" className="mb-5">Reported achievements (WRO regional first, national rank 20, FIT 1 German) are recorded with empty evidence fields. Add certificates or official result links before using them in applications.</Note>
      <Tabs tabs={['Competitions', 'Achievements', 'Related tasks']} active={tab} onChange={setTab} />
      {tab === 'Achievements' ? <DataTable collection="achievements" defaults={{ type: 'Award' }} />
        : tab === 'Related tasks' ? <DataTable collection="tasks" predicate={(r) => r.category === 'Competitions'} defaults={{ category: 'Competitions', status: 'Not Started' }} />
        : <div className="space-y-4">
          <Card className="p-4"><div className="text-sm font-semibold text-white">Leadership snapshot</div><p className="mt-1 text-xs leading-relaxed text-slate-500">GearXcode: captain and drive strategist, documentation lead, 3D-print manufacturing and mechanical/electrical assistance. Team roles span CAD, mechanics, electronics, programming, scouting/marketing, human-player roles and pit operations.</p></Card>
          <DataTable collection="competitions" defaults={{ status: 'Planned', progress: 0 }} />
        </div>}
    </div>
  );
}
