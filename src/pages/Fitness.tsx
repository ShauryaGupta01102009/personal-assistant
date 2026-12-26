import { useState } from 'react';
import { Activity, HeartPulse, MoonStar } from 'lucide-react';
import { useData } from '../lib/store';
import { habitConsistency } from '../lib/metrics';
import { DataTable } from '../components/DataTable';
import { Note, PageHeader, StatCard, Tabs } from '../components/ui';

export function Fitness() {
  const [tab, setTab] = useState('Activity plan');
  const { data } = useData();
  const logs = data.trainingLogs ?? [];
  const consistency = habitConsistency(data.habitLogs ?? []);
  return (
    <div>
      <PageHeader eyebrow="Fitness & personal development" title="Performance Lab" description="MMA, calisthenics, strength, mobility, football, badminton and athletics with sustainable targets, recovery, sleep and honest activity logs." />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Activity} label="Training logs" value={logs.length} sub="Sessions with duration and intensity" />
        <StatCard icon={HeartPulse} label="7-day habit check-ins" value={`${consistency.percent}%`} sub={`${consistency.done} completed logs`} tone="green" />
        <StatCard icon={MoonStar} label="Avg sleep logged" value={`${logs.length ? (logs.reduce((a, l) => a + Number(l.sleepHours || 0), 0) / logs.length).toFixed(1) : '—'}h`} tone="amber" />
      </div>
      <Note tone="amber" className="mb-5">Health first: no extreme routines. MMA training must be through qualified, supervised coaching. Prioritise sleep, hydration, recovery and gradual progression.</Note>
      <Tabs tabs={['Activity plan', 'Training log', 'Habit log', 'Fitness tasks']} active={tab} onChange={setTab} />
      {tab === 'Training log' ? <DataTable collection="trainingLogs" defaults={{ date: new Date().toISOString().slice(0, 10), intensity: 'Moderate' }} />
        : tab === 'Habit log' ? <DataTable collection="habitLogs" defaults={{ date: new Date().toISOString().slice(0, 10), completed: true }} />
        : tab === 'Fitness tasks' ? <DataTable collection="tasks" predicate={(r) => r.category === 'Fitness'} defaults={{ category: 'Fitness', status: 'Not Started' }} />
        : <DataTable collection="fitness" defaults={{ status: 'Active', progress: 0 }} />}
    </div>
  );
}
