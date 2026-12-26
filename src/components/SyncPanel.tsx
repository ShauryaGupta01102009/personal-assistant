import { useState } from 'react';
import { CheckCircle2, Clipboard, Cloud, CloudOff, LogIn, LogOut, RefreshCw, UserPlus } from 'lucide-react';
import { useData } from '../lib/store';
import { activeConfig, signIn, signUp, SYNC_SQL } from '../lib/sync';
import { fmtDate } from '../lib/utils';
import { Note } from './ui';

export function SyncPanel() {
  const { settings, setSetting, syncNow, clearSyncSession, revision } = useData();
  const [email, setEmail] = useState(settings.syncEmail ?? '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showSql, setShowSql] = useState(false);

  const config = activeConfig(settings);
  const signedIn = Boolean(config.token && config.userId);

  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(true); setError(''); setMessage('');
    try { await fn(); } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  };

  const doSignIn = () => run('sign in', async () => {
    const session = await signIn(config, email, password);
    setSetting('syncEmail', email.trim());
    setSetting('syncToken', session.access_token);
    setSetting('syncUserId', session.user.id);
    setSetting('syncEnabled', true);
    setPassword('');
    setMessage('Signed in. Syncing this device now…');
    setTimeout(() => syncNow().then((r) => setMessage(`Signed in. Initial sync: ${r}.`)).catch((e) => setError(e.message)), 150);
  });

  const doSignUp = () => run('create account', async () => {
    const result = await signUp(config, email, password);
    if (result.needsConfirmation) {
      setMessage('Account created. Confirm your email in Supabase, then sign in here.');
    } else {
      setMessage('Account created. You are signed in — syncing now…');
      const session = await signIn(config, email, password);
      setSetting('syncEmail', email.trim());
      setSetting('syncToken', session.access_token);
      setSetting('syncUserId', session.user.id);
      setSetting('syncEnabled', true);
      setPassword('');
      setTimeout(() => syncNow().catch((e) => setError(e.message)), 150);
    }
  });

  const doSync = () => run('sync', async () => {
    const result = await syncNow();
    setMessage(result === 'pulled' ? 'Newer cloud data downloaded to this device.' : result === 'pushed' ? 'This device’s data uploaded to the cloud.' : 'Already up to date.');
  });

  return (
    <section className="card p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-white"><Cloud className="h-4 w-4 text-sky-300" /> Cloud sync — Supabase</div>
          <div className="mt-1 text-xs text-slate-500">Keep this device and your phone in sync. Local-first remains active: changes are always saved here first.</div>
        </div>
        <span className={`chip ${signedIn ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300' : 'border-white/10 bg-white/5 text-slate-400'}`}>
          {signedIn ? <><CheckCircle2 className="h-3.5 w-3.5" /> Connected</> : <><CloudOff className="h-3.5 w-3.5" /> Not connected</>}
        </span>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="space-y-3">
          <div><label className="label">Supabase project URL</label><input className="input" placeholder="https://your-project.supabase.co" value={settings.supabaseUrl ?? ''} onChange={(e) => setSetting('supabaseUrl', e.target.value)} /></div>
          <div><label className="label">Supabase anon / publishable key</label><input className="input" placeholder="eyJhbGciOi…" value={settings.supabaseAnonKey ?? ''} onChange={(e) => setSetting('supabaseAnonKey', e.target.value)} /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label">Email</label><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
            <div><label className="label">Password</label><input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" /></div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" disabled={busy || !email || !password || !settings.supabaseUrl || !settings.supabaseAnonKey} onClick={doSignIn}><LogIn className="h-4 w-4" /> Sign in</button>
            <button className="btn" disabled={busy || !email || !password || !settings.supabaseUrl || !settings.supabaseAnonKey} onClick={doSignUp}><UserPlus className="h-4 w-4" /> Create account</button>
            <button className="btn btn-green" disabled={busy || !signedIn} onClick={doSync}><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} /> Sync now</button>
            <button className="btn" disabled={busy || !signedIn} onClick={() => { clearSyncSession(); setMessage('Signed out. Local data is unchanged.'); }}><LogOut className="h-4 w-4" /> Sign out</button>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-400">
            <input type="checkbox" className="h-4 w-4 accent-sky-400" checked={Boolean(settings.autoSync)} disabled={!signedIn} onChange={(e) => setSetting('autoSync', e.target.checked)} />
            Auto-sync (after changes and every 60 seconds)
          </label>
          {message && <p className="text-xs text-emerald-300">{message}</p>}
          {error && <p className="text-xs text-rose-300">{error}</p>}
        </div>

        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3"><div className="text-slate-500">Last sync</div><div className="mt-1 font-mono text-slate-200">{settings.lastSyncAt ? fmtDate(settings.lastSyncAt.slice(0, 10)) : 'Never'}</div></div>
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3"><div className="text-slate-500">Signed in as</div><div className="mt-1 truncate text-slate-200">{settings.syncEmail || '—'}</div></div>
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3"><div className="text-slate-500">Device ID</div><div className="mt-1 truncate font-mono text-slate-300">{settings.deviceId || '—'}</div></div>
            <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3"><div className="text-slate-500">Local revision</div><div className="mt-1 truncate font-mono text-slate-300">{revision ? revision.replace('T', ' ').slice(0, 19) : '—'}</div></div>
          </div>
          <button className="btn w-full" onClick={() => setShowSql((v) => !v)}>{showSql ? 'Hide' : 'Show'} Supabase setup SQL</button>
          {showSql && <div className="relative">
            <pre className="max-h-72 overflow-auto rounded-lg border border-white/10 bg-ink-950 p-3 font-mono text-[11px] leading-relaxed text-slate-300">{SYNC_SQL}</pre>
            <button className="btn mt-2" onClick={() => navigator.clipboard?.writeText(SYNC_SQL)}><Clipboard className="h-4 w-4" /> Copy SQL</button>
          </div>}
          <ol className="list-decimal space-y-1 pl-5 leading-relaxed text-slate-400">
            <li>Create a free project at supabase.com.</li>
            <li>Open <strong>SQL Editor</strong>, paste the SQL above, and run it.</li>
            <li>Copy the project URL and anon/publishable key from <strong>Project Settings → API</strong>.</li>
            <li>Paste both here, create an account, then enable auto-sync.</li>
            <li>On your phone, install the PWA and enter the same URL, key and login.</li>
          </ol>
        </div>
      </div>

      <Note tone="amber" className="mt-4">Sync uses last-write-wins by timestamp. If two devices edit offline at the same time, the newer revision overwrites the older one. Export a JSON backup before major changes. The access token is kept only in this browser’s local storage — do not use a shared/public device.</Note>
    </section>
  );
}
