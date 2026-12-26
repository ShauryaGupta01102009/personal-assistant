import { useEffect, type ComponentType, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cx, statusTone } from '../lib/utils';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={cx('card', className)}>{children}</div>;
}

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {eyebrow && <div className="section-title mb-2">{eyebrow}</div>}
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, sub, tone = 'blue' }: { icon: ComponentType<{ className?: string }>; label: string; value: ReactNode; sub?: string; tone?: 'blue' | 'green' | 'amber' | 'red' }) {
  const tones = {
    blue: 'text-sky-300 bg-sky-400/10 border-sky-400/15',
    green: 'text-emerald-300 bg-emerald-400/10 border-emerald-400/15',
    amber: 'text-amber-300 bg-amber-400/10 border-amber-400/15',
    red: 'text-rose-300 bg-rose-400/10 border-rose-400/15',
  };
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</div>
          <div className="mt-1.5 truncate text-2xl font-semibold text-white">{value}</div>
          {sub && <div className="mt-1 truncate text-xs text-slate-500">{sub}</div>}
        </div>
        <div className={cx('rounded-lg border p-2', tones[tone])}><Icon className="h-4 w-4" /></div>
      </div>
    </Card>
  );
}

export function Progress({ value, color = '#4d8dff', label, className = '' }: { value: number; color?: string; label?: string; className?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value || 0)));
  return (
    <div className={className}>
      {label !== undefined && <div className="mb-1 flex items-center justify-between text-xs text-slate-500"><span>{label}</span><span className="font-mono text-slate-300">{v}%</span></div>}
      <div className="progress-track"><div className="progress-fill" style={{ width: `${v}%`, background: color }} /></div>
    </div>
  );
}

export function Badge({ children, tone, className = '' }: { children: ReactNode; tone?: string; className?: string }) {
  return <span className={cx('chip', tone ?? statusTone(String(children)), className)}>{children}</span>;
}

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={cx('max-h-[92vh] w-full overflow-hidden rounded-t-2xl border border-white/10 bg-ink-900 shadow-2xl animate-fade sm:rounded-2xl', wide ? 'sm:max-w-4xl' : 'sm:max-w-2xl')}>
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <button className="btn-icon" onClick={onClose} aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        <div className="max-h-[calc(92vh-65px)] overflow-y-auto px-5 py-5">{children}</div>
      </div>
    </div>
  );
}

export function Confirm({ open, onClose, onConfirm, title, description }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; description?: string }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm leading-relaxed text-slate-400">{description ?? 'This action cannot be undone.'}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-danger" onClick={() => { onConfirm(); onClose(); }}>Delete</button>
      </div>
    </Modal>
  );
}

export function Empty({ icon: Icon, title, description, action }: { icon?: ComponentType<{ className?: string }>; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center">
      {Icon && <Icon className="mb-3 h-7 w-7 text-slate-600" />}
      <div className="text-sm font-medium text-slate-300">{title}</div>
      {description && <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Tabs({ tabs, active, onChange }: { tabs: string[]; active: string; onChange: (tab: string) => void }) {
  return (
    <div className="mb-5 flex gap-1 overflow-x-auto rounded-xl border border-white/[0.07] bg-ink-900/60 p-1">
      {tabs.map((tab) => (
        <button key={tab} onClick={() => onChange(tab)} className={cx('whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition', active === tab ? 'bg-sky-500/15 text-sky-200' : 'text-slate-500 hover:bg-white/5 hover:text-slate-200')}>{tab}</button>
      ))}
    </div>
  );
}

export function Note({ children, tone = 'blue', className = '' }: { children: ReactNode; tone?: 'blue' | 'amber'; className?: string }) {
  return (
    <div className={cx('rounded-lg border px-3 py-2.5 text-xs leading-relaxed', tone === 'amber' ? 'border-amber-400/20 bg-amber-400/[0.06] text-amber-200/90' : 'border-sky-400/20 bg-sky-400/[0.06] text-sky-200/90', className)}>
      {children}
    </div>
  );
}
