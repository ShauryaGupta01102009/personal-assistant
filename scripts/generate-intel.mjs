import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'public', 'intel', 'feed.json');
const now = new Date().toISOString();
const today = now.slice(0, 10);
const dayOfYear = Math.floor((Date.now() - Date.UTC(new Date().getUTCFullYear(), 0, 0)) / 86400000);

const TOPICS = [
  'Rotational motion: torque, angular momentum and conservation',
  'Thermodynamics: laws, Carnot cycle and entropy for CBSE',
  'Oscillations: SHM, energy and simple pendulum',
  'Electromagnetic induction: Faraday and Lenz laws',
  'Ray optics: refraction, total internal reflection and lenses',
  'Photoelectric effect: full-mark CBSE answer',
  'Chemical bonding: VSEPR, hybridisation and resonance',
  'Equilibrium: Le Chatelier principle and numericals',
  'Electrochemistry: Nernst equation and cells',
  'Organic chemistry: reaction mechanisms and named reactions',
  'Limits and derivatives: JEE foundation problems',
  'Integration: substitution, by parts and definite integrals',
  'Conic sections: parabola, ellipse and hyperbola',
  'Probability: Bayes theorem and CBSE applications',
  'Three-dimensional geometry: vectors and planes',
  'Python functions, lists and recursion for CS',
  'SQL joins and normalisation for Class 11 CS',
  'Boolean algebra and logic gates for robotics',
  'JEE Main chapter-wise PYQ strategy',
  'SAT Math: linear equations and functions',
  'MEXT Natural Sciences A: interview preparation basics',
  'Japanese N5 vocabulary: daily routine and travel',
  'Robotics kinematics: forward and inverse basics',
  'Arduino sensors and calibration workflow',
  'DC motors, drivers and feedback control fundamentals',
  'Solar energy systems and basic power calculations',
  'CBSE English report writing and letter formats',
  'Research journal writing: problem, method and evidence',
  'Entrepreneurship: customer discovery interviews',
  'Personal finance for students: budgeting and compounding',
];

const RESOURCES = [
  { title: 'CBSE Academic — official syllabus and sample papers', category: 'Study Resource', source: 'CBSE Academic', url: 'https://cbseacademic.nic.in/', summary: 'Official source for current CBSE curriculum, syllabus and assessment material. Use this to verify chapter lists before updating the syllabus tracker.' },
  { title: 'JEE Main — NTA official portal', category: 'Exam', source: 'National Testing Agency', url: 'https://jeemain.nta.nic.in/', summary: 'Official portal for JEE Main notifications, registrations and admit cards. Never rely on third-party dates without checking here.' },
  { title: 'JEE Advanced — official portal', category: 'Exam', source: 'JEE Advanced', url: 'https://jeeadv.ac.in/', summary: 'Official source for JEE Advanced information and eligibility. Verify every requirement here before recording it.' },
  { title: 'MEXT Scholarship — official information', category: 'Scholarship', source: 'MEXT Japan', url: 'https://www.mext.go.jp/en/program/scholarship/index.htm', summary: 'Official MEXT scholarship information. Application cycles and rules can change; verify directly.' },
  { title: 'College Board SAT — official site', category: 'Exam', source: 'College Board', url: 'https://satsuite.collegeboard.org/sat', summary: 'Official SAT information, practice and registration. Check here before logging any exam date.' },
  { title: 'MIT Admissions — official site', category: 'Study Resource', source: 'MIT', url: 'https://www.mit.edu/admissions-aid/', summary: 'Official MIT admissions information. Application requirements and deadlines must be verified here.' },
  { title: 'HBCSE Olympiads — official site', category: 'Olympiad', source: 'HBCSE', url: 'https://olympiads.hbcse.tifr.res.in/', summary: 'Official source for Indian National Olympiads. Use this to confirm eligibility and dates.' },
  { title: 'WRO — official world robot olympiad site', category: 'Competition', source: 'WRO Association', url: 'https://www.wro-association.org/', summary: 'Official WRO information. Verify season rules and regional event details before updating competition records.' },
];

const NEWS_QUERIES = [
  { label: 'JEE Main NTA', category: 'Exam', q: 'JEE Main 2027 site:jeemain.nta.nic.in', priority: 'High' },
  { label: 'JEE Advanced', category: 'Exam', q: 'JEE Advanced 2027 site:jeeadv.ac.in', priority: 'High' },
  { label: 'MEXT scholarship', category: 'Scholarship', q: 'MEXT scholarship 2027 site:mext.go.jp OR site:studyinjapan.go.jp', priority: 'High' },
  { label: 'SAT College Board', category: 'Exam', q: 'SAT 2027 site:collegeboard.org', priority: 'Medium' },
  { label: 'Indian Olympiads', category: 'Olympiad', q: 'olympiad 2026 site:olympiads.hbcse.tifr.res.in', priority: 'High' },
  { label: 'Singapore engineering admissions', category: 'News', q: 'undergraduate admissions 2027 site:nus.edu.sg OR site:ntu.edu.sg OR site:sutd.edu.sg', priority: 'Medium' },
];

const OFFICIAL_HINTS = ['nta.nic.in', 'jeeadv.ac.in', 'mext.go.jp', 'collegeboard.org', 'cbseacademic.nic.in', 'hbcse.tifr.res.in', 'wro-association.org', 'mit.edu', 'nus.edu.sg', 'ntu.edu.sg', 'sutd.edu.sg'];

const idFor = (key) => `auto-${createHash('sha1').update(String(key)).digest('hex').slice(0, 14)}`;

function decodeEntities(value = '') {
  return String(value)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'")
    .replace(/<[^>]+>/g, '').trim();
}

function tag(block, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = String(block).match(new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)</${escaped}>`, 'i'));
  return match ? decodeEntities(match[1]) : '';
}

function toDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? today : d.toISOString().slice(0, 10);
}

function makeItem(input) {
  const published = input.published || today;
  const verification = input.verification || 'Needs Verification';
  return {
    id: idFor(input.idKey || `${input.url || input.source || ''}|${input.title}|${published}`),
    title: String(input.title || 'Untitled item').slice(0, 220),
    category: input.category || 'News',
    source: input.source || 'MISSION 2028 scheduler',
    url: input.url || '',
    published,
    summary: String(input.summary || '').slice(0, 1800),
    action: input.action || 'Open the source, verify the claim, then add one revision action.',
    priority: input.priority || 'Medium',
    status: 'New',
    tags: input.tags || '',
    verification,
    lastVerified: verification === 'Verified' ? today : '',
  };
}

async function fetchTimed(url, init = {}, ms = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try { return await fetch(url, { ...init, signal: controller.signal }); }
  finally { clearTimeout(timer); }
}

async function getText(url) {
  const response = await fetchTimed(url, { headers: { 'User-Agent': 'MISSION-2028-Intel/1.0' } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
}

async function getJson(url, init = {}) {
  const response = await fetchTimed(url, { headers: { Accept: 'application/json', ...(init.headers || {}) }, ...init });
  const text = await response.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = { raw: text.slice(0, 300) }; }
  if (!response.ok) throw new Error(body?.error?.message || body?.message || body?.raw || `HTTP ${response.status}`);
  return body;
}

async function geminiNote(topic, apiKey, model) {
  const prompt = `Create a concise Class 11 CBSE / JEE-oriented study note on: ${topic}.\nInclude: (1) key definitions, (2) a 6-step explanation, (3) two common mistakes, (4) three practice questions with short answers, (5) one 10-minute revision task.\nWrite in simple student-friendly English. Do not invent exam dates or official requirements. Return plain text only.`;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = await getJson(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.4, maxOutputTokens: 1000 } }),
  });
  const text = (body?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n').trim();
  if (!text) throw new Error('Gemini returned an empty note.');
  return text;
}

async function youtubeSearch(topic, apiKey) {
  const url = `https://www.youtube.com/youtube/v3/search?part=snippet&type=video&maxResults=2&q=${encodeURIComponent(`${topic} Class 11 explanation`)}&key=${encodeURIComponent(apiKey)}`;
  const body = await getJson(url);
  return (body.items || []).map((video) => ({
    videoId: video.id?.videoId,
    title: video.snippet?.title || 'YouTube lecture',
    channel: video.snippet?.channelTitle || 'YouTube',
    published: toDate(video.snippet?.publishedAt),
    summary: video.snippet?.description || '',
  })).filter((v) => v.videoId);
}

async function youtubeChannelFeed(channelId) {
  const xml = await getText(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`);
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, 2).map((match) => ({
    videoId: tag(match[1], 'yt:videoId'),
    title: tag(match[1], 'title'),
    channel: tag(match[1], 'author') ? tag(tag(match[1], 'author'), 'name') || tag(match[1], 'name') : tag(match[1], 'name'),
    published: toDate(tag(match[1], 'published')),
    summary: tag(match[1], 'media:description') || `New video from channel ${channelId}.`,
  })).filter((v) => v.videoId);
}

async function newsItems(query, limit = 2) {
  const cutoff = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query.q)}&hl=en-IN&gl=IN&ceid=IN:en`;
  const xml = await getText(url);
  const blocks = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, limit);
  return blocks.map((match) => {
    const block = match[1];
    const title = tag(block, 'title');
    const link = tag(block, 'link');
    const sourceMatch = block.match(/<source[^>]*url="([^"]+)"[^>]*>([\s\S]*?)<\/source>/i);
    const sourceUrl = sourceMatch ? decodeEntities(sourceMatch[1]) : '';
    const sourceName = sourceMatch ? decodeEntities(sourceMatch[2]) : (() => { try { return new URL(link).hostname; } catch { return 'News source'; } })();
    let verification = 'Needs Verification';
    if (sourceUrl && OFFICIAL_HINTS.some((host) => sourceUrl.includes(host))) verification = 'Needs Verification';
    return makeItem({
      title,
      category: query.category,
      source: `${sourceName} · via Google News${sourceUrl ? ` (${sourceUrl})` : ''}`,
      url: link,
      published: toDate(tag(block, 'pubDate')),
      summary: `Automatically collected from a news search for “${query.label}”. Open the linked article and confirm the exact date, eligibility and requirements on the official website before acting.`,
      action: 'Verify on the official source, update lastVerified, then create a task only if it affects you.',
      priority: query.priority || 'Medium',
      tags: query.label,
      verification,
    });
  }).filter((item) => item.title && item.url && item.published >= cutoff);
}

const items = [];
const warn = (label, error) => console.warn(`[intel] ${label}: ${error instanceof Error ? error.message : String(error)}`);

const resource = RESOURCES[dayOfYear % RESOURCES.length];
items.push(makeItem({
  ...resource,
  idKey: `resource-${resource.url}`,
  published: today,
  verification: 'Verified',
  lastVerified: today,
  action: 'Open the official page, confirm the current version, then update your linked record’s last-verified date.',
  summary: `${resource.summary} Rotated official resource for ${today}.`,
}));

for (const offset of [0, 9]) {
  const topic = TOPICS[(dayOfYear + offset) % TOPICS.length];
  const key = process.env.GEMINI_API_KEY || '';
  if (key) {
    try {
      const note = await geminiNote(topic, key, process.env.GEMINI_MODEL || 'gemini-2.5-flash');
      items.push(makeItem({
        title: `AI study note: ${topic}`,
        category: 'Study Notes',
        source: 'Gemini · generated draft',
        url: 'https://cbseacademic.nic.in/',
        published: today,
        summary: note,
        action: 'Compare this draft with your NCERT/CBSE textbook, correct anything incorrect, then add the topic to revision.',
        priority: 'Medium',
        tags: 'AI draft, CBSE, revision',
        verification: 'Needs Verification',
        idKey: `note-${topic}-${today}`,
      }));
      continue;
    } catch (error) { warn('Gemini note', error); }
  }
  items.push(makeItem({
    title: `Revision prompt: ${topic}`,
    category: 'Study Notes',
    source: 'MISSION 2028 scheduler',
    url: 'https://cbseacademic.nic.in/',
    published: today,
    summary: `Prepare a full-mark answer for “${topic}”. Include definitions, a labelled step-by-step explanation, one worked example, two common mistakes and three practice questions with answers. Check it against your NCERT/CBSE textbook before marking the topic as revised.`,
    action: 'Write the answer in your notebook, mark it against your textbook, then log a revision task.',
    verification: 'Needs Verification',
    idKey: `prompt-${topic}-${today}`,
  }));
}

const youtubeKey = process.env.YOUTUBE_API_KEY || '';
const youtubeChannels = (process.env.YOUTUBE_CHANNELS || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 4);
const lectureTopics = [TOPICS[dayOfYear % TOPICS.length], TOPICS[(dayOfYear + 9) % TOPICS.length]];
for (const topic of lectureTopics) {
  if (youtubeKey) {
    try {
      const videos = await youtubeSearch(topic, youtubeKey);
      videos.forEach((video) => items.push(makeItem({
        title: video.title,
        category: 'YouTube Lecture',
        source: `YouTube · ${video.channel}`,
        url: `https://www.youtube.com/watch?v=${video.videoId}`,
        published: video.published,
        summary: `Recommended for: ${topic}. ${video.summary}`.slice(0, 1600),
        action: 'Watch at 1.25x, write three points, then solve two related questions without notes.',
        priority: 'Medium',
        tags: `YouTube, ${topic}`,
        verification: 'Needs Verification',
        idKey: `youtube-${video.videoId}`,
      })));
    } catch (error) { warn('YouTube search', error); }
  }
}
for (const channelId of youtubeChannels) {
  try {
    const videos = await youtubeChannelFeed(channelId);
    videos.forEach((video) => items.push(makeItem({
      title: video.title,
      category: 'YouTube Lecture',
      source: `YouTube · ${video.channel || channelId}`,
      url: `https://www.youtube.com/watch?v=${video.videoId}`,
      published: video.published,
      summary: video.summary || 'New video from a configured channel.',
      action: 'Check whether this lecture matches your current syllabus topic before adding it to revision.',
      verification: 'Needs Verification',
      idKey: `youtube-${video.videoId}`,
    })));
  } catch (error) { warn(`YouTube channel ${channelId}`, error); }
}

for (const query of NEWS_QUERIES) {
  try {
    items.push(...await newsItems(query));
  } catch (error) { warn(`News: ${query.label}`, error); }
}

const seen = new Set();
const unique = items.filter((item) => {
  if (!item.title || seen.has(item.id)) return false;
  seen.add(item.id);
  return true;
}).sort((a, b) => String(b.published).localeCompare(String(a.published))).slice(0, 60);

await mkdir(path.dirname(OUT), { recursive: true });
await writeFile(OUT, `${JSON.stringify({ version: 1, generatedAt: now, generatedBy: 'GitHub Actions', items: unique }, null, 2)}\n`, 'utf8');
console.log(`[intel] wrote ${unique.length} items to public/intel/feed.json`);
