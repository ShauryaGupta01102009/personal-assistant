# MISSION 2028 — Personal Command Center

A local-first, installable dashboard for Class 11 CBSE PCM planning, engineering admissions, competitions, research, technical skills, business, languages, fitness and personal branding.

## 1. Quick start

Requirements: Node.js 18+ (tested on Node 25) and a modern browser.

```powershell
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

Production build and local preview:

```powershell
npm run build
npm run preview
```

The production output is in `dist/`. It is a static site: deploy `dist/` to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages, or a local web server).

## 2. Home-screen / phone access

1. Serve the app over HTTP(S) (localhost is fine for testing; a phone needs a reachable address or a deployment).
2. On Android Chrome, open the app, then use the browser menu → **Install app** / **Add to Home screen**.
3. The manifest provides a standalone window, theme colour and app icon. A service worker caches the app shell for offline access after the first load.
4. On a phone, the Dashboard gives quick access to today's tasks and upcoming deadlines; the bottom navigation gives one-tap access to Dashboard, Tasks, Analytics and Planning.

**Native widget limitation:** a PWA alone cannot provide a true Android home-screen live widget. No native widget is claimed here. The compact mobile dashboard is the available quick-access surface. Reliable background deadline notifications would require a push service or native wrapper; the Upcoming Deadlines view is the dependable check.

## 2.1 Cloud sync — sharing data across devices

Local storage alone does not sync. To share records between your computer and phone:

1. Create a free project at **supabase.com**.
2. In Supabase **SQL Editor**, run the SQL shown in the app at **Settings → Cloud sync → Show Supabase setup SQL**. It creates one `mission_state` table with row-level security so each account can only read/write its own state.
3. Copy the project URL and anon/publishable key from **Project Settings → API**.
4. In the app, open **Settings → Cloud sync**, paste both, click **Create account** (or **Sign in** if the account already exists), then enable **Auto-sync**.
5. Install the PWA on your phone, open Settings there, enter the same URL/key, sign in with the same email/password and enable auto-sync.

Sync compares a revision timestamp: the newer copy wins. Changes are pushed after edits (debounced) and every 60 seconds while auto-sync is on. **Sync now** forces a check. Signing out only clears the local session — it does not delete local records.

The access token is stored in that browser's local storage, so avoid using a shared/public device. Export a JSON backup before major structural changes.

## 2.2 AI assistant — Ask Mission

Open **Ask Mission** in the sidebar (or the bottom navigation on mobile). It knows your tracked syllabus, weak topics, tasks, applications, projects, competitions and skill roadmap, and is instructed to give beginner-friendly explanations, full-mark CBSE-style answers and “Needs Verification” warnings for time-sensitive facts.

1. Get an API key: [Google AI Studio](https://aistudio.google.com/app/apikey) for Gemini, [OpenAI](https://platform.openai.com/api-keys), or [Anthropic](https://console.anthropic.com/).
2. Open **Settings → AI assistant & automation** (or the gear button inside Ask Mission).
3. Choose the provider, paste the key and optionally set a model. Defaults: `gemini-2.5-flash`, `gpt-4o-mini`, `claude-3-5-haiku-latest`.
4. Send a question. Conversation history is stored with your local data and travels with cloud sync if enabled.

The browser calls the provider directly; there is no app server. Keys are excluded from JSON backups and cloud sync. Never enter a key on a shared/public device.

## 2.3 Automated Intel Feed

The **Intel Feed** workspace imports `public/intel/feed.json`. A GitHub Actions workflow regenerates that file every day at **04:17 UTC (09:47 IST)** and commits it; the Pages deploy workflow then publishes the new feed.

With no secrets configured, the generator still produces:
- a rotated official resource link (CBSE, NTA, JEE Advanced, MEXT, SAT, MIT, HBCSE or WRO),
- two topic-specific revision prompts covering PCM, CS, English, robotics, finance and languages,
- recent competition/exam/olympiad news collected from Google News RSS (last 365 days only).

Optional GitHub repository secrets make it more powerful:

| Secret | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Lets the job write real AI study notes each day instead of revision prompts. |
| `GEMINI_MODEL` | Optional model override; defaults to `gemini-2.5-flash`. |
| `YOUTUBE_API_KEY` | Uses the YouTube Data API to find current lectures for the day's topics. |
| `YOUTUBE_CHANNELS` | Comma-separated YouTube channel IDs; their RSS feeds are read without an API key. |

Every generated item is marked **Needs Verification** unless it is a direct official link. The app preserves your `Saved`, `Reviewing` and `Dismissed` choices when new feeds are imported. You can turn off auto-import in Settings, refresh manually, edit/delete items and convert any item into a suggested task.

## 2.4 Opportunity Agent — find, match & prepare applications

The **Opportunity Agent** workspace (`/opportunities`) imports `public/opportunities/feed.json`, regenerated daily by the same scheduled workflow (`scripts/generate-opportunities.mjs`). It looks for programmes, workshops, internships, competitions, hackathons, olympiads, scholarships and research programmes — both in your interest fields (robotics, AI, physics, clean energy, public policy, health tech, entrepreneurship, coding, Japanese) and beyond.

- **Discovery:** 12 standing official portals plus 20 daily Google News RSS searches, filtered for last-365-day items and news noise. With `GEMINI_API_KEY` set, up to three items per day also get a short "why this may fit / what to verify" note.
- **Matching:** a transparent keyword score against your Class 11 CBSE PCM profile, interests and tracked achievements/projects. Items are labelled **Strong match**, **Verify eligibility** or **Save for later**, with reasons and explicit warnings (e.g. "18+", "college students only", "B-school"). Class 11 internship eligibility is never assumed.
- **Application kit:** one click opens a panel with an editable ready-to-paste application draft built from your real achievements/projects/skills, a document checklist (including parent/guardian consent for minors), an email-of-intent draft, a Google Form pre-fill link builder (when you supply the form's `entry.*` field IDs), notes, and a **Track as applied** button that creates a Master Task.
- **Verification:** no deadline, fee or eligibility rule is invented. Everything is **Needs Verification** until you check the official site and use **Verify details** to record the real deadline, official URL and `lastVerified` date.

**Safety boundary:** the agent never stores your passwords, solves CAPTCHAs, pays fees or clicks the final Submit on external sites. It prepares everything and hands off to the official form for your approval.

## 3. What is included

| Area | Workspace | Contents |
| --- | --- | --- |
| Dashboard | `/` | Mission overview, live calculated progress, today's tasks, deadlines, habit tracker, study-session logger, goal cards with detail modals |
| Academics | `/academics` | 437 seeded Class 11–12 CBSE PCM + CS + English topic records, chapter/topic fields, theory/practice/revision/question-bank progress, statuses and revision dates |
| Exams | `/exams` | JEE Main, JEE Advanced, MEXT Natural Sciences A, SAT, CBSE tracks; mock calendar with real scores; mistake/error notebook |
| Universities | `/universities` | MIT, MEXT/University of Tokyo, NUS, NTU, SUTD, IIT, NIT records with editable requirements, status, aid, interviews and application tasks |
| Competitions | `/competitions` | WRO, NRL, IRIS/ISEF roadmap, INSPIRE-MANAK, YIIC, school challenges; achievements and evidence fields |
| Research | `/research` | ThermoVolt, MittiFlow, AI in Public Policy, Her Haven/Femcura, Iris/ISEF, robotics builds, paused DischargeGuard; research journal |
| Skills | `/skills` | 40 skills across programming, electronics, mechanical, robotics and energy engineering; level, prerequisites, milestones, evidence |
| Business | `/business` | Business idea database, customer/validation fields, finance learning roadmap, business tasks |
| Languages | `/languages` | Japanese, English and German trackers; Japanese skill breakdown, vocabulary database with review dates |
| Fitness | `/fitness` | Activity plan, training/sleep/recovery log, habit log, health-first safety notes |
| Content | `/content` | Content ideas, platform, format, script, research, publishing status, links and metrics |
| Tasks | `/tasks` | Master task database with Today, This Week, Upcoming, Overdue, High Priority, category views and Completed |
| Planning | `/planner` | Daily / weekly / monthly plans and reviews |
| Analytics | `/analytics` | Recharts dashboards computed from real records (syllabus, tasks, mocks, habits, applications, skills, projects) |
| Ask Mission AI | `/assistant` | Context-aware chatbot with Gemini/OpenAI/Anthropic support, quick prompts and saved chat history |
| Intel Feed | `/intel` | Daily automated notes, YouTube lectures, official resources and competition/exam/olympiad alerts with status workflow |
| Opportunity Agent | `/opportunities` | Daily scanned programmes, workshops, internships, hackathons and competitions with eligibility scoring, verification, application kit and Google Form pre-fill |
| Settings | `/settings` | Mission configuration, Supabase cloud sync, AI keys, feed URL, JSON backup, CSV export, restore, official source library, PWA notes |

Every data table supports search, filters, sorting, add, edit, delete, detail view and CSV export. Records are stored in `localStorage` under `mission2028.data.v1`.

## 4. Data quality rules

- University application dates are **blank** on purpose. Nothing is an official deadline until you verify it from an official source and set the `lastVerified` date.
- Syllabus chapter names follow the NCERT/CBSE structure in the master profile; topic strings are tracking prompts. Every entry is marked **Needs Verification** until you confirm it against the current official syllabus.
- Reported achievements (WRO regional first, national rank 20, FIT 1 German) are recorded without evidence links until you add them.
- Suggested personal task dates are labelled `Suggested` and are never presented as institutional requirements.
- DischargeGuard is `Paused` and must be manually reactivated after a feasibility review.
- Progress percentages on the dashboard and analytics are calculated from records; only the per-record progress fields are user-maintained.

Official sources are seeded in Settings → Resource Library: CBSE Academic, MIT Admissions/Financial Aid, MEXT, University of Tokyo, JEE Main, JEE Advanced, College Board SAT, NUS, NTU and SUTD.

## 5. Backup and restore

- **Settings → Export JSON backup** downloads a complete snapshot including settings and all databases.
- **Settings → Export all CSV** downloads a combined CSV with a section per database.
- **Import JSON file** or **paste backup JSON** restores a snapshot. Export first — importing replaces current records.
- Clearing browser site data or using a different browser/profile will not carry data over automatically; use a JSON backup.

## 6. Tech stack and structure

React 18 + TypeScript + Tailwind CSS 3 + Vite 6, React Router 7 (hash routing), Recharts, Lucide icons. No backend or credentials required.

```text
src/
  App.tsx                 route table
  components/             layout, data tables, forms, UI kit
  lib/
    seed.ts               prepopulated mission profile and syllabus
    schema.ts             field definitions for every database
    store.tsx             localStorage persistence and import/export
    metrics.ts            all calculated progress and analytics
    ai.ts                 direct Gemini/OpenAI/Anthropic chat calls
    context.ts            builds the assistant's mission-aware prompt
    sync.ts               Supabase REST auth and state sync
    utils.ts              dates, CSV, formatting helpers
  components/             SyncPanel and the shared UI kit
  pages/                  one workspace per area
scripts/
  generate-intel.mjs           scheduled Intel Feed generator
  generate-opportunities.mjs   daily Opportunity Agent scanner and matcher
.github/workflows/
  deploy.yml              GitHub Pages deploy
  intel.yml               daily feed + opportunity generation
public/
  intel/feed.json              generated Intel Feed consumed by the app
  opportunities/feed.json      generated opportunity list consumed by the app
  manifest, service worker, PWA icons
```

## 7. Known limits

- Without Supabase configuration, storage is single-device and browser-local. With it, sync is last-write-wins by timestamp; simultaneous offline edits can overwrite one another.
- Browser notification permission exists where supported, but background deadline push is not implemented.
- Recharts bundles are large; the app still loads quickly, but the first JS chunk is ~800 kB uncompressed. Code splitting can be added later if needed.
- Always verify admissions, scholarship, exam and syllabus information from official sources before making decisions.
- The AI assistant can make mistakes. It is a study aid, not an official source.
- YouTube lectures are only included when a YouTube API key or channel IDs are configured. Without them the job still produces notes, prompts, resources and news.
- GitHub Actions cron can be delayed by GitHub during busy periods. Treat the feeds as alerts to verify, not as a real-time notification service.
- The Opportunity Agent cannot auto-register on external sites. It prepares your application kit and opens the official form; you review and submit. Registration requirements change frequently and are always marked Needs Verification.

## 8. GitHub Pages deployment

1. Install Git, then create a **public** repository named `mission-2028` on GitHub.
2. In the project folder:

   ```powershell
   git init
   git add .
   git commit -m "Initial MISSION 2028 dashboard"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/mission-2028.git
   git push -u origin main
   ```

3. In the repository, open **Settings → Pages → Build and deployment** and choose **GitHub Actions**.
4. The `.github/workflows/deploy.yml` workflow builds and publishes `dist/`. Your URL will be `https://YOUR_USERNAME.github.io/mission-2028/`.
5. The `.github/workflows/intel.yml` workflow needs **Settings → Actions → General → Workflow permissions → Read and write repository permissions** so it can commit the regenerated feeds. Add optional secrets under **Settings → Secrets and variables → Actions**.
6. To update the site later: `git add .`, `git commit -m "Update dashboard"`, `git push`.

The Vite base path is `./`, routing is hash-based, and the manifest/service worker use relative paths, so the app works at a repository subpath. personal PDF/Word documents and `.env` files are excluded by `.gitignore`.
