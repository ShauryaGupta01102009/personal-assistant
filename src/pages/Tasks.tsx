import { useState } from 'react';
import { CheckSquare, CircleAlert, Flame, Rocket } from 'lucide-react';
import { useData } from '../lib/store';
import { addDays, localISO } from '../lib/utils';
import { taskStats } from '../lib/metrics';
import { DataTable } from '../components/DataTable';
import { Note, PageHeader, StatCard, Tabs } from '../components/ui';

const VIEWS = ['Today', 'This Week', 'Upcoming', 'Overdue', 'High Priority', 'Academic', 'Applications', 'Research', 'Competitions', 'Skills', 'Personal', 'Completed', 'All Tasks'];

export function Tasks() {
  const [view, setView] = useState('Today');
  const { data } = useData();
  const tasks = data.tasks ?? [];
  const stats = taskStats(tasks);
  const today = localISO();
  const weekEnd = addDays(7);

  const predicate = (r: any) => {
    switch (view) {
      case 'Today': return r.dueDate && r.dueDate <= today && r.status !== 'Done';
      case 'This Week': return r.dueDate && r.dueDate >= today && r.dueDate <= weekEnd && r.status !== 'Done';
      case 'Upcoming': return r.dueDate && r.dueDate > weekEnd && r.status !== 'Done';
      case 'Overdue': return r.dueDate && r.dueDate < today && r.status !== 'Done';
      case 'High Priority': return ['Critical', 'High'].includes(r.priority) && r.status !== 'Done';
      case 'Academic': return r.category === 'Academics';
      case 'Applications': return r.category === 'Applications';
      case 'Research': return r.category === 'Research';
      case 'Competitions': return r.category === 'Competitions';
      case 'Skills': return r.category === 'Skills';
      case 'Personal': return ['Fitness', 'Languages', 'Content', 'Personal'].includes(r.category);
      case 'Completed': return r.status === 'Done';
      default: return true;
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Master task database" title="Tasks" description="One central task system connected to goals, projects and syllabus topics. Use the views to execute today and review the week." />
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CheckSquare} label="All tasks" value={stats.total} sub={`${stats.completion}% completion`} />
        <StatCard icon={Rocket} label="Due today" value={stats.todayTasks.length} sub="Open actions" tone="blue" />
        <StatCard icon={CircleAlert} label="Overdue" value={stats.overdue.length} tone="amber" />
        <StatCard icon={Flame} label="High priority" value={stats.high.length} tone="red" />
      </div>
      <Note tone="amber" className="mb-5">Deadline types distinguish self-set and suggested dates from official dates. Personal suggested dates are planning aids, not institutional requirements.</Note>
      <Tabs tabs={VIEWS} active={view} onChange={setView} />
      <DataTable collection="tasks" predicate={predicate} defaults={{ status: 'Not Started', priority: 'Medium', category: 'Academics', startDate: today, deadlineType: 'Self-set' }} initialLimit={40} />
    </div>
  );
}
