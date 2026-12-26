import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity, ArrowRight, BookOpen, BriefcaseBusiness, CalendarClock, CheckCircle2, ChevronRight, Circle,
  Cpu, Dumbbell, Flag, FlaskConical, Globe2, GraduationCap, Languages, Plus, Rocket, Sparkles, Target, Trophy,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { AnyRecord } from '../lib/types';
import { useData } from '../lib/store';
import { daysUntil, fmtDate, localISO, priorityTone, statusTone, uid } from '../lib/utils';
import { applicationReadiness, goalProgress, habitConsistency, missionProgress, progressOf, taskStats } from '../lib/metrics';
import { Badge, Card, Modal, Note, PageHeader, Progress, StatCard } from '../components/ui';
import { RecordForm } from '../components/RecordForm';

const goalIcons: Record<string, ComponentType<{ className?: string }>> = {
  'MIT Admission': Globe2, 'MEXT / University of Tokyo': Flag, 'JEE Main & Advanced': GraduationCap,
  'Class 11 & 12 Academic Excellence': BookOpen, 'SAT Preparation': Target, 'Research & Competitions': Trophy,
  'Engineering Skills': Cpu, Entrepreneurship: BriefcaseBusiness, 'Japanese Language': Languages,
  'Fitness & Discipline': Dumbbell, 'Personal Branding': Sparkles,
};

export function Dashboard() {
  const { data, settings, upsert } = useData();
  const navigate = useNavigate();
  const [modal, setModal] = useState<'task' | 'deadline' | 'study' | null>(null);
  const [detail, setDetail] = useState<AnyRecord | null>(null);
  const tasks = data.tasks ?? [];
  const stats = taskStats(tasks);
  const today = localISO();
  const missionDays = daysUntil(settings.missionDate);

  const todayTasks = useMemo(() => tasks.filter((t) => (t.dueDate ?? '') <= today && t.status !== 'Done').sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate))).slice(0, 8), [tasks, today]);
  const deadlines = useMemo(() => {
    const items: Array<{ title: string; date: string; kind: string; to: string }> = [];
    tasks.filter((t) => t.status !== 'Done' && t.dueDate && t.dueDate > today).forEach((t) => items.push({ title: t.title, date: t.dueDate, kind: t.deadlineType ?? 'Task', to: '/tasks' }));
    (data.competitions ?? []).filter((c) => c.status !== 'Completed' && (c.submissionDeadline || c.eventDate)).forEach((c) => items.push({ title: c.name, date: c.submissionDeadline || c.eventDate, kind: 'Competition', to: '/competitions' }));
    (data.universities ?? []).filter((u) => u.deadline).forEach((u) => items.push({ title: `${u.university} application`, date: u.deadline, kind: 'University', to: '/universities' }));
    (data.exams ?? []).filter((e) => e.targetDate && /^\d{4}-\d{2}-\d{2}$/.test(e.targetDate)).forEach((e) => items.push({ title: e.exam, date: e.targetDate, kind: 'Exam', to: '/exams' }));
    return items.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8);
  }, [tasks, data.competitions, data.universities, data.exams, today]);

  const habits = data.habits ?? [];
  const todayLogs = (data.habitLogs ?? []).filter((l) => l.date === today);
  const habitPct = habitConsistency(data.habitLogs ?? []);
  const toggleHabit = (habit: string) => {
    const existing = todayLogs.find((l) => l.habit === habit);
    if (existing) upsert('habitLogs', { ...existing, completed: !existing.completed });
    else upsert('habitLogs', { id: uid(), date: today, habit, completed: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  };

  const goalCards = data.goals ?? [];
  const mission = missionProgress(data);

  return (
    <div className="space-y-7">
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-br from-ink-850 via-ink-900 to-ink-950 p-5 sm:p-7">
        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-emerald-400/[0.06] blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="section-title mb-2 flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Command Center · {settings.session}</div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{settings.missionTitle}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">Build an exceptional engineering, research and entrepreneurship profile before undergraduate admission in 2028. Progress here is calculated from the records you actually maintain.</p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Mission target</div>
              <div className="mt-1 font-mono text-xl text-white">{fmtDate(settings.missionDate)}</div>
              <div className="text-xs text-emerald-300">{missionDays !== null && missionDays >= 0 ? `${missionDays} days remaining` : 'Target passed — update in Settings'}</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Overall progress</div>
              <div className="mt-1 font-mono text-xl text-white">{mission}%</div>
              <Progress value={mission} className="mt-2 w-28" color="#34d399" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <StatCard icon={BookOpen} label="Academic coverage" value={`${progressOf(data.syllabus ?? [])}%`} sub={`${(data.syllabus ?? []).filter((s) => s.status === 'Mastered').length} topics mastered`} />
        <StatCard icon={Globe2} label="Applications" value={`${applicationReadiness(data)}%`} sub={`${(data.universities ?? []).length} tracked pathways`} tone="green" />
        <StatCard icon={Cpu} label="Skill mastery" value={`${progressOf(data.skills ?? [])}%`} sub={`${(data.skills ?? []).length} skills in roadmap`} />
        <StatCard icon={FlaskConical} label="Project progress" value={`${progressOf(data.projects ?? [])}%`} sub={`${(data.projects ?? []).filter((p) => p.status !== 'Paused').length} active projects`} tone="green" />
        <StatCard icon={CheckCircle2} label="Task completion" value={`${stats.completion}%`} sub={`${stats.done}/${stats.total} records done`} tone="amber" />
        <StatCard icon={Activity} label="7-day consistency" value={`${habitPct.percent}%`} sub={`${habitPct.done} habit check-ins logged`} tone="amber" />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="p-4 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div><div className="section-title">Today's command center</div><h2 className="mt-1 text-lg font-semibold text-white">Execute the day</h2></div>
            <div className="flex gap-2">
              <button className="btn btn-primary" onClick={() => setModal('task')}><Plus className="h-4 w-4" /> Task</button>
              <button className="btn" onClick={() => setModal('deadline')}><CalendarClock className="h-4 w-4" /> Deadline</button>
              <button className="btn hidden sm:inline-flex" onClick={() => setModal('study')}><BookOpen className="h-4 w-4" /> Study session</button>
            </div>
          </div>
          {todayTasks.length === 0 ? <Note>Every task due today is complete. Add the next highest-value action, or review tomorrow's priorities in Planning.</Note> : (
            <div className="space-y-2">
              {todayTasks.map((t) => (
                <div key={t.id} className="flex items-start gap-3 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                  <button className="mt-0.5 text-slate-500 hover:text-emerald-300" onClick={() => upsert('tasks', { ...t, status: 'Done' })} aria-label="Complete task"><Circle className="h-4 w-4" /></button>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-slate-100">{t.title}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <Badge tone={priorityTone(t.priority)}>{t.priority || 'Medium'}</Badge>
                      <Badge tone={statusTone(t.status)}>{t.status}</Badge>
                      <span className="text-[11px] text-slate-600">{t.category} · due {fmtDate(t.dueDate)}</span>
                    </div>
                  </div>
                  <button className="btn-icon shrink-0" onClick={() => navigate('/tasks')}><ChevronRight className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-4 text-center">
            <div><div className="font-mono text-lg text-white">{tasks.filter((t) => t.dueDate === today && t.status !== 'Done').length}</div><div className="text-[11px] text-slate-500">Due today</div></div>
            <div><div className="font-mono text-lg text-rose-300">{stats.overdue.length}</div><div className="text-[11px] text-slate-500">Overdue</div></div>
            <div><div className="font-mono text-lg text-amber-300">{stats.high.length}</div><div className="text-[11px] text-slate-500">High priority</div></div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="section-title mb-3">Upcoming deadlines</div>
          {deadlines.length === 0 ? <p className="text-sm text-slate-500">No dated deadlines yet. Add official dates only after verifying from the source.</p> : (
            <div className="space-y-2.5">
              {deadlines.map((d, i) => {
                const days = daysUntil(d.date);
                return <button key={`${d.title}-${i}`} onClick={() => navigate(d.to)} className="flex w-full items-center gap-3 rounded-lg border border-white/[0.05] bg-white/[0.02] p-2.5 text-left transition hover:border-sky-400/20">
                  <div className={`w-12 shrink-0 text-center font-mono text-xs ${days !== null && days <= 7 ? 'text-amber-300' : 'text-slate-400'}`}>{days === 0 ? 'TODAY' : days !== null && days > 0 ? `${days}d` : '—'}</div>
                  <div className="min-w-0 flex-1"><div className="truncate text-sm text-slate-200">{d.title}</div><div className="text-[11px] text-slate-600">{d.kind} · {fmtDate(d.date)}</div></div>
                </button>;
              })}
            </div>
          )}
          <Note tone="amber" className="mt-4">University and exam dates remain blank until verified from official sources. Suggested personal deadlines are labelled as such.</Note>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="p-4">
          <div className="mb-3 flex items-center justify-between"><div><div className="section-title">Habit tracker</div><h2 className="mt-1 text-base font-semibold text-white">Today · {today}</h2></div><span className="font-mono text-sm text-emerald-300">{habitPct.percent}%</span></div>
          <div className="space-y-1.5">
            {habits.filter((h) => h.status === 'Active').slice(0, 9).map((h) => {
              const done = Boolean(todayLogs.find((l) => l.habit === h.habit)?.completed);
              return <button key={h.id} onClick={() => toggleHabit(h.habit)} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition hover:bg-white/5">
                {done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" /> : <Circle className="h-4 w-4 shrink-0 text-slate-600" />}
                <span className={`truncate text-sm ${done ? 'text-slate-300' : 'text-slate-500'}`}>{h.habit}</span>
                <span className="ml-auto text-[10px] text-slate-600">{h.frequency}</span>
              </button>;
            })}
          </div>
        </Card>

        <Card className="p-4 xl:col-span-2">
          <div className="section-title mb-3">Goal overview</div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {goalCards.map((goal) => {
              const Icon = goalIcons[goal.title] ?? Target;
              const p = goalProgress(goal, data);
              return (
                <div key={goal.id} className="card card-hover group flex min-h-[150px] flex-col p-4">
                  <Link to={goal.linkedPage ?? '/tasks'} className="flex flex-1 items-start gap-3">
                    <div className="rounded-lg border border-sky-400/15 bg-sky-400/10 p-2 text-sky-300"><Icon className="h-4 w-4" /></div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-white group-hover:text-sky-200">{goal.title}</div>
                      <div className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500">{goal.category} · {goal.description}</div>
                    </div>
                  </Link>
                  <div className="mt-3 flex items-center gap-2"><Progress value={p} className="flex-1" color={p >= 70 ? '#34d399' : '#4d8dff'} /><button className="text-[11px] text-slate-500 hover:text-sky-300" onClick={() => setDetail(goal)}>Details</button><Link to={goal.linkedPage ?? '/tasks'} className="text-sky-400"><ArrowRight className="h-3.5 w-3.5" /></Link></div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <PageHeader eyebrow="System status" title="Data integrity" description="A mission system is only as good as the evidence inside it." />
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-4"><div className="text-sm font-semibold text-white">Local-first storage</div><p className="mt-1 text-xs leading-relaxed text-slate-500">All records are saved in this browser. Nothing is sent to a server. Export JSON from Settings for a portable backup.</p></Card>
        <Card className="p-4"><div className="text-sm font-semibold text-white">Verification boundary</div><p className="mt-1 text-xs leading-relaxed text-slate-500">{(data.universities ?? []).filter((u) => u.verification === 'Needs Verification').length} university pathways and {(data.syllabus ?? []).filter((s) => s.verification === 'Needs Verification').length} syllabus entries are marked Needs Verification. Confirm from official sources before decisions.</p></Card>
        <Card className="p-4"><div className="text-sm font-semibold text-white">Honest claims</div><p className="mt-1 text-xs leading-relaxed text-slate-500">Awards and projects are recorded from your profile with evidence fields left blank where proof has not been added. Never present an unfinished concept as a shipped product.</p></Card>
      </div>

      <Modal open={modal === 'task'} onClose={() => setModal(null)} title="Add task">
        <RecordForm collection="tasks" defaults={{ status: 'Not Started', priority: 'Medium', startDate: today, dueDate: today, deadlineType: 'Self-set', category: 'Academics' }} onSave={(v) => { upsert('tasks', { ...v, id: uid() }); setModal(null); }} onCancel={() => setModal(null)} />
      </Modal>
      <Modal open={modal === 'deadline'} onClose={() => setModal(null)} title="Add deadline">
        <RecordForm collection="tasks" defaults={{ status: 'Not Started', priority: 'High', startDate: today, dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10), deadlineType: 'Suggested', category: 'Applications', title: '' }} onSave={(v) => { upsert('tasks', { ...v, id: uid() }); setModal(null); }} onCancel={() => setModal(null)} />
      </Modal>
      <Modal open={modal === 'study'} onClose={() => setModal(null)} title="Log a study session">
        <StudySessionForm onSave={(v) => { upsert('tasks', { ...v, id: uid() }); setModal(null); }} onCancel={() => setModal(null)} />
      </Modal>
      <Modal open={detail !== null} onClose={() => setDetail(null)} title={detail?.title ?? 'Goal details'} wide>
        {detail && <div className="space-y-4">
          <p className="text-sm leading-relaxed text-slate-300">{detail.description}</p>
          <div><div className="label">Progress (calculated)</div><Progress value={goalProgress(detail, data)} color="#34d399" /></div>
          <div><div className="label">Milestones</div><pre className="whitespace-pre-wrap font-sans text-sm text-slate-300">{detail.milestones || 'No milestones added yet.'}</pre></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><div className="label">Target date</div><div className="text-sm text-slate-300">{fmtDate(detail.targetDate)}</div></div>
            <div><div className="label">Linked tasks</div><div className="text-sm text-slate-300">{tasks.filter((t) => t.linkedGoal === detail.title).length}</div></div>
          </div>
          <div className="flex justify-end gap-2 border-t border-white/[0.07] pt-4"><button className="btn" onClick={() => setDetail(null)}>Close</button><Link className="btn btn-primary" to={detail.linkedPage ?? '/tasks'} onClick={() => setDetail(null)}>Open workspace <ArrowRight className="h-4 w-4" /></Link></div>
        </div>}
      </Modal>
    </div>
  );
}

function StudySessionForm({ onSave, onCancel }: { onSave: (v: Record<string, any>) => void; onCancel: () => void }) {
  const [topic, setTopic] = useState('');
  const [minutes, setMinutes] = useState(60);
  return <form onSubmit={(e) => { e.preventDefault(); onSave({ title: `Study session: ${topic || 'PCM'}`, category: 'Academics', status: 'Done', priority: 'Medium', startDate: localISO(), dueDate: localISO(), estimatedMin: minutes, actualMin: minutes, nextAction: topic, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }); }} className="space-y-4">
    <div><label className="label">Topic / chapter studied</label><input className="input" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Rotation — torque and angular momentum" /></div>
    <div><label className="label">Minutes studied</label><input className="input" type="number" min={1} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} /></div>
    <div className="flex justify-end gap-2 border-t border-white/[0.07] pt-4"><button type="button" className="btn" onClick={onCancel}>Cancel</button><button className="btn btn-green" type="submit"><Rocket className="h-4 w-4" /> Log session</button></div>
  </form>;
}
