import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AnyRecord, AppSettings, Collections } from './types';
import { seedData } from './seed';
import { activeConfig, fetchRemote, pushRemote, type SyncPayload } from './sync';
import { uid } from './utils';

const KEY = 'mission2028.data.v1';

interface Persisted { version: number; revision: string; collections: Collections; settings: AppSettings }

const defaultSettings: AppSettings = {
  missionTitle: 'MISSION 2028',
  session: 'Class 11 · CBSE PCM · 2026–2027',
  missionDate: '2028-01-05',
  studentName: 'Mission Owner',
  supabaseUrl: '',
  supabaseAnonKey: '',
  syncEmail: '',
  syncToken: '',
  syncUserId: '',
  syncEnabled: false,
  autoSync: false,
  lastSyncAt: '',
  deviceId: '',
  aiProvider: 'Gemini',
  openaiKey: '',
  geminiKey: '',
  anthropicKey: '',
  aiModel: '',
  autoImportIntel: true,
  lastIntelImport: '',
  intelFeedUrl: '',
  autoImportOpportunities: true,
  lastOpportunityImport: '',
  opportunityFeedUrl: '',
};

const LOCAL_ONLY_KEYS = [
  'supabaseUrl', 'supabaseAnonKey', 'syncEmail', 'syncToken', 'syncUserId', 'syncEnabled', 'autoSync', 'lastSyncAt', 'deviceId',
  'aiProvider', 'openaiKey', 'geminiKey', 'anthropicKey', 'aiModel', 'autoImportIntel', 'lastIntelImport', 'intelFeedUrl',
  'autoImportOpportunities', 'lastOpportunityImport', 'opportunityFeedUrl',
];

const touch = (s: Persisted): Persisted => ({ ...s, revision: new Date().toISOString() });

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Persisted;
      if (parsed?.collections && typeof parsed.collections === 'object') {
        const seeded = seedData();
        return {
          version: parsed.version ?? 1,
          revision: parsed.revision ?? '',
          collections: { ...seeded, ...parsed.collections },
          settings: { ...defaultSettings, deviceId: uid(), ...(parsed.settings ?? {}) },
        };
      }
    }
  } catch {
    // Fall through to a fresh seeded state.
  }
  return { version: 1, revision: new Date().toISOString(), collections: seedData(), settings: { ...defaultSettings, deviceId: uid() } };
}

interface DataContextValue {
  data: Collections;
  settings: AppSettings;
  revision: string;
  upsert: (collection: string, record: AnyRecord) => void;
  remove: (collection: string, id: string) => void;
  bulkUpsert: (collection: string, records: AnyRecord[]) => void;
  setSetting: (key: string, value: any) => void;
  replaceAll: (next: Partial<Persisted>) => void;
  reset: () => void;
  exportJSON: () => string;
  importJSON: (text: string) => boolean;
  syncNow: () => Promise<'pushed' | 'pulled' | 'current'>;
  clearSyncSession: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(load);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  }, [state]);

  const upsert = useCallback((collection: string, record: AnyRecord) => setState((s) => touch({
    ...s,
    collections: {
      ...s.collections,
      [collection]: (() => {
        const now = new Date().toISOString();
        const item = { ...record, updatedAt: now, createdAt: record.createdAt ?? now };
        const list = s.collections[collection] ?? [];
        return list.some((r) => r.id === item.id) ? list.map((r) => (r.id === item.id ? item : r)) : [...list, item];
      })(),
    },
  })), []);

  const remove = useCallback((collection: string, id: string) => setState((s) => touch({
    ...s, collections: { ...s.collections, [collection]: (s.collections[collection] ?? []).filter((r) => r.id !== id) },
  })), []);

  const bulkUpsert = useCallback((collection: string, records: AnyRecord[]) => setState((s) => {
    const list = [...(s.collections[collection] ?? [])];
    records.forEach((rec) => {
      const i = list.findIndex((r) => r.id === rec.id);
      if (i >= 0) list[i] = rec; else list.push(rec);
    });
    return touch({ ...s, collections: { ...s.collections, [collection]: list } });
  }), []);

  const setSetting = useCallback((key: string, v: any) => setState((s) => {
    if (s.settings[key] === v) return s;
    // Connection, key and feed settings stay on this device and do not create a data revision.
    const next = { ...s, settings: { ...s.settings, [key]: v } };
    return LOCAL_ONLY_KEYS.includes(key) ? next : touch(next);
  }), []);

  const replaceAll = useCallback((next: Partial<Persisted>) => setState((s) => touch({
    version: next.version ?? s.version,
    revision: next.revision ?? new Date().toISOString(),
    collections: next.collections ?? s.collections,
    settings: { ...defaultSettings, ...(next.settings ?? s.settings) },
  })), []);

  const reset = useCallback(() => setState(() => touch({
    version: 1, revision: new Date().toISOString(), collections: seedData(),
    settings: {
      ...defaultSettings,
      deviceId: uid(),
      ...Object.fromEntries(LOCAL_ONLY_KEYS.filter((k) => k !== 'deviceId' && k !== 'lastIntelImport').map((k) => [k, stateRef.current.settings[k]])),
    },
  })), []);

  const exportJSON = useCallback(() => JSON.stringify({ ...stateRef.current, exportedAt: new Date().toISOString() }, null, 2), []);

  const importJSON = useCallback((text: string) => {
    try {
      const parsed = JSON.parse(text);
      if (!parsed?.collections || typeof parsed.collections !== 'object') return false;
      setState(() => touch({
        version: parsed.version ?? 1,
        revision: parsed.revision ?? new Date().toISOString(),
        collections: { ...seedData(), ...parsed.collections },
        settings: {
          ...defaultSettings,
          ...(parsed.settings ?? {}),
          ...Object.fromEntries(LOCAL_ONLY_KEYS.map((k) => [k, stateRef.current.settings[k] ?? (defaultSettings as any)[k]])),
          deviceId: stateRef.current.settings.deviceId || uid(),
        },
      }));
      return true;
    } catch {
      return false;
    }
  }, []);

  const markSynced = useCallback(() => setState((s) => ({ ...s, settings: { ...s.settings, lastSyncAt: new Date().toISOString() } })), []);

  const buildPayload = useCallback((s: Persisted): SyncPayload => {
    const safeSettings = Object.fromEntries(Object.entries(s.settings).filter(([key]) => !LOCAL_ONLY_KEYS.includes(key)));
    return {
      version: s.version,
      revision: s.revision,
      collections: s.collections,
      settings: safeSettings,
      deviceId: safeSettings.deviceId ?? '',
    };
  }, []);

  const applyRemote = useCallback((remote: SyncPayload) => setState((s) => ({
    version: remote.version ?? s.version,
    revision: remote.revision ?? new Date().toISOString(),
    collections: { ...seedData(), ...remote.collections },
    settings: {
      ...defaultSettings,
      ...remote.settings,
      ...Object.fromEntries(LOCAL_ONLY_KEYS.map((k) => [k, s.settings[k] ?? (defaultSettings as any)[k]])),
      deviceId: s.settings.deviceId || uid(),
    },
  })), []);

  const syncNow = useCallback(async () => {
    const current = stateRef.current;
    const config = activeConfig(current.settings);
    if (!config.url || !config.key || !config.token || !config.userId) throw new Error('Supabase is not configured. Add the URL, anon key and sign in first.');
    const remote = await fetchRemote(config);
    if (!remote) {
      await pushRemote(config, buildPayload(current));
      markSynced();
      return 'pushed' as const;
    }
    const localRevision = current.revision || '';
    const remoteRevision = remote.revision || '';
    if (remoteRevision > localRevision) {
      applyRemote(remote);
      markSynced();
      return 'pulled' as const;
    }
    if (localRevision > remoteRevision) {
      await pushRemote(config, buildPayload(current));
      markSynced();
      return 'pushed' as const;
    }
    markSynced();
    return 'current' as const;
  }, [applyRemote, buildPayload, markSynced]);

  const clearSyncSession = useCallback(() => setState((s) => ({ ...s, settings: { ...s.settings, syncToken: '', syncUserId: '', syncEmail: '', autoSync: false } })), []);

  useEffect(() => {
    if (!state.settings.autoSync || !state.settings.syncToken || !state.settings.supabaseUrl) return;
    const timer = setTimeout(() => { syncNow().catch(() => undefined); }, 8000);
    const interval = setInterval(() => { syncNow().catch(() => undefined); }, 60000);
    return () => { clearTimeout(timer); clearInterval(interval); };
  }, [state.revision, state.settings.autoSync, state.settings.syncToken, state.settings.supabaseUrl, syncNow]);

  const value = useMemo<DataContextValue>(() => ({
    data: state.collections,
    settings: state.settings,
    revision: state.revision,
    upsert, remove, bulkUpsert, setSetting, replaceAll, reset, exportJSON, importJSON, syncNow, clearSyncSession,
  }), [state, upsert, remove, bulkUpsert, setSetting, replaceAll, reset, exportJSON, importJSON, syncNow, clearSyncSession]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside DataProvider');
  return ctx;
}

export function useCollection(name: string) {
  const { data, upsert, remove, bulkUpsert } = useData();
  const records = data[name] ?? [];
  const add = (values: Record<string, any>) => upsert(name, { id: uid(), ...values });
  return { records, add, update: upsert, remove, bulkUpsert };
}
