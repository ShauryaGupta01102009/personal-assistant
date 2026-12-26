import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Database, Download, HardDriveDownload, Newspaper, RefreshCcw, ShieldCheck, Upload } from 'lucide-react';
import { useData } from '../lib/store';
import { download, toCSV } from '../lib/utils';
import { fieldsFor } from '../lib/schema';
import { Confirm, Note, PageHeader, StatCard } from '../components/ui';
import { DataTable } from '../components/DataTable';
import { SyncPanel } from '../components/SyncPanel';

export function SettingsPage() {
  const { data, settings, setSetting, exportJSON, importJSON, reset } = useData();
  const [importText, setImportText] = useState('');
  const [message, setMessage] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const exportAllCSV = () => {
    const lines: string[] = [];
    Object.entries(data).forEach(([name, records]) => {
      const fields = fieldsFor(name);
      lines.push(`# ${name}`);
      lines.push(toCSV(records as any[], fields.length ? fields : fieldsFor('tasks')));
      lines.push('');
    });
    download('mission-2028-all-data.csv', lines.join('\r\n'), 'text/csv');
  };

  const totalRecords = Object.values(data).reduce((sum, list) => sum + list.length, 0);
  const aiKeyFields: Record<string, string> = { Gemini: 'geminiKey', OpenAI: 'openaiKey', Anthropic: 'anthropicKey' };
  const aiKeyField = aiKeyFields[settings.aiProvider ?? 'Gemini'] ?? 'geminiKey';

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="System" title="Settings & Backup" description="Configure the mission shell, keep portable backups, verify official sources and understand the limits of a local-first web app." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Database} label="Records stored" value={totalRecords} sub={`${Object.keys(data).length} databases`} />
        <StatCard icon={HardDriveDownload} label="Storage" value="Local" sub="This browser / device only" tone="green" />
        <StatCard icon={ShieldCheck} label="Cloud sync" value={settings.syncToken && settings.supabaseUrl ? 'On' : 'Off'} sub={settings.syncToken && settings.supabaseUrl ? 'This device is connected' : 'Configure below to share devices'} tone={settings.syncToken && settings.supabaseUrl ? 'green' : 'amber'} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="card p-5">
          <div className="mb-4 text-sm font-semibold text-white">Mission configuration</div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Mission title</label><input className="input" value={settings.missionTitle} onChange={(e) => setSetting('missionTitle', e.target.value)} /></div>
            <div><label className="label">Student name / label</label><input className="input" value={settings.studentName} onChange={(e) => setSetting('studentName', e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label">Current academic session</label><input className="input" value={settings.session} onChange={(e) => setSetting('session', e.target.value)} /></div>
            <div><label className="label">Mission target date</label><input className="input" type="date" value={settings.missionDate} onChange={(e) => setSetting('missionDate', e.target.value)} /></div>
          </div>
          <p className="mt-3 text-[11px] text-slate-600">Changes are saved automatically to this browser.</p>
        </section>

        <section className="card p-5">
          <div className="mb-4 text-sm font-semibold text-white">Backup & restore</div>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => { download(`mission-2028-backup-${new Date().toISOString().slice(0, 10)}.json`, exportJSON()); setMessage('JSON backup downloaded.'); }}><Download className="h-4 w-4" /> Export JSON backup</button>
            <button className="btn" onClick={exportAllCSV}><Download className="h-4 w-4" /> Export all CSV</button>
            <button className="btn" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Import JSON file</button>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const ok = importJSON(await file.text());
              setMessage(ok ? 'Backup restored successfully.' : 'Import failed — file was not a valid MISSION 2028 backup.');
              e.target.value = '';
            }} />
            <button className="btn btn-danger" onClick={() => setConfirmReset(true)}><RefreshCcw className="h-4 w-4" /> Reset to seeded data</button>
          </div>
          <div className="mt-4">
            <label className="label">Or paste backup JSON</label>
            <textarea className="input min-h-24" value={importText} onChange={(e) => setImportText(e.target.value)} placeholder='{"version":1,"collections":{...}}' />
            <button className="btn mt-2" onClick={() => {
              const ok = importJSON(importText);
              setMessage(ok ? 'Backup restored successfully.' : 'Import failed — check the JSON text.');
              if (ok) setImportText('');
            }}>Restore pasted backup</button>
          </div>
          {message && <p className="mt-3 text-xs text-emerald-300">{message}</p>}
        </section>
      </div>

      <SyncPanel />

      <section className="card p-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white"><Bot className="h-4 w-4 text-emerald-300" /> AI assistant &amp; automation</div>
            <div className="mt-1 text-xs text-slate-500">Your key stays in this browser. The scheduled feed runs on GitHub Actions, not in your browser.</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link className="btn" to="/assistant"><Bot className="h-4 w-4" /> Open Ask Mission</Link>
            <Link className="btn" to="/intel"><Newspaper className="h-4 w-4" /> Open Intel Feed</Link>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div><label className="label">AI provider</label><select className="input" value={settings.aiProvider ?? 'Gemini'} onChange={(e) => setSetting('aiProvider', e.target.value)}><option>Gemini</option><option>OpenAI</option><option>Anthropic</option></select></div>
          <div className="sm:col-span-2"><label className="label">API key ({settings.aiProvider ?? 'Gemini'})</label><input className="input" type="password" value={settings[aiKeyField] ?? ''} placeholder="Paste your key" onChange={(e) => setSetting(aiKeyField, e.target.value)} /></div>
          <div><label className="label">Model (optional)</label><input className="input" value={settings.aiModel ?? ''} placeholder={settings.aiProvider === 'OpenAI' ? 'gpt-4o-mini' : settings.aiProvider === 'Anthropic' ? 'claude-3-5-haiku-latest' : 'gemini-2.5-flash'} onChange={(e) => setSetting('aiModel', e.target.value)} /></div>
          <div className="sm:col-span-2"><label className="label">Intel feed URL</label><input className="input" value={settings.intelFeedUrl ?? ''} placeholder="Leave blank for this site's intel/feed.json" onChange={(e) => setSetting('intelFeedUrl', e.target.value)} /></div>
          <label className="flex items-end gap-2 pb-2 text-xs text-slate-400"><input type="checkbox" className="h-4 w-4 accent-sky-400" checked={Boolean(settings.autoImportIntel)} onChange={(e) => setSetting('autoImportIntel', e.target.checked)} /> Auto-import feed every 15 min</label>
        </div>
        <Note tone="amber" className="mt-4">API keys and connection settings are excluded from JSON backups and cloud sync on purpose. Export a backup if you want your data; re-enter keys on a new device.</Note>
      </section>

      <Note tone="amber">A local-first app has no server-side recovery unless cloud sync is enabled and working. Export a JSON backup regularly and store a copy outside this browser. Clearing site data will erase unsaved local records.</Note>

      <section className="card p-5">
        <div className="mb-3 text-sm font-semibold text-white">Phone access, PWA & notifications</div>
        <div className="grid gap-4 text-xs leading-relaxed text-slate-400 sm:grid-cols-2">
          <div><div className="mb-1 font-semibold text-slate-200">Install on Android</div>Open the app in Chrome, use the browser menu → <strong>Install app / Add to Home screen</strong>. A home-screen icon and standalone window are provided by the manifest and service worker. The compact Today/Deadlines interface is available on the Dashboard and Tasks views.</div>
          <div><div className="mb-1 font-semibold text-slate-200">Widget boundary</div>A web app cannot provide a true native Android live widget without a native wrapper or a separate widget implementation. What is available here is an installable PWA with quick access screens. I have not claimed native widget support.</div>
          <div><div className="mb-1 font-semibold text-slate-200">Notifications</div>Browser notification permission is available where supported. Reliable background deadline reminders require a push service or a periodically running worker; this local-first build does not include one. Use the Upcoming Deadlines view as the dependable check.</div>
          <div><div className="mb-1 font-semibold text-slate-200">Authentication & cloud</div>Accounts and cloud sync are optional. If you enable Supabase, use Row Level Security and sign in on every device with the same account.</div>
        </div>
      </section>

      <section className="card p-5">
        <div className="mb-4 flex items-center justify-between"><div><div className="text-sm font-semibold text-white">Resource Library & official sources</div><div className="mt-1 text-xs text-slate-500">Verify time-sensitive information here, then update the linked record's last-verified date.</div></div><span className="font-mono text-xs text-amber-300">{(data.resources ?? []).filter((r) => r.status !== 'Verified').length} to review</span></div>
        <DataTable collection="resources" defaults={{ status: 'To Review', category: 'Official Source' }} compact />
      </section>

      <section className="card p-5">
        <div className="mb-3 text-sm font-semibold text-white">Data import format</div>
        <p className="text-xs leading-relaxed text-slate-500">JSON backups contain a version, settings and every collection array. Individual databases also support CSV export from their own tables. Imports merge with the seeded structure and replace the current records. Export a backup before importing or resetting.</p>
      </section>

      <Confirm open={confirmReset} onClose={() => setConfirmReset(false)} onConfirm={() => { reset(); setMessage('Data reset to the seeded mission profile.'); }} title="Reset all data" description="This replaces every local record with the original seeded profile. Export a backup first if you want to keep your changes." />
    </div>
  );
}
