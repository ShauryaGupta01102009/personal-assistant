import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'public', 'opportunities', 'feed.json');
const now = new Date().toISOString();
const today = now.slice(0, 10);

const PROFILE = {
  stage: 'Class 11',
  board: 'CBSE',
  stream: 'PCM + Computer Science',
  country: 'India',
  ageBand: '16-17',
  interests: [
    'robotics', 'wro', 'ai', 'artificial intelligence', 'machine learning', 'physics', 'space', 'astronomy',
    'solar', 'clean energy', 'renewable', 'sustainability', 'climate', 'public policy', 'health tech',
    'femtech', 'entrepreneurship', 'startup', 'coding', 'python', 'research', 'science', 'math',
    'mathematics', 'japanese', 'language', 'engineering', 'electronics', 'iot', 'automation',
    'open source', 'innovation', 'technology', 'stem', 'computer science',
  ],
  notable: ['wro', 'national robotics', 'gearxcode', 'nrl', 'isef', 'thermovolt', 'mittiflow'],
};

const POSITIVE_SIGNALS = [
  { key: 'school student', reason: 'Open to school students' },
  { key: 'high school', reason: 'High-school friendly' },
  { key: 'class 11', reason: 'Mentions Class 11' },
  { key: 'class 10', reason: 'Mentions Class 10' },
  { key: 'teen', reason: 'Teen / youth programme' },
  { key: 'youth', reason: 'Youth programme' },
  { key: 'student', reason: 'Student opportunity' },
  { key: 'india', reason: 'India-relevant' },
  { key: 'online', reason: 'Online participation possible' },
  { key: 'open to all', reason: 'Broad eligibility wording' },
  { key: 'free', reason: 'May be free (confirm on official page)' },
  { key: 'registration open', reason: 'Registration mentioned — verify status' },
  { key: 'apply now', reason: 'Application mentioned — verify status' },
];

const BLOCKERS = [
  { key: 'college students only', reason: 'Says college students only' },
  { key: 'college students', reason: 'Mentions college students — verify school eligibility' },
  { key: 'b-school', reason: 'B-school / MBA audience' },
  { key: 'mba', reason: 'MBA audience' },
  { key: 'university students only', reason: 'Says university students only' },
  { key: 'university students', reason: 'Mentions university students — verify school eligibility' },
  { key: 'undergraduate students only', reason: 'Requires undergraduate enrolment' },
  { key: '18+', reason: 'Mentions 18+ age limit — verify for Class 11' },
  { key: 'ages 18', reason: 'Mentions minimum age 18' },
  { key: 'age 18', reason: 'Mentions minimum age 18' },
  { key: 'postgraduate', reason: 'Postgraduate level' },
  { key: 'phd', reason: 'PhD level' },
  { key: 'working professionals', reason: 'For working professionals' },
  { key: 'work experience', reason: 'May require work experience' },
  { key: 'graduates only', reason: 'Graduates only' },
  { key: 'full-time employees', reason: 'For full-time employees' },
  { key: 'us high school', reason: 'US-focused programme — confirm whether Indian students can apply' },
  { key: 'bsc', reason: 'BSc / undergraduate degree required' },
  { key: 'b.sc', reason: 'BSc / undergraduate degree required' },
  { key: 'btech', reason: 'BTech / undergraduate degree required' },
  { key: 'b.tech', reason: 'BTech / undergraduate degree required' },
];

const OPPORTUNITY_WORDS = [
  'register', 'registration', 'apply', 'application', 'hackathon', 'competition', 'workshop',
  'scholarship', 'olympiad', 'challenge', 'contest', 'bootcamp', 'program', 'programme',
  'internship', 'camp', 'fair', 'call for', 'entries', 'nominations', 'open for',
  'submissions', 'opportunity', 'opportunities', 'fellowship',
];

const PAST_RESULT_WORDS = [
  'wins ', 'won ', 'gold medal', 'won gold', 'cheers', 'selected among', 'selected from',
  'ranked ', 'awarded ', 'felicitated', 'beat competition', 'win a national', 'made it ',
  'how indian-origin', 'days left to apply',
];

const STRONG_SIGNALS = [
  'class 11', 'class 10', 'school students', 'high school students', 'teen',
  'registration open', 'applications open', 'apply now', 'open to school', 'youth',
];

const PORTALS = [
  { title: 'HBCSE Indian National Olympiads — official portal', category: 'Olympiad', url: 'https://olympiads.hbcse.tifr.res.in/', tags: 'physics, chemistry, mathematics, science, olympiad', summary: 'Official hub for Indian National Olympiads and international selection camps. Check current notifications, eligibility and exam dates directly here.' },
  { title: 'WRO (World Robot Olympiad) — official site', category: 'Competition', url: 'https://www.wro-association.org/', tags: 'robotics, wro, competition, engineering, team', summary: 'Official World Robot Olympiad site for season rules, regional events and registration announcements. Verify your country/region page for current dates.' },
  { title: 'Society for Science — ISEF & research competitions', category: 'Research Programme', url: 'https://www.societyforscience.org/isef/', tags: 'research, science, isef, innovation, competition', summary: 'Official information on the International Science and Engineering Fair and affiliated fairs. Check school-fair qualification and eligibility rules.' },
  { title: 'Atal Innovation Mission — official programmes', category: 'Programme / Bootcamp', url: 'https://aim.gov.in/', tags: 'innovation, entrepreneurship, startup, school, atl, india', summary: 'Government of India innovation ecosystem including Atal Tinkering Labs and student challenges. Check which programmes are open right now.' },
  { title: 'CBSE Academic — official syllabus & innovation updates', category: 'Programme / Bootcamp', url: 'https://cbseacademic.nic.in/', tags: 'cbse, school, class 11, science, india', summary: 'Official CBSE source for curriculum, assessment and school-level initiatives. Use this to verify exam and programme announcements.' },
  { title: 'MEXT Scholarship — official Japan information', category: 'Scholarship', url: 'https://www.mext.go.jp/en/program/scholarship/index.htm', tags: 'japan, japanese, scholarship, study abroad, science', summary: 'Official MEXT scholarship information. Check the current cycle, age/grade rules and embassy deadlines before planning.' },
  { title: 'GitHub Education — Student Developer Pack', category: 'Open Source', url: 'https://education.github.com/pack', tags: 'coding, open source, software, student, tools', summary: 'Free developer tools and learning resources for students. Check the exact eligibility criteria before applying.' },
  { title: 'NASA Learning Resources — student challenges', category: 'Programme / Bootcamp', url: 'https://www.nasa.gov/learning-resources/', tags: 'space, astronomy, physics, science, stem, research', summary: 'Official NASA student learning and challenge hub. Check age band and registration windows for each activity.' },
  { title: 'MIT Admissions — official outreach & programmes', category: 'Programme / Bootcamp', url: 'https://www.mit.edu/admissions-aid/', tags: 'mit, engineering, science, research, university', summary: 'Official MIT admissions and pre-college information. Verify age, grade and application rules directly.' },
  { title: 'NUS Undergraduate Admissions — official site', category: 'Programme / Bootcamp', url: 'https://www.nus.edu.sg/', tags: 'singapore, engineering, university, science', summary: 'Official National University of Singapore information. Check outreach programmes and admission requirements here.' },
  { title: 'NTU Undergraduate Admissions — official site', category: 'Programme / Bootcamp', url: 'https://www.ntu.edu.sg/', tags: 'singapore, engineering, university, robotics', summary: 'Official Nanyang Technological University information. Verify any student programme or scholarship directly.' },
  { title: 'SUTD Admissions — official site', category: 'Programme / Bootcamp', url: 'https://www.sutd.edu.sg/', tags: 'singapore, engineering, design, innovation', summary: 'Official Singapore University of Technology and Design site. Check student outreach and application rules.' },
];

const QUERIES = [
  { label: 'Robotics competitions', category: 'Competition', tags: 'robotics, wro, engineering', q: '"robotics competition" OR "World Robot Olympiad" student 2027 India', priority: 'High' },
  { label: 'AI & coding hackathons', category: 'Hackathon', tags: 'ai, coding, python, software', q: '"AI hackathon" OR "coding hackathon" school students India 2027', priority: 'High' },
  { label: 'Student hackathons', category: 'Hackathon', tags: 'hackathon, coding, innovation', q: '"hackathon" ("school students" OR "high school" OR "Class 11") registration', priority: 'High' },
  { label: 'Science olympiads', category: 'Olympiad', tags: 'physics, chemistry, mathematics, olympiad', q: '"olympiad" registration 2027 ("class 11" OR "high school") India', priority: 'High' },
  { label: 'School research programmes', category: 'Research Programme', tags: 'research, science, project', q: '"research programme" OR "research internship" "high school" students India', priority: 'High' },
  { label: 'Summer research for teens', category: 'Research Programme', tags: 'research, stem, summer', q: '"summer research" ("high school" OR "school students") 2027', priority: 'Medium' },
  { label: 'Science fairs & exhibitions', category: 'Competition', tags: 'science, innovation, isef, project', q: '"science fair" OR "science exhibition" school students registration India', priority: 'High' },
  { label: 'Solar & clean energy challenges', category: 'Competition', tags: 'solar, clean energy, sustainability, climate', q: '"solar" OR "clean energy" OR "climate" competition school students', priority: 'Medium' },
  { label: 'Startup & innovation challenges', category: 'Competition', tags: 'entrepreneurship, startup, innovation', q: '"startup challenge" OR "innovation challenge" school students India', priority: 'Medium' },
  { label: 'Public policy & essay contests', category: 'Competition', tags: 'public policy, writing, essay, debate', q: '"essay competition" OR "policy challenge" students India 2027', priority: 'Medium' },
  { label: 'Health & femtech innovation', category: 'Hackathon', tags: 'health tech, femtech, healthcare, innovation', q: '"health innovation" OR "healthcare hackathon" students', priority: 'Medium' },
  { label: 'Robotics & engineering workshops', category: 'Workshop', tags: 'robotics, electronics, engineering, workshop', q: '"robotics workshop" OR "engineering workshop" school students India', priority: 'High' },
  { label: 'AI & Python workshops', category: 'Workshop', tags: 'ai, python, coding, workshop', q: '"AI workshop" OR "Python workshop" students India', priority: 'Medium' },
  { label: 'Japanese & language programmes', category: 'Programme / Bootcamp', tags: 'japanese, language, scholarship, exchange', q: '"Japanese language" OR "Japan exchange" programme school students India', priority: 'Medium' },
  { label: 'High-school internships', category: 'Internship', tags: 'internship, research, engineering', q: '"internship" ("high school students" OR "Class 11" OR "teen") India', priority: 'Medium' },
  { label: 'Open-source student programmes', category: 'Open Source', tags: 'open source, coding, software', q: '"open source" programme students 2027 India', priority: 'Medium' },
  { label: 'STEM scholarships', category: 'Scholarship', tags: 'scholarship, stem, science', q: '"STEM scholarship" OR "science scholarship" "class 11" India', priority: 'High' },
  { label: 'Youth leadership programmes', category: 'Programme / Bootcamp', tags: 'leadership, youth, community', q: '"youth leadership programme" OR "student leadership" India 2027', priority: 'Low' },
  { label: 'Student innovation bootcamps', category: 'Programme / Bootcamp', tags: 'innovation, entrepreneurship, bootcamp', q: '"student bootcamp" OR "innovation camp" school students India', priority: 'Medium' },
  { label: 'International teen competitions', category: 'Competition', tags: 'international, stem, competition', q: '"international competition" "high school students" science OR engineering 2027', priority: 'Medium' },
];

const idFor = (key) => `opp-${createHash('sha1').update(String(key)).digest('hex').slice(0, 14)}`;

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

async function fetchTimed(url, init = {}, ms = 18000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try { return await fetch(url, { ...init, signal: controller.signal }); }
  finally { clearTimeout(timer); }
}

async function getText(url) {
  const response = await fetchTimed(url, { headers: { 'User-Agent': 'MISSION-2028-Opportunity-Agent/1.0' } });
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

function scoreOpportunity(input) {
  const titleHay = String(input.title || '').toLowerCase();
  const hay = `${titleHay} ${input.summary || ''} ${input.tags || ''} ${input.source || ''}`.toLowerCase();
  const reasons = [];
  const blockers = [];
  const interestTags = PROFILE.interests.filter((k) => hay.includes(k));
  const achievementHits = PROFILE.notable.filter((k) => hay.includes(k));
  const hasIntent = OPPORTUNITY_WORDS.some((w) => titleHay.includes(w));
  const positiveSignals = POSITIVE_SIGNALS.filter((s) => hay.includes(s.key));

  let score = 34;
  if (interestTags.length) {
    score += Math.min(30, interestTags.length * 10);
    reasons.push(`Matches your interests: ${interestTags.slice(0, 4).join(', ')}`);
  }
  if (achievementHits.length) {
    score += Math.min(10, achievementHits.length * 5);
    reasons.push(`Connects to your tracked profile: ${achievementHits.join(', ')}`);
  }
  for (const signal of positiveSignals) { score += 5; reasons.push(signal.reason); }
  for (const blocker of BLOCKERS) {
    if (hay.includes(blocker.key)) { score -= 22; blockers.push(blocker.reason); }
  }
  if (!hasIntent) {
    score -= 26;
    blockers.push('Looks like a news report rather than an open registration');
  }
  if (PAST_RESULT_WORDS.some((w) => titleHay.includes(w))) {
    score -= 30;
    blockers.push('Reports a past result — check the organiser site for the next cycle');
  }
  if (input.category === 'Internship' && !hay.includes('high school') && !hay.includes('school student') && !hay.includes('class 11')) {
    blockers.push('Internship eligibility for Class 11 is unclear — most require college or age 18+');
    score -= 14;
  }
  if (input.category === 'Portal') {
    score = Math.min(score, 68);
    reasons.push('Official portal — check which programmes are open today');
  }
  score = Math.max(0, Math.min(100, Math.round(score)));

  const strongSignal = STRONG_SIGNALS.some((w) => hay.includes(w));
  let eligibility = 'Verify eligibility';
  if (blockers.length >= 2 || score < 40) eligibility = 'Save for later';
  else if (blockers.length === 0 && strongSignal && score >= 72 && positiveSignals.length > 0) eligibility = 'Strong match';

  const action = eligibility === 'Strong match'
    ? 'Open the official page, verify the current deadline and Class 11 eligibility, then click Prepare application.'
    : eligibility === 'Verify eligibility'
      ? 'Check the official rules for age, class and dates before preparing an application.'
      : 'Keep for later or dismiss. No deadline is assumed until verified on the official source.';

  return {
    matchScore: score,
    eligibility,
    matchReasons: reasons.slice(0, 5),
    blockers: blockers.slice(0, 4),
    interestTags,
    action,
    priority: score >= 72 ? 'High' : score >= 50 ? 'Medium' : 'Low',
  };
}

function makeItem(input) {
  const match = scoreOpportunity(input);
  return {
    id: idFor(input.idKey || `${input.officialUrl || input.url || input.source || ''}|${input.title}`),
    title: String(input.title || 'Untitled opportunity').slice(0, 220),
    category: input.category || 'Other',
    source: input.source || 'MISSION 2028 Opportunity Agent',
    url: input.url || input.officialUrl || '',
    officialUrl: input.officialUrl || input.url || '',
    published: input.published || today,
    summary: String(input.summary || '').slice(0, 1600),
    ...match,
    status: 'New',
    tags: input.tags || '',
    deadline: 'Needs Verification',
    verification: 'Needs Verification',
    lastVerified: '',
    formHint: 'Open the official registration page and check the exact fields before applying.',
  };
}

async function newsItems(query) {
  const cutoff = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query.q)}&hl=en-IN&gl=IN&ceid=IN:en`;
  const xml = await getText(url);
  const blocks = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 3);
  return blocks.map((match) => {
    const block = match[1];
    const title = tag(block, 'title');
    const link = tag(block, 'link');
    const sourceMatch = block.match(/<source[^>]*url="([^"]+)"[^>]*>([\s\S]*?)<\/source>/i);
    const sourceUrl = sourceMatch ? decodeEntities(sourceMatch[1]) : '';
    const sourceName = sourceMatch ? decodeEntities(sourceMatch[2]) : (() => { try { return new URL(link).hostname; } catch { return 'News source'; } })();
    return makeItem({
      title,
      category: query.category,
      source: `${sourceName} · via Google News`,
      url: link,
      officialUrl: sourceUrl || link,
      published: toDate(tag(block, 'pubDate')),
      tags: query.tags,
      summary: `Discovered by the daily Opportunity Agent search “${query.label}”. Open the linked report and then confirm the exact registration link, eligibility, age/class rules and deadline on the organiser's official website. Nothing here is a confirmed date.`,
      idKey: `news-${link || title}`,
    });
  }).filter((item) => {
    const t = item.title.toLowerCase();
    const noise = ['killed', 'death', 'dies', 'accident', 'explosion', 'arrest', 'fraud', 'scam', 'murder', 'injured', 'funeral', 'tragedy'];
    return item.title.length >= 14 && item.url && item.published >= cutoff && !noise.some((w) => t.includes(w));
  });
}

async function geminiHint(item, apiKey, model) {
  const prompt = `You are helping a Class 11 CBSE PCM student in India (interests: robotics, AI, physics, clean energy, research, entrepreneurship, coding, public policy) decide whether to open an opportunity listing.\nTitle: ${item.title}\nCategory: ${item.category}\nSource: ${item.source}\nSummary: ${item.summary}\n\nWrite 2 short sentences: (1) why this may or may not fit a Class 11 student, (2) the single most important thing to verify on the official website. NEVER invent dates, fees, eligibility rules or links. Plain text only, max 60 words.`;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = await getJson(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2, maxOutputTokens: 180 } }),
  });
  return (body?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n').trim();
}

const items = [];
const warn = (label, error) => console.warn(`[opportunities] ${label}: ${error instanceof Error ? error.message : String(error)}`);

for (const portal of PORTALS) {
  items.push(makeItem({
    ...portal,
    category: 'Portal',
    source: 'Verified official portal',
    officialUrl: portal.url,
    url: portal.url,
    published: today,
    summary: `${portal.summary} This is a standing official source, not a confirmed open registration. Verify current openings before acting.`,
    idKey: `portal-${portal.url}`,
  }));
}

for (const query of QUERIES) {
  try { items.push(...await newsItems(query)); }
  catch (error) { warn(`Search: ${query.label}`, error); }
  await new Promise((resolve) => setTimeout(resolve, 450));
}

const seen = new Set();
const unique = items.filter((item) => {
  const key = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 70)}|${new URL(item.url || 'https://example.invalid').hostname}`;
  if (!item.title || seen.has(key) || seen.has(item.id)) return false;
  seen.add(key); seen.add(item.id);
  return true;
}).sort((a, b) => (b.matchScore - a.matchScore) || String(b.published).localeCompare(String(a.published))).slice(0, 80);

const geminiKey = process.env.GEMINI_API_KEY || '';
if (geminiKey) {
  for (const item of unique.filter((x) => x.category !== 'Portal').slice(0, 3)) {
    try {
      const note = await geminiHint(item, geminiKey, process.env.GEMINI_MODEL || 'gemini-2.5-flash');
      if (note) item.aiNote = note.slice(0, 600);
    } catch (error) { warn('Gemini hint', error); }
  }
}

await mkdir(path.dirname(OUT), { recursive: true });
await writeFile(OUT, `${JSON.stringify({
  version: 1,
  generatedAt: now,
  generatedBy: 'MISSION 2028 Opportunity Agent',
  profileSummary: `${PROFILE.stage} ${PROFILE.board} ${PROFILE.stream}, ${PROFILE.country}, age band ${PROFILE.ageBand}`,
  policy: 'Every deadline and eligibility rule is Needs Verification until confirmed on the official source. Registration is never automated with your passwords.',
  items: unique,
}, null, 2)}\n`, 'utf8');
console.log(`[opportunities] wrote ${unique.length} items to public/opportunities/feed.json`);
