import type { AnyRecord, Collections } from './types';
import { addDays, avg, localISO, num } from './utils';

export const progressOf = (records: AnyRecord[], field = 'progress') => Math.round(avg(records.map((r) => num(r[field]))));

export function taskStats(tasks: AnyRecord[]) {
  const done = tasks.filter((t) => t.status === 'Done').length;
  const today = localISO();
  const todayTasks = tasks.filter((t) => t.dueDate === today && t.status !== 'Done');
  const overdue = tasks.filter((t) => t.dueDate && t.dueDate < today && t.status !== 'Done');
  const high = tasks.filter((t) => ['Critical', 'High'].includes(t.priority) && t.status !== 'Done');
  return { done, total: tasks.length, completion: tasks.length ? Math.round((done / tasks.length) * 100) : 0, todayTasks, overdue, high };
}

export const habitConsistency = (habitLogs: AnyRecord[], days = 7) => {
  const dates = Array.from({ length: days }, (_, i) => addDays(-i));
  const done = habitLogs.filter((l) => l.completed && dates.includes(l.date)).length;
  const possible = habitLogs.filter((l) => dates.includes(l.date)).length;
  return { done, possible, percent: possible ? Math.round((done / possible) * 100) : 0 };
};

export function goalProgress(goal: AnyRecord, data: Collections): number {
  const title = String(goal.title ?? '');
  const linkedTasks = (data.tasks ?? []).filter((t) => t.linkedGoal === title);
  const taskPct = linkedTasks.length ? Math.round((linkedTasks.filter((t) => t.status === 'Done').length / linkedTasks.length) * 100) : 0;
  if (title.includes('MIT') || title.includes('MEXT')) {
    const apps = (data.universities ?? []).filter((u) => title.includes('MIT') ? String(u.university).includes('MIT') : String(u.university).includes('Tokyo'));
    const weights: Record<string, number> = { Research: 10, 'Eligibility Check': 25, 'In Progress': 50, Submitted: 80, Interview: 90, Decision: 100, Closed: 100 };
    const appPct = apps.length ? Math.round(avg(apps.map((a) => weights[a.status] ?? 0))) : 0;
    return Math.round((appPct * 0.7 + taskPct * 0.3) || num(goal.progress));
  }
  if (title.includes('JEE') || title.includes('SAT')) {
    const exams = (data.exams ?? []).filter((e) => title.includes('JEE') ? String(e.exam).includes('JEE') : String(e.exam).includes('SAT'));
    const examPct = progressOf(exams, 'coverage');
    const mocks = (data.mocks ?? []).filter((m) => exams.some((e) => e.exam === m.exam) && m.status !== 'Planned').length;
    return Math.min(100, Math.round(examPct * 0.7 + Math.min(mocks, 10) * 3 + taskPct * 0.1) || num(goal.progress));
  }
  if (title.includes('Academic')) return progressOf(data.syllabus ?? []) || num(goal.progress);
  if (title.includes('Research') || title.includes('Competition')) {
    const projectPct = progressOf(data.projects ?? []);
    const compPct = (data.competitions ?? []).length ? Math.round(((data.competitions ?? []).filter((c) => c.status === 'Completed' || c.status === 'Active').length / (data.competitions ?? []).length) * 100) : 0;
    return Math.round((projectPct * 0.7 + compPct * 0.3) || num(goal.progress));
  }
  if (title.includes('Engineering')) return progressOf(data.skills ?? []) || num(goal.progress);
  if (title.includes('Entrepreneur')) {
    const ideas = data.businessIdeas ?? [];
    const validated = ideas.filter((i) => !['Idea', 'Research'].includes(i.validation)).length;
    const ideaPct = ideas.length ? Math.round((validated / ideas.length) * 100) : 0;
    return Math.round((ideaPct * 0.6 + progressOf(data.financeTopics ?? []) * 0.4) || num(goal.progress));
  }
  if (title.includes('Japanese')) return progressOf((data.languageTopics ?? []).filter((t) => t.language === 'Japanese')) || num(goal.progress);
  if (title.includes('Fitness')) return habitConsistency(data.habitLogs ?? []).percent || num(goal.progress);
  if (title.includes('Brand')) {
    const items = data.content ?? [];
    const published = items.filter((i) => i.status === 'Published').length;
    return Math.round(((items.length ? (published / items.length) * 100 : 0) * 0.7 + taskPct * 0.3) || num(goal.progress));
  }
  return taskPct || num(goal.progress);
}

export function missionProgress(data: Collections) {
  const goals = data.goals ?? [];
  return goals.length ? Math.round(avg(goals.map((g) => goalProgress(g, data)))) : 0;
}

export function applicationReadiness(data: Collections) {
  const apps = data.universities ?? [];
  const tasks = (data.tasks ?? []).filter((t) => t.category === 'Applications');
  const weights: Record<string, number> = { Research: 5, 'Eligibility Check': 25, 'In Progress': 55, Submitted: 85, Interview: 92, Decision: 100, Closed: 100 };
  const appPct = apps.length ? avg(apps.map((a) => weights[a.status] ?? 0)) : 0;
  const taskPct = tasks.length ? (tasks.filter((t) => t.status === 'Done').length / tasks.length) * 100 : 0;
  return Math.round(appPct * 0.6 + taskPct * 0.4);
}

export function mockSeries(data: Collections) {
  return (data.mocks ?? [])
    .filter((m) => m.status !== 'Planned' && m.date && (m.score !== '' && m.score != null))
    .sort((a, b) => String(a.date).localeCompare(String(b.date)))
    .map((m) => ({ date: m.date, name: m.name ?? m.exam, score: num(m.score), max: num(m.maxScore) || 100, accuracy: num(m.accuracy) }));
}

export function weeklyTaskSeries(data: Collections) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(i - 6);
    const created = (data.tasks ?? []).filter((t) => (t.createdAt ?? '').slice(0, 10) === date).length;
    const done = (data.tasks ?? []).filter((t) => t.status === 'Done' && (t.updatedAt ?? '').slice(0, 10) === date).length;
    return { date: date.slice(5), created, done };
  });
}

export function habitSeries(data: Collections, days = 14) {
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(i - (days - 1));
    const logs = (data.habitLogs ?? []).filter((l) => l.date === date);
    return { date: date.slice(5), percent: logs.length ? Math.round((logs.filter((l) => l.completed).length / logs.length) * 100) : 0 };
  });
}

export function subjectProgress(data: Collections) {
  return ['Physics', 'Chemistry', 'Mathematics', 'Computer Science', 'English'].map((subject) => {
    const items = (data.syllabus ?? []).filter((s) => s.subject === subject);
    return { subject, progress: progressOf(items), count: items.length, mastered: items.filter((i) => i.status === 'Mastered').length };
  });
}

export function verificationNeeds(data: Collections) {
  return Object.entries(data).flatMap(([collection, records]) => (records as AnyRecord[])
    .filter((r) => r.verification === 'Needs Verification')
    .map((r) => ({ collection, record: r })));
}
