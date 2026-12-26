import { STATUS, type FieldDef, type TableMeta } from './types';

const text = (key: string, label: string, half = false): FieldDef => ({ key, label, type: 'text', half });
const area = (key: string, label: string): FieldDef => ({ key, label, type: 'textarea' });
const date = (key: string, label: string, half = false): FieldDef => ({ key, label, type: 'date', half });
const numf = (key: string, label: string, half = false): FieldDef => ({ key, label, type: 'number', half });
const select = (key: string, label: string, options: string[], half = false): FieldDef => ({ key, label, type: 'select', options, half });
const url = (key: string, label: string): FieldDef => ({ key, label, type: 'url' });
const ref = (key: string, label: string, collection: string, half = false): FieldDef => ({ key, label, type: 'ref', ref: collection, half });
const bool = (key: string, label: string, half = false): FieldDef => ({ key, label, type: 'checkbox', half });

export const SCHEMAS: Record<string, FieldDef[]> = {
  goals: [
    text('title', 'Goal'), select('category', 'Category', ['Academics', 'University', 'Exams', 'Research', 'Skills', 'Entrepreneurship', 'Language', 'Fitness', 'Branding'], true),
    area('description', 'Description'), text('linkedPage', 'Workspace route', true), date('targetDate', 'Target date', true),
    select('status', 'Status', ['Planned', 'Active', 'Blocked', 'Completed'], true), select('priority', 'Priority', STATUS.priority, true),
    numf('progress', 'Progress %', true), area('milestones', 'Milestones (one per line)'), url('evidence', 'Evidence link'), area('notes', 'Notes'),
  ],
  tasks: [
    text('title', 'Task'), area('description', 'Description'), select('category', 'Category', ['Academics', 'Applications', 'Exams', 'Research', 'Competitions', 'Skills', 'Business', 'Languages', 'Fitness', 'Content', 'Personal'], true),
    ref('linkedGoal', 'Linked goal', 'goals', true), ref('linkedProject', 'Linked project', 'projects', true), ref('linkedTopic', 'Linked syllabus topic', 'syllabus'),
    select('priority', 'Priority', STATUS.priority, true), select('status', 'Status', STATUS.task, true),
    date('startDate', 'Start date', true), date('dueDate', 'Due date', true), numf('estimatedMin', 'Estimated min', true), numf('actualMin', 'Actual min', true),
    text('recurrence', 'Recurrence', true), select('deadlineType', 'Deadline type', ['Suggested', 'Official', 'Self-set'], true),
    text('prerequisites', 'Prerequisites', true), text('nextAction', 'Next action'), url('evidence', 'Completion evidence'), area('notes', 'Notes'),
  ],
  syllabus: [
    select('subject', 'Subject', ['Physics', 'Chemistry', 'Mathematics', 'Computer Science', 'English'], true),
    text('class', 'Class', true), text('exam', 'Exam alignment', true), text('unit', 'Unit', true),
    text('chapter', 'Chapter', true), text('topic', 'Topic'), text('subtopic', 'Subtopic'),
    area('prerequisites', 'Prerequisites'), select('difficulty', 'Difficulty', ['Foundation', 'Easy', 'Moderate', 'Hard', 'Advanced'], true),
    select('priority', 'Priority', STATUS.priority, true), select('status', 'Status', STATUS.syllabus, true),
    select('confidence', 'Confidence', ['None', 'Low', 'Medium', 'High', 'Strong'], true),
    numf('theory', 'Theory %', true), numf('practice', 'Practice %', true), numf('revision', 'Revision %', true), numf('questionBank', 'Question bank %', true),
    numf('progress', 'Progress %', true), date('lastStudied', 'Last studied', true), date('nextRevision', 'Next revision', true), date('deadline', 'Deadline', true),
    select('verification', 'Verification', STATUS.verification, true), date('lastVerified', 'Last verified', true), url('source', 'Official source'),
    url('resources', 'Resources'), area('notes', 'Notes'),
  ],
  exams: [
    text('exam', 'Examination'), text('track', 'Track', true), date('targetDate', 'Target date', true), text('targetScore', 'Target score', true),
    select('registration', 'Registration', ['Not Open', 'Open', 'Registered', 'Admit Card', 'Completed'], true),
    text('weeklyTarget', 'Weekly target', true), numf('coverage', 'Syllabus coverage %', true),
    select('status', 'Status', STATUS.generic, true), date('lastVerified', 'Last verified', true), url('officialLink', 'Official link'), area('notes', 'Notes'),
  ],
  mocks: [
    ref('exam', 'Exam', 'exams', true), text('name', 'Mock / test name', true), date('date', 'Date', true),
    numf('score', 'Score', true), numf('maxScore', 'Max score', true), numf('accuracy', 'Accuracy %', true), numf('durationMin', 'Duration (min)', true),
    area('weakAreas', 'Weak areas'), area('mistakes', 'Mistakes'), area('analysis', 'Analysis'), text('nextAction', 'Next action'),
    select('status', 'Status', ['Planned', 'Completed', 'Reviewed'], true),
  ],
  examLogs: [
    ref('exam', 'Exam', 'exams', true), text('subject', 'Subject', true), text('topic', 'Topic', true), text('questionType', 'Question type', true),
    select('errorType', 'Error type', ['Concept', 'Calculation', 'Time', 'Reading', 'Strategy'], true), area('correction', 'Correction'),
    date('reviewDate', 'Review date', true), select('status', 'Status', ['Open', 'Reviewed', 'Mastered'], true), area('notes', 'Notes'),
  ],
  universities: [
    text('university', 'University'), text('country', 'Country', true), text('program', 'Program', true), text('degree', 'Exact degree title'),
    text('cycle', 'Application cycle', true), date('opens', 'Opens', true), date('deadline', 'Deadline', true),
    area('eligibility', 'Eligibility requirements'), area('exams', 'Required examinations'), area('documents', 'Required documents'),
    area('essays', 'Essays'), area('recommendations', 'Recommendation letters'), area('aid', 'Financial aid / scholarship'),
    url('portal', 'Application portal'), url('officialLink', 'Official source'),
    select('status', 'Status', STATUS.university, true), select('interview', 'Interview', ['Not Applicable', 'Pending', 'Scheduled', 'Completed'], true),
    text('decision', 'Final decision', true), text('nextAction', 'Next action'), select('verification', 'Verification', STATUS.verification, true),
    date('lastVerified', 'Last verified', true), area('notes', 'Notes'),
  ],
  competitions: [
    text('name', 'Competition'), text('organizer', 'Organizer', true), text('category', 'Category', true), text('eligibility', 'Eligibility', true),
    date('registration', 'Registration date', true), date('submissionDeadline', 'Submission deadline', true), date('eventDate', 'Event date', true),
    text('team', 'Team members'), text('role', 'Role', true), area('requirements', 'Requirements'), area('deliverables', 'Deliverables'),
    numf('progress', 'Progress %', true), text('result', 'Result', true), text('award', 'Award', true), url('evidence', 'Evidence link'),
    url('certificate', 'Certificate upload/link'), select('status', 'Status', STATUS.generic, true), area('notes', 'Notes'),
  ],
  achievements: [
    text('title', 'Achievement'), select('type', 'Type', ['Award', 'Rank', 'Certificate', 'Project', 'Leadership', 'Research', 'Academic'], true),
    text('issuer', 'Issuer / organizer', true), date('date', 'Date', true), text('level', 'Level', true), text('rank', 'Rank / grade', true),
    url('evidence', 'Evidence link'), area('notes', 'Notes'),
  ],
  projects: [
    text('title', 'Project'), area('problem', 'Problem statement'), area('researchQuestion', 'Research question'), area('objective', 'Objective'),
    text('field', 'Field', true), text('team', 'Team members', true), select('status', 'Status', STATUS.generic, true),
    area('literature', 'Research literature'), area('hypothesis', 'Hypothesis'), area('methodology', 'Methodology'), area('design', 'Design'),
    area('prototype', 'Prototype'), area('materials', 'Materials'), numf('budget', 'Budget (INR)', true), area('experiments', 'Experiments'),
    area('data', 'Data'), area('results', 'Results'), url('documentation', 'Documentation'), url('presentation', 'Presentation'),
    ref('competition', 'Competition linkage', 'competitions', true), date('deadline', 'Deadline', true), text('nextAction', 'Next action'),
    numf('progress', 'Progress %', true), url('evidence', 'Evidence link'), area('notes', 'Notes'),
  ],
  journal: [
    date('date', 'Date', true), ref('project', 'Project', 'projects', true), text('title', 'Entry title'), area('entry', 'Entry'),
    area('learning', 'What I learned'), text('nextStep', 'Next step'),
  ],
  skills: [
    text('skill', 'Skill'), select('category', 'Category', ['Programming', 'Electronics', 'Mechanical', 'Robotics', 'Energy Engineering', 'Software', 'Design'], true),
    select('level', 'Level', ['Beginner', 'Intermediate', 'Advanced'], true), text('prerequisites', 'Prerequisites', true),
    url('resources', 'Learning resource'), text('course', 'Course', true), area('projects', 'Practice projects'),
    area('practiceTasks', 'Practice tasks'), area('milestones', 'Milestones (one per line)'), numf('progress', 'Progress %', true),
    url('portfolio', 'Portfolio evidence'), select('status', 'Status', ['Not Started', 'Learning', 'Practicing', 'Applied', 'Mastered'], true),
    text('nextAction', 'Next action'), area('notes', 'Notes'),
  ],
  businessIdeas: [
    text('idea', 'Business idea'), area('problem', 'Problem'), text('customer', 'Target customer', true), area('solution', 'Proposed solution'),
    text('market', 'Market', true), text('competitors', 'Competitors', true), numf('cost', 'Cost estimate (INR)', true),
    text('revenueModel', 'Revenue model', true), select('validation', 'Validation status', ['Idea', 'Research', 'Validated Problem', 'Prototype', 'Pilot', 'Launched'], true),
    select('status', 'Status', STATUS.generic, true), text('nextAction', 'Next action'), area('notes', 'Notes'),
  ],
  financeTopics: [
    text('topic', 'Topic'), select('category', 'Category', ['Personal Finance', 'Accounting', 'Corporate Finance', 'Economics', 'Fintech', 'Entrepreneurship'], true),
    select('status', 'Status', ['Not Started', 'Learning', 'Practicing', 'Mastered'], true), numf('progress', 'Progress %', true),
    url('resource', 'Resource'), text('nextAction', 'Next action'), area('notes', 'Notes'),
  ],
  languages: [
    text('language', 'Language'), text('focus', 'Focus', true), select('level', 'Level', ['Beginner', 'Elementary', 'Intermediate', 'Advanced'], true),
    text('goal', 'Goal / milestone', true), numf('progress', 'Progress %', true), select('status', 'Status', STATUS.generic, true),
    url('resource', 'Resource'), text('nextAction', 'Next action'), area('notes', 'Notes'),
  ],
  languageTopics: [
    text('language', 'Language', true), text('skill', 'Skill / topic'), select('level', 'Level', ['Beginner', 'Intermediate', 'Advanced'], true),
    numf('progress', 'Progress %', true), select('status', 'Status', ['Not Started', 'Learning', 'Practicing', 'Strong'], true),
    text('milestone', 'Milestone', true), url('resource', 'Resource'), text('nextAction', 'Next action'), area('notes', 'Notes'),
  ],
  vocab: [
    text('language', 'Language', true), text('word', 'Word / phrase'), text('meaning', 'Meaning'), text('context', 'Example / context'),
    select('status', 'Status', ['New', 'Learning', 'Known', 'Mastered'], true), date('reviewDate', 'Review date', true), area('notes', 'Notes'),
  ],
  fitness: [
    text('activity', 'Activity'), select('category', 'Category', ['MMA', 'Calisthenics', 'Strength', 'Mobility', 'Football', 'Badminton', 'Athletics', 'Conditioning', 'Recovery'], true),
    text('frequency', 'Weekly frequency', true), text('target', 'Sustainable target', true), numf('progress', 'Progress %', true),
    select('status', 'Status', ['Planned', 'Active', 'Paused'], true), area('notes', 'Notes'), area('safety', 'Safety / recovery note'),
  ],
  habits: [
    text('habit', 'Habit'), text('category', 'Category', true), text('frequency', 'Frequency', true),
    select('status', 'Status', ['Active', 'Paused'], true), text('cue', 'Cue / trigger', true), area('notes', 'Notes'),
  ],
  habitLogs: [
    date('date', 'Date', true), ref('habit', 'Habit', 'habits', true), bool('completed', 'Completed', true), area('note', 'Note'),
  ],
  trainingLogs: [
    date('date', 'Date', true), text('activity', 'Activity', true), numf('durationMin', 'Duration (min)', true),
    select('intensity', 'Intensity', ['Light', 'Moderate', 'Hard'], true), numf('sleepHours', 'Sleep hours', true),
    numf('hydrationL', 'Hydration (L)', true), area('recovery', 'Recovery note'), area('note', 'Note'),
  ],
  plans: [
    select('type', 'Type', ['Daily', 'Weekly', 'Monthly'], true), date('date', 'Date', true), area('topThree', 'Top three priorities'),
    area('wins', 'Goals completed'), area('misses', 'Goals missed / blockers'), area('syllabusCovered', 'Syllabus covered'),
    area('weakTopics', 'Weak topics'), area('deadlines', 'Upcoming deadlines'), area('nextTargets', 'Next targets'),
    area('reflection', 'Reflection'), area('tomorrow', "Tomorrow's priorities"), numf('studyHours', 'Study hours', true),
  ],
  content: [
    text('topic', 'Content topic'), text('platform', 'Platform', true), select('format', 'Format', ['Short video', 'Long video', 'Post', 'Article', 'Write-up', 'Portfolio page'], true),
    select('status', 'Status', ['Idea', 'Research', 'Scripting', 'Production', 'Published'], true), area('script', 'Script / outline'),
    area('research', 'Research'), date('publishDate', 'Publish date', true), url('link', 'Published link'),
    numf('views', 'Views', true), numf('likes', 'Likes', true), text('nextAction', 'Next action'), area('notes', 'Notes'),
  ],
  resources: [
    text('title', 'Resource'), select('category', 'Category', ['Syllabus', 'Exam', 'University', 'Course', 'Tool', 'Official Source', 'Book'], true),
    url('url', 'Link'), text('usedFor', 'Used for', true), select('status', 'Status', ['To Review', 'In Use', 'Verified', 'Archived'], true),
    date('lastVerified', 'Last verified', true), area('notes', 'Notes'),
  ],
  intel: [
    text('title', 'Title'), select('category', 'Category', ['Study Notes', 'YouTube Lecture', 'Study Resource', 'Competition', 'Exam', 'Olympiad', 'Scholarship', 'News'], true),
    text('source', 'Source', true), url('url', 'Link'), date('published', 'Published', true),
    area('summary', 'Summary'), text('action', 'Recommended action'), select('priority', 'Priority', STATUS.priority, true),
    select('status', 'Status', ['New', 'Reviewing', 'Saved', 'Dismissed'], true), text('tags', 'Tags', true),
    select('verification', 'Verification', STATUS.verification, true), date('lastVerified', 'Last verified', true),
  ],
  opportunities: [
    text('title', 'Opportunity'), select('category', 'Category', ['Competition', 'Hackathon', 'Workshop', 'Internship', 'Research Programme', 'Scholarship', 'Olympiad', 'Programme / Bootcamp', 'Open Source', 'Portal', 'Other'], true),
    text('source', 'Source', true), url('url', 'Article / source link'), url('officialUrl', 'Official registration link'), date('published', 'Published', true),
    area('summary', 'Summary'), select('eligibility', 'Match', ['Strong match', 'Verify eligibility', 'Save for later'], true), numf('matchScore', 'Match score %', true),
    area('matchReasons', 'Why it matches (one per line)'), area('blockers', 'Eligibility warnings (one per line)'), text('tags', 'Interest tags', true),
    text('deadline', 'Deadline', true), date('verifiedDeadline', 'Verified deadline', true), select('verification', 'Verification', STATUS.verification, true),
    date('lastVerified', 'Last verified', true), select('status', 'Status', ['New', 'Reviewing', 'Preparing', 'Applied', 'Saved', 'Dismissed'], true),
    text('priority', 'Priority', true), area('aiNote', 'AI fit note'), area('notes', 'My notes'),
  ],
  chat: [
    date('date', 'Date', true), select('role', 'Role', ['user', 'assistant'], true), text('provider', 'Provider', true), area('content', 'Message'),
  ],
};

export const META: Record<string, TableMeta> = {
  goals: { title: 'Goal Command', description: 'Every long-term mission objective, its milestones and evidence.', statusField: 'status', progressField: 'progress' },
  tasks: { title: 'Master Task Database', description: 'One central task system linked to goals, projects and syllabus topics.', statusField: 'status', dateField: 'dueDate' },
  syllabus: { title: 'Academic Syllabus Tracker', description: 'Chapter and topic-level CBSE Class 11–12 coverage with exam alignment.', statusField: 'status', dateField: 'nextRevision', progressField: 'progress' },
  exams: { title: 'Entrance Exam Workspaces', description: 'JEE, MEXT, SAT and board exam preparation tracks.', statusField: 'status', progressField: 'coverage' },
  mocks: { title: 'Mock Tests & Performance', description: 'Log every mock with real scores and analysis.', statusField: 'status', dateField: 'date' },
  examLogs: { title: 'Mistake / Error Notebook', description: 'Convert every mistake into a reviewed correction.', statusField: 'status', dateField: 'reviewDate' },
  universities: { title: 'University Applications', description: 'Application requirements and status. Dates are editable and must be verified officially.', statusField: 'status', dateField: 'deadline' },
  competitions: { title: 'Competition Tracker', description: 'Robotics, research, innovation and STEM competitions.', statusField: 'status', dateField: 'submissionDeadline', progressField: 'progress' },
  achievements: { title: 'Achievements & Evidence', description: 'Awards, ranks, certificates and milestones with proof links.', dateField: 'date' },
  projects: { title: 'Research & Project Manager', description: 'Problem, method, prototype, data, results and documentation for every project.', statusField: 'status', dateField: 'deadline', progressField: 'progress' },
  journal: { title: 'Research Journal', description: 'Dated entries that make progress and learning traceable.', dateField: 'date' },
  skills: { title: 'Engineering Skill Roadmap', description: 'Programming, electronics, mechanical, robotics and energy skills.', statusField: 'status', progressField: 'progress' },
  businessIdeas: { title: 'Business Idea Database', description: 'Problems, customers, solutions, costs and validation status.', statusField: 'status' },
  financeTopics: { title: 'Finance Learning Roadmap', description: 'Personal finance, accounting, economics, fintech and startup finance.', statusField: 'status', progressField: 'progress' },
  languages: { title: 'Language Trackers', description: 'Japanese, English and future language goals.', statusField: 'status', progressField: 'progress' },
  languageTopics: { title: 'Language Skill Breakdown', description: 'Scripts, grammar, vocabulary and the four language skills.', statusField: 'status', progressField: 'progress' },
  vocab: { title: 'Vocabulary Database', description: 'Words and phrases with spaced review dates.', statusField: 'status', dateField: 'reviewDate' },
  fitness: { title: 'Fitness & Development', description: 'Sustainable training areas with health-first targets.', statusField: 'status', progressField: 'progress' },
  habits: { title: 'Habit System', description: 'The small daily behaviours that compound into mission progress.', statusField: 'status' },
  habitLogs: { title: 'Habit Log', description: 'Date-wise completion record used for consistency analytics.', dateField: 'date' },
  trainingLogs: { title: 'Training, Sleep & Recovery Log', description: 'Sessions, intensity, sleep and recovery notes.', dateField: 'date' },
  plans: { title: 'Planning Reviews', description: 'Daily, weekly and monthly plans and reflections.', dateField: 'date' },
  content: { title: 'Content & Personal Brand', description: 'Ideas, scripts, publishing schedule and performance.', statusField: 'status', dateField: 'publishDate' },
  resources: { title: 'Resource Library', description: 'Official sources, courses and tools with verification dates.', statusField: 'status', dateField: 'lastVerified' },
  intel: { title: 'Intel Feed', description: 'Automated study notes, lectures, resources and competition/exam alerts.', statusField: 'status', dateField: 'published' },
  opportunities: { title: 'Opportunity Agent', description: 'Daily discovered programmes, competitions, workshops, internships and hackathons with eligibility matching and application prep.', statusField: 'status', dateField: 'published' },
  chat: { title: 'Assistant History', description: 'Ask Mission conversation records.', dateField: 'date' },
};

export const fieldsFor = (collection: string) => SCHEMAS[collection] ?? [];
