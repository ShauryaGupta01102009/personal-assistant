import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, KeyRound, Send, Settings2, Sparkles, Trash2, User } from 'lucide-react';
import { useData } from '../lib/store';
import { askAI, type ChatTurn, type Provider } from '../lib/ai';
import { missionContext } from '../lib/context';
import { localISO, uid } from '../lib/utils';
import { Card, Confirm, Note, PageHeader } from '../components/ui';

const QUICK = [
  'Explain torque and angular momentum for Class 11 CBSE in beginner-friendly steps.',
  'Write a full-mark CBSE answer on the photoelectric effect.',
  'Make a 7-day study plan for PCM plus Japanese and robotics.',
  'What should I verify before applying to MIT and MEXT?',
  'Turn my weak topics into a revision schedule.',
];

const keyField: Record<Provider, string> = { Gemini: 'geminiKey', OpenAI: 'openaiKey', Anthropic: 'anthropicKey' };
const defaultModel: Record<Provider, string> = { Gemini: 'gemini-2.5-flash', OpenAI: 'gpt-4o-mini', Anthropic: 'claude-3-5-haiku-latest' };

export function Assistant() {
  const { data, settings, setSetting, upsert, remove } = useData();
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const provider = (settings.aiProvider ?? 'Gemini') as Provider;
  const key = String(settings[keyField[provider]] ?? '');
  const messages = useMemo(() => [...(data.chat ?? [])].sort((a, b) => String(a.date).localeCompare(String(b.date))), [data.chat]);
  const context = useMemo(() => missionContext(data, settings), [data, settings]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages.length, busy]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    setInput(''); setError(''); setBusy(true);

    const userRecord = { id: uid(), date: new Date().toISOString(), role: 'user', content, provider, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    upsert('chat', userRecord);
    const turns: ChatTurn[] = [...messages.map((m) => ({ role: m.role, content: m.content } as ChatTurn)), { role: 'user', content }];

    try {
      const answer = await askAI({ provider, key, model: settings.aiModel || defaultModel[provider], context, messages: turns });
      upsert('chat', { id: uid(), date: new Date().toISOString(), role: 'assistant', content: answer, provider, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader eyebrow="AI assistant" title="Ask Mission" description="An assistant that knows your tracked goals, syllabus, applications, projects and competitions — built to give beginner-friendly explanations and full-mark answers." actions={
        <>
          <button className="btn" onClick={() => setShowSettings((v) => !v)}><Settings2 className="h-4 w-4" /> AI settings</button>
          <button className="btn btn-danger" disabled={!messages.length} onClick={() => setConfirmClear(true)}><Trash2 className="h-4 w-4" /> Clear chat</button>
        </>
      } />

      {showSettings && <Card className="mb-5 p-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="label">Provider</label><select className="input" value={provider} onChange={(e) => setSetting('aiProvider', e.target.value)}><option>Gemini</option><option>OpenAI</option><option>Anthropic</option></select></div>
          <div><label className="label">API key ({provider})</label><input className="input" type="password" value={key} placeholder="Paste your key" onChange={(e) => setSetting(keyField[provider], e.target.value)} /></div>
          <div><label className="label">Model (optional)</label><input className="input" value={settings.aiModel ?? ''} placeholder={defaultModel[provider]} onChange={(e) => setSetting('aiModel', e.target.value)} /></div>
        </div>
        <Note tone="amber" className="mt-4">Your key is stored only in this browser and sent directly to the provider — not to this app's server. Get a Gemini key free at <a className="text-sky-300 underline" href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">Google AI Studio</a>. Do not use a shared device with your key.</Note>
      </Card>}

      {!key && <Note tone="amber" className="mb-5">Add an API key in <button className="underline" onClick={() => setShowSettings(true)}>AI settings</button> before sending a message. See <Link className="text-sky-300 underline" to="/settings">Settings</Link> for backup and security notes.</Note>}

      <Card className="flex h-[65vh] min-h-[460px] flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {messages.length === 0 && <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="rounded-xl border border-sky-400/15 bg-sky-400/10 p-3 text-sky-300"><Sparkles className="h-6 w-6" /></div>
            <div className="mt-3 text-sm font-semibold text-white">Ask Mission anything about your mission</div>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">Try a quick prompt below. Answers use your tracked data and will tell you when something needs official verification.</p>
            <div className="mt-5 flex max-w-2xl flex-wrap justify-center gap-2">{QUICK.map((q) => <button key={q} className="btn text-xs" onClick={() => send(q)} disabled={!key || busy}>{q.slice(0, 46)}…</button>)}</div>
          </div>}

          {messages.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : ''}`}>
              {m.role === 'assistant' && <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-300"><Bot className="h-4 w-4" /></div>}
              <div className={`max-w-[85%] rounded-xl border px-4 py-3 text-sm leading-relaxed ${m.role === 'user' ? 'border-sky-400/20 bg-sky-500/10 text-sky-100' : 'border-white/[0.07] bg-white/[0.03] text-slate-300'}`}>
                <div className="mb-1 flex items-center gap-2 text-[10px] uppercase tracking-wider text-slate-500">{m.role === 'user' ? <><User className="h-3 w-3" /> You</> : <><Bot className="h-3 w-3" /> Mission · {m.provider}</>}</div>
                <div className="whitespace-pre-wrap break-words">{m.content}</div>
              </div>
              {m.role === 'user' && <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400"><User className="h-4 w-4" /></div>}
            </div>
          ))}
          {busy && <div className="flex gap-3"><div className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-300"><Bot className="h-4 w-4" /></div><div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 text-sm text-slate-500">Thinking…</div></div>}
          {error && <div className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-xs text-rose-200">{error}</div>}
          <div ref={bottomRef} />
        </div>

        {messages.length > 0 && <div className="flex flex-wrap gap-2 border-t border-white/[0.06] px-4 py-2">{QUICK.slice(0, 3).map((q) => <button key={q} className="btn text-[11px]" onClick={() => send(q)} disabled={busy || !key}>{q.slice(0, 34)}…</button>)}</div>}

        <form className="flex items-end gap-2 border-t border-white/[0.06] bg-ink-950/40 p-3" onSubmit={(e) => { e.preventDefault(); send(input); }}>
          <textarea className="input min-h-[52px] max-h-32 flex-1" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input); } }} placeholder="Ask about PCM, JEE, SAT, MIT, MEXT, projects, competitions…" />
          <button className="btn btn-primary h-[52px] px-4" disabled={busy || !input.trim() || !key}><Send className="h-4 w-4" /> Send</button>
        </form>
      </Card>

      <Note tone="amber" className="mt-5"><KeyRound className="mr-1 inline h-3.5 w-3.5" /> The assistant can make mistakes and cannot browse official sites unless you provide current information. Verify dates, deadlines and syllabus details from official sources before decisions. Chat history is stored locally with your data — {localISO()}.</Note>

      <Confirm open={confirmClear} onClose={() => setConfirmClear(false)} onConfirm={() => { (data.chat ?? []).forEach((m) => remove('chat', m.id)); }} title="Clear chat history" description="Delete all assistant messages from this device. This does not affect your other records." />
    </div>
  );
}
