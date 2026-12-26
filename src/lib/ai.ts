export type Provider = 'Gemini' | 'OpenAI' | 'Anthropic';

export interface ChatTurn { role: 'user' | 'assistant'; content: string }

interface AskArgs { provider: Provider; key: string; model?: string; context: string; messages: ChatTurn[] }

async function jsonRequest(url: string, init: RequestInit, label: string) {
  let response: Response;
  try { response = await fetch(url, init); }
  catch { throw new Error(`Could not reach ${label}. Check your internet connection.`); }
  const text = await response.text();
  let body: any = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = { raw: text }; }
  if (!response.ok) {
    const message = body?.error?.message || body?.message || body?.raw || `Request failed (${response.status})`;
    throw new Error(String(message).slice(0, 400));
  }
  return body;
}

export async function askAI({ provider, key, model, context, messages }: AskArgs): Promise<string> {
  if (!key.trim()) throw new Error('Add an API key in Settings → AI Assistant first.');

  if (provider === 'Gemini') {
    const useModel = (model || 'gemini-2.5-flash').trim();
    const transcript = messages.map((m) => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content}`).join('\n\n');
    const prompt = `${context}\n\nConversation:\n${transcript}\n\nAssistant (answer the Student's last message):`;
    const body = await jsonRequest(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(useModel)}:generateContent?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 1400 } }),
    }, 'Google Gemini');
    const parts = body?.candidates?.[0]?.content?.parts;
    if (!parts?.length) throw new Error('Gemini returned an empty response.');
    return parts.map((p: any) => p.text ?? '').join('\n').trim();
  }

  if (provider === 'OpenAI') {
    const useModel = (model || 'gpt-4o-mini').trim();
    const body = await jsonRequest('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: useModel, temperature: 0.4, max_tokens: 1400, messages: [{ role: 'system', content: context }, ...messages] }),
    }, 'OpenAI');
    const content = body?.choices?.[0]?.message?.content;
    if (!content) throw new Error('OpenAI returned an empty response.');
    return String(content).trim();
  }

  if (provider === 'Anthropic') {
    const useModel = (model || 'claude-3-5-haiku-latest').trim();
    const body = await jsonRequest('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: useModel, max_tokens: 1400, system: context, messages }),
    }, 'Anthropic');
    const parts = body?.content;
    if (!parts?.length) throw new Error('Anthropic returned an empty response.');
    return parts.map((p: any) => p.text ?? '').join('\n').trim();
  }

  throw new Error('Unknown AI provider.');
}
