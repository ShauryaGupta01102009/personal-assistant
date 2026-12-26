import { useState } from 'react';
import { FlaskConical, NotebookPen, PauseCircle } from 'lucide-react';
import { useData } from '../lib/store';
import { DataTable } from '../components/DataTable';
import { Note, PageHeader, StatCard, Tabs } from '../components/ui';

export function Research() {
  const [tab, setTab] = useState('Projects');
  const { data } = useData();
  const projects = data.projects ?? [];
  return (
    <div>
      <PageHeader eyebrow="Research & innovation" title="Project Manager" description="Every project from problem statement to data, results and documentation — with an honest progress percentage and a dated research journal." />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard icon={FlaskConical} label="Projects" value={projects.length} sub={`${projects.filter((p) => p.status === 'Active').length} active`} />
        <StatCard icon={NotebookPen} label="Journal entries" value={(data.journal ?? []).length} tone="green" />
        <StatCard icon={PauseCircle} label="Paused" value={projects.filter((p) => p.status === 'Paused').length} sub="DischargeGuard remains paused" tone="amber" />
      </div>
      <Note tone="amber" className="mb-5">DischargeGuard is paused because the projected implementation cost was too high. Reactivate it manually only after a new feasibility review. Concepts are not presented as shipped products.</Note>
      <Tabs tabs={['Projects', 'Research Journal', 'Research tasks']} active={tab} onChange={setTab} />
      {tab === 'Research Journal' ? <DataTable collection="journal" defaults={{ date: new Date().toISOString().slice(0, 10) }} />
        : tab === 'Research tasks' ? <DataTable collection="tasks" predicate={(r) => r.category === 'Research'} defaults={{ category: 'Research', status: 'Not Started' }} />
        : <DataTable collection="projects" defaults={{ status: 'Planned', progress: 0 }} />}
    </div>
  );
}
