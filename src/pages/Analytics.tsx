import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, RadialBar, RadialBarChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Activity, BarChart3, CheckCircle2, Gauge, ShieldAlert } from 'lucide-react';
import { useData } from '../lib/store';
import { applicationReadiness, habitSeries, missionProgress, mockSeries, progressOf, subjectProgress, weeklyTaskSeries } from '../lib/metrics';
import { Card, Note, PageHeader, StatCard } from '../components/ui';

const axis = { stroke: '#475569', fontSize: 11 };
const tooltipStyle = { background: '#0a1222', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8, fontSize: 12, color: '#e2e8f0' };

function ChartCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return <Card className="p-4"><div className="mb-4"><div className="text-sm font-semibold text-white">{title}</div>{subtitle && <div className="mt-0.5 text-[11px] text-slate-500">{subtitle}</div>}</div><div className="h-60 w-full">{children}</div></Card>;
}

export function Analytics() {
  const { data } = useData();
  const subjects = subjectProgress(data);
  const weekly = weeklyTaskSeries(data);
  const mocks = mockSeries(data);
  const habits = habitSeries(data);
  const mission = missionProgress(data);
  const readiness = applicationReadiness(data);
  const skillsByCategory = Array.from(new Set((data.skills ?? []).map((s) => s.category))).map((category) => {
    const items = (data.skills ?? []).filter((s) => s.category === category);
    return { category: category.replace(' Engineering', ''), progress: progressOf(items) };
  });
  const goalData = (data.goals ?? []).slice(0, 8).map((g) => ({ name: String(g.title).split(' ')[0], full: g.title }));
  const verification = Object.values(data).flat().filter((r: any) => r.verification === 'Needs Verification').length;
  const mastered = (data.syllabus ?? []).filter((s) => s.status === 'Mastered').length;

  return (
    <div>
      <PageHeader eyebrow="Analytics" title="Progress Intelligence" description="Every number below is derived from records in the system — tasks, syllabus items, mocks, applications, habits and projects. No arbitrary progress values." />
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={Gauge} label="Mission progress" value={`${mission}%`} sub="Average across all goals" tone="green" />
        <StatCard icon={BarChart3} label="Syllabus" value={`${progressOf(data.syllabus ?? [])}%`} sub={`${mastered} topics mastered`} />
        <StatCard icon={CheckCircle2} label="Applications" value={`${readiness}%`} sub="Status + application tasks" tone="blue" />
        <StatCard icon={Activity} label="Skills" value={`${progressOf(data.skills ?? [])}%`} sub={`${(data.skills ?? []).length} tracked`} />
        <StatCard icon={ShieldAlert} label="Needs verification" value={verification} sub="Time-sensitive records" tone="amber" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard title="Subject-wise syllabus completion" subtitle="Average of theory, practice, revision and question-bank records">
          <ResponsiveContainer width="100%" height="100%"><BarChart data={subjects} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" />
            <XAxis dataKey="subject" {...axis} tickFormatter={(v: string) => v.split(' ')[0]} />
            <YAxis {...axis} domain={[0, 100]} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="progress" name="Progress %" radius={[4, 4, 0, 0]}>{subjects.map((_, i) => <Cell key={i} fill={['#4d8dff', '#34d399', '#38bdf8', '#a78bfa', '#fbbf24'][i % 5]} />)}</Bar>
          </BarChart></ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Task activity — last 7 days" subtitle="Tasks created and completed by update date">
          <ResponsiveContainer width="100%" height="100%"><LineChart data={weekly} margin={{ top: 8, right: 8, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" />
            <XAxis dataKey="date" {...axis} /><YAxis {...axis} allowDecimals={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="created" name="Created" stroke="#4d8dff" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="done" name="Completed" stroke="#34d399" strokeWidth={2} dot={false} />
          </LineChart></ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Mock score progression" subtitle="Only completed mocks with a logged score appear here">
          {mocks.length ? <ResponsiveContainer width="100%" height="100%"><LineChart data={mocks} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" />
            <XAxis dataKey="date" {...axis} /><YAxis {...axis} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="score" name="Score" stroke="#34d399" strokeWidth={2} />
            <Line type="monotone" dataKey="accuracy" name="Accuracy %" stroke="#4d8dff" strokeWidth={2} />
          </LineChart></ResponsiveContainer> : <div className="flex h-full items-center justify-center text-sm text-slate-600">No scored mocks yet. Log a completed mock in Exams → Mock Tests.</div>}
        </ChartCard>

        <ChartCard title="Habit consistency — last 14 days" subtitle="Percentage of logged habits completed each day">
          <ResponsiveContainer width="100%" height="100%"><BarChart data={habits} margin={{ top: 8, right: 8, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" />
            <XAxis dataKey="date" {...axis} /><YAxis {...axis} domain={[0, 100]} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="percent" name="Completed %" fill="#34d399" radius={[3, 3, 0, 0]} />
          </BarChart></ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Application readiness" subtitle="Application record status combined with application task completion">
          <ResponsiveContainer width="100%" height="100%"><RadialBarChart innerRadius="70%" outerRadius="100%" data={[{ name: 'Readiness', value: readiness, fill: '#4d8dff' }]} startAngle={210} endAngle={-30}>
            <RadialBar dataKey="value" cornerRadius={8} background={{ fill: 'rgba(255,255,255,.05)' }} />
            <text x="50%" y="52%" textAnchor="middle" dominantBaseline="middle" fill="#f8fafc" fontSize={32} fontFamily="JetBrains Mono">{readiness}%</text>
          </RadialBarChart></ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Skill progress by domain" subtitle="Average progress of skills within each category">
          <ResponsiveContainer width="100%" height="100%"><BarChart layout="vertical" data={skillsByCategory} margin={{ top: 8, right: 16, left: 20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)" horizontal={false} />
            <XAxis type="number" domain={[0, 100]} {...axis} /><YAxis type="category" dataKey="category" {...axis} width={90} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="progress" name="Progress %" fill="#38bdf8" radius={[0, 4, 4, 0]} />
          </BarChart></ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card className="p-4"><div className="mb-3 text-sm font-semibold text-white">Goal overview</div><div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%"><PieChart>
            <Pie data={goalData} dataKey="name" nameKey="full" outerRadius="75%" innerRadius="45%" paddingAngle={2} stroke="none">{goalData.map((_, i) => <Cell key={i} fill={['#4d8dff', '#34d399', '#38bdf8', '#a78bfa', '#fbbf24', '#f472b6', '#22d3ee', '#818cf8'][i % 8]} />)}</Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart></ResponsiveContainer>
        </div><p className="mt-2 text-center text-[11px] text-slate-600">Slice size is conceptual (goal count). Real progress is shown in the metrics above.</p></Card>

        <Card className="p-4"><div className="mb-3 text-sm font-semibold text-white">Project completion</div><div className="space-y-3">
          {(data.projects ?? []).map((p) => <div key={p.id}><div className="mb-1 flex justify-between text-xs"><span className="truncate text-slate-300">{p.title}</span><span className={p.status === 'Paused' ? 'text-amber-300' : 'text-slate-500'}>{p.status} · {p.progress ?? 0}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full" style={{ width: `${p.progress ?? 0}%`, background: p.status === 'Paused' ? '#fbbf24' : '#34d399' }} /></div></div>)}
        </div></Card>
      </div>

      <Note tone="amber" className="mt-5">Analytics reflect your local records. If a number looks wrong, update the underlying record rather than editing the chart.</Note>
    </div>
  );
}
