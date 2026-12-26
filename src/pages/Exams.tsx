import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GraduationCap, NotebookPen, Timer, TrendingUp } from 'lucide-react';
import { useData } from '../lib/store';
import { mockSeries } from '../lib/metrics';
import { DataTable } from '../components/DataTable';
import { Card, Note, PageHeader, StatCard, Tabs } from '../components/ui';

const TABS = ['Exam Workspaces', 'JEE Main', 'JEE Advanced', 'MEXT', 'SAT', 'Mock Tests', 'Error Notebook'];

export function Exams() {
  const [params] = useSearchParams();
  const focus = params.get('focus');
  const initial = focus === 'JEE' ? 'JEE Main' : focus === 'SAT' ? 'SAT' : 'Exam Workspaces';
  const [tab, setTab] = useState(initial);
  const { data } = useData();
  const exams = data.exams ?? [];
  const series = mockSeries(data);
  const logs = data.examLogs ?? [];

  const examFilter = ['JEE Main', 'JEE Advanced', 'MEXT', 'SAT'].includes(tab) ? (r: any) => String(r.exam).toLowerCase().includes(tab === 'MEXT' ? 'mext' : tab.toLowerCase()) : undefined;
  const mockPredicate = tab === 'JEE Main' || tab === 'JEE Advanced' || tab === 'SAT' ? (r: any) => String(r.exam).toLowerCase().includes(tab.toLowerCase()) : tab === 'MEXT' ? (r: any) => String(r.exam).toLowerCase().includes('mext') : undefined;

  return (
    <div>
      <PageHeader eyebrow="Entrance examination preparation" title="Exam Command" description="Separate workspaces for JEE Main, JEE Advanced, MEXT Natural Sciences A and SAT, backed by mock scores, an error notebook and revision records." />
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={GraduationCap} label="Exam tracks" value={exams.length} sub="Including CBSE Class 11 and 12" />
        <StatCard icon={Timer} label="Mocks logged" value={(data.mocks ?? []).filter((m) => m.status !== 'Planned').length} sub={`${(data.mocks ?? []).filter((m) => m.status === 'Planned').length} planned`} tone="green" />
        <StatCard icon={NotebookPen} label="Open errors" value={logs.filter((l) => l.status === 'Open').length} sub="Corrections still to review" tone="amber" />
        <StatCard icon={TrendingUp} label="Scored mocks" value={series.length} sub="Real scores used in analytics" tone="blue" />
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {exams.map((e) => <Card key={e.id} className="p-4">
          <div className="flex items-start justify-between"><div className="text-sm font-semibold text-white">{e.exam}</div><span className="chip border-white/10 bg-white/5 text-slate-400">{e.status}</span></div>
          <div className="mt-1 text-[11px] text-slate-500">{e.track}</div>
          <div className="mt-3 flex items-end justify-between"><div><div className="font-mono text-2xl text-sky-300">{e.coverage ?? 0}%</div><div className="text-[11px] text-slate-600">syllabus coverage</div></div><div className="text-right text-[11px] text-slate-600"><div>Target: {e.targetScore || 'to set'}</div><div>{e.weeklyTarget || 'No weekly target'}</div></div></div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full bg-sky-400/70" style={{ width: `${e.coverage ?? 0}%` }} /></div>
        </Card>)}
      </div>

      <Note tone="amber" className="mb-5">Exam dates and registration rules are placeholders until verified. Check official notifications before using any date for planning decisions. Score charts only use mocks you have actually completed.</Note>

      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'Mock Tests' || tab === 'JEE Main' || tab === 'JEE Advanced' || tab === 'SAT' || tab === 'MEXT' ? (
        <div className="space-y-6">
          {tab !== 'Mock Tests' && <Card className="p-4"><div className="section-title mb-2">Workspace exam record</div><DataTable collection="exams" predicate={examFilter} defaults={{ status: 'Active', registration: 'Not Open', coverage: 0 }} compact /></Card>}
          <Card className="p-4"><div className="section-title mb-2">Mock test calendar & performance</div><DataTable collection="mocks" predicate={mockPredicate} defaults={{ status: 'Planned' }} compact /></Card>
        </div>
      ) : tab === 'Error Notebook' ? (
        <DataTable collection="examLogs" defaults={{ status: 'Open' }} />
      ) : (
        <DataTable collection="exams" defaults={{ status: 'Active', registration: 'Not Open', coverage: 0 }} />
      )}
    </div>
  );
}
