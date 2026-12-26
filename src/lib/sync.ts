export interface SyncConfig {
  url: string;
  key: string;
  token?: string;
  userId?: string;
}

export interface SyncPayload {
  version: number;
  revision: string;
  collections: Record<string, any[]>;
  settings: Record<string, any>;
  deviceId: string;
}

interface Session { access_token: string; user: { id: string; email?: string } }

const clean = (url: string) => url.trim().replace(/\/+$/, '');

async function request<T = any>(config: SyncConfig, path: string, init: RequestInit = {}, authenticated = true): Promise<T> {
  const url = clean(config.url);
  if (!url || !config.key) throw new Error('Add your Supabase URL and anon key first.');
  const headers: Record<string, string> = {
    apikey: config.key,
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> || {}),
  };
  if (authenticated) {
    if (!config.token) throw new Error('Sign in before syncing.');
    headers.Authorization = `Bearer ${config.token}`;
  }
  let response: Response;
  try {
    response = await fetch(`${url}${path}`, { ...init, headers });
  } catch {
    throw new Error('Could not reach Supabase. Check the URL and your internet connection.');
  }
  const text = await response.text();
  let body: any = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  if (!response.ok) {
    const message = body?.msg || body?.message || body?.error_description || body?.error || `Request failed (${response.status})`;
    throw new Error(String(message));
  }
  return body as T;
}

export async function signIn(config: SyncConfig, email: string, password: string): Promise<Session> {
  const body = await request<Session>(config, '/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim(), password }),
  }, false);
  if (!body.access_token || !body.user?.id) throw new Error('Sign-in response was incomplete.');
  return body;
}

export async function signUp(config: SyncConfig, email: string, password: string): Promise<{ needsConfirmation: boolean }> {
  const body = await request<any>(config, '/auth/v1/signup', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim(), password }),
  }, false);
  return { needsConfirmation: !body?.access_token };
}

export async function fetchRemote(config: SyncConfig): Promise<SyncPayload | null> {
  if (!config.userId) throw new Error('Sign in before syncing.');
  const rows = await request<any[]>(config, `/rest/v1/mission_state?user_id=eq.${encodeURIComponent(config.userId)}&select=payload,updated_at`, {}, true);
  if (!Array.isArray(rows) || rows.length === 0) return null;
  const payload = rows[0].payload;
  if (!payload || typeof payload !== 'object') return null;
  return {
    version: payload.version ?? 1,
    revision: payload.revision ?? rows[0].updated_at ?? '',
    collections: payload.collections ?? {},
    settings: payload.settings ?? {},
    deviceId: payload.deviceId ?? '',
  };
}

export async function pushRemote(config: SyncConfig, payload: SyncPayload): Promise<void> {
  if (!config.userId) throw new Error('Sign in before syncing.');
  await request(config, '/rest/v1/mission_state', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify([{ user_id: config.userId, payload, updated_at: new Date().toISOString() }]),
  }, true);
}

export function activeConfig(settings: Record<string, any>): SyncConfig {
  return {
    url: settings.supabaseUrl ?? '',
    key: settings.supabaseAnonKey ?? '',
    token: settings.syncToken ?? '',
    userId: settings.syncUserId ?? '',
  };
}

export const SYNC_SQL = `create table if not exists public.mission_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.mission_state enable row level security;

create policy "Read own mission state"
  on public.mission_state for select to authenticated
  using (auth.uid() = user_id);

create policy "Insert own mission state"
  on public.mission_state for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Update own mission state"
  on public.mission_state for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);`;
