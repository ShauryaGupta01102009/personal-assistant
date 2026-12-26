import { useState, type ComponentType } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity, BarChart3, BookOpen, Bot, BriefcaseBusiness, CalendarDays, CheckSquare, Cpu, FlaskConical,
  Globe2, GraduationCap, LayoutDashboard, Menu, Newspaper, Plus, Rocket, Settings, Sparkles, Target, Trophy, X,
} from 'lucide-react';
import { useData } from '../lib/store';
import { cx, localISO } from '../lib/utils';
import { Modal } from './ui';
import { RecordForm } from './RecordForm';

interface NavItem { label: string; to: string; icon: ComponentType<{ className?: string }> }

const GROUPS: Array<{ label: string; items: NavItem[] }> = [
  { label: 'Command', items: [
    { label: 'Dashboard', to: '/', icon: LayoutDashboard },
    { label: 'Master Tasks', to: '/tasks', icon: CheckSquare },
    { label: 'Planning', to: '/planner', icon: CalendarDays },
    { label: 'Analytics', to: '/analytics', icon: BarChart3 },
    { label: 'Ask Mission AI', to: '/assistant', icon: Bot },
    { label: 'Intel Feed', to: '/intel', icon: Newspaper },
    { label: 'Opportunity Agent', to: '/opportunities', icon: Rocket },
  ] },
  { label: 'Academics', items: [
    { label: 'Syllabus Tracker', to: '/academics', icon: BookOpen },
    { label: 'Entrance Exams', to: '/exams', icon: GraduationCap },
    { label: 'Universities', to: '/universities', icon: Globe2 },
  ] },
  { label: 'Build', items: [
    { label: 'Research & Projects', to: '/research', icon: FlaskConical },
    { label: 'Competitions', to: '/competitions', icon: Trophy },
    { label: 'Engineering Skills', to: '/skills', icon: Cpu },
    { label: 'Business', to: '/business', icon: BriefcaseBusiness },
  ] },
  { label: 'Personal', items: [
    { label: 'Languages', to: '/languages', icon: Sparkles },
    { label: 'Fitness', to: '/fitness', icon: Activity },
    { label: 'Content & Brand', to: '/content', icon: Target },
  ] },
  { label: 'System', items: [{ label: 'Settings & Backup', to: '/settings', icon: Settings }] },
];

const ALL = GROUPS.flatMap((g) => g.items);

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="space-y-5">
      {GROUPS.map((group) => (
        <div key={group.label}>
          <div className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600">{group.label}</div>
          <div className="space-y-0.5">
            {group.items.map(({ label, to, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === '/'} onClick={onNavigate} className={({ isActive }) => cx(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition',
                isActive ? 'bg-sky-500/12 font-medium text-sky-200 ring-1 ring-inset ring-sky-400/15' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
              )}>
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

export function Layout() {
  const [drawer, setDrawer] = useState(false);
  const [quickAdd, setQuickAdd] = useState(false);
  const { settings, upsert } = useData();
  const location = useLocation();
  const current = ALL.find((n) => n.to === location.pathname)?.label ?? settings.missionTitle;

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/[0.06] bg-ink-900/85 backdrop-blur-xl lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-white/[0.06] px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 font-mono text-xs font-bold text-emerald-300">M28</div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold tracking-wider text-white">{settings.missionTitle}</div>
            <div className="truncate text-[10px] text-slate-500">Personal Command Center</div>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-5"><NavList /></div>
        <div className="border-t border-white/[0.06] p-4 text-[11px] leading-relaxed text-slate-600">
          Local-first · your data stays in this browser. Export backups from Settings.
        </div>
      </aside>

      {drawer && <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden" onClick={() => setDrawer(false)}>
        <div className="h-full w-72 border-r border-white/10 bg-ink-900 p-4" onClick={(e) => e.stopPropagation()}>
          <div className="mb-5 flex items-center justify-between">
            <div className="text-sm font-bold tracking-wider text-white">{settings.missionTitle}</div>
            <button className="btn-icon" onClick={() => setDrawer(false)}><X className="h-4 w-4" /></button>
          </div>
          <div className="h-[calc(100vh-5rem)] overflow-y-auto"><NavList onNavigate={() => setDrawer(false)} /></div>
        </div>
      </div>}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-white/[0.06] bg-ink-950/85 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button className="btn-icon lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu className="h-4 w-4" /></button>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-white">{current}</div>
              <div className="hidden truncate text-[11px] text-slate-500 sm:block">{settings.session}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden font-mono text-xs text-slate-600 sm:block">{localISO()}</div>
            <button className="btn btn-primary" onClick={() => setQuickAdd(true)}><Plus className="h-4 w-4" /><span className="hidden sm:inline">Quick add task</span></button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 pb-24 sm:px-6 sm:py-8 lg:pb-10"><Outlet /></main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-white/[0.07] bg-ink-900/95 px-1 py-1.5 backdrop-blur-xl lg:hidden">
        {[
          { label: 'Dashboard', to: '/', icon: LayoutDashboard },
          { label: 'Tasks', to: '/tasks', icon: CheckSquare },
          { label: 'Ask AI', to: '/assistant', icon: Bot },
          { label: 'Intel', to: '/intel', icon: Newspaper },
        ].map(({ label, to, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cx('flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1 text-[10px]', isActive ? 'text-sky-300' : 'text-slate-500')}>
            <Icon className="h-5 w-5" /><span className="truncate px-1">{label.split(' ')[0]}</span>
          </NavLink>
        ))}
        <button className="flex flex-1 flex-col items-center gap-0.5 py-1 text-[10px] text-slate-500" onClick={() => setDrawer(true)}>
          <Menu className="h-5 w-5" /><span>More</span>
        </button>
      </nav>

      <Modal open={quickAdd} onClose={() => setQuickAdd(false)} title="Quick add task">
        <RecordForm collection="tasks" defaults={{ status: 'Not Started', priority: 'Medium', startDate: localISO(), deadlineType: 'Self-set', category: 'Academics' }} onSave={(values) => {
          upsert('tasks', { ...values, id: globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
          setQuickAdd(false);
        }} onCancel={() => setQuickAdd(false)} />
      </Modal>
    </div>
  );
}
