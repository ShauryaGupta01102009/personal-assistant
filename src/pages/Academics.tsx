import { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, CircleAlert, Layers3 } from 'lucide-react';
import { useData } from '../lib/store';
import { subjectProgress } from '../lib/metrics';
import { DataTable } from '../components/DataTable';
import { Card, Note, PageHeader, StatCard, Tabs } from '../components/ui';

export function Academics() {
  const { data } = useData();
  const [tab, setTab] = useState('All topics');
  const syllabus = data.syllabus ?? [];
  const subjects = useMemo(() => subjectProgress(data), [data]);

  const fixedFilter = tab === 'Class 11' ? { class: 'Class 11' } : tab === 'Class 12' ? { class: 'Class 12' } : ['Physics', 'Chemistry', 'Mathematics'].includes(tab) ? { subject: tab } : undefined;
  const predicate = tab === 'CS & English' ? (r: any) => ['Computer Science', 'English'].includes(r.subject) : tab === 'Needs Attention' ? (r: any) => r.status === 'Needs Attention' || r.verification === 'Needs Verification' : undefined;

  return (
    <div>
      <PageHeader eyebrow="Academics" title="CBSE Syllabus Tracker" description="Chapter and topic-level tracking for Class 11 and Class 12 PCM, Computer Science and English. Update theory, practice, revision and question-bank completion as real work happens." />
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Layers3} label="Tracked topics" value={syllabus.length} sub="Across both classes and five subjects" />
        <StatCard icon={CheckCircle2} label="Mastered" value={syllabus.filter((s) => s.status === 'Mastered').length} sub="Verified by practice and revision" tone="green" />
        <StatCard icon={BookOpen} label="In learning / practice" value={syllabus.filter((s) => ['Learning', 'Practicing', 'Revision'].includes(s.status)).length} tone="blue" />
        <StatCard icon={CircleAlert} label="Needs verification" value={syllabus.filter((s) => s.verification === 'Needs Verification').length} sub="Confirm from current official syllabus" tone="amber" />
      </div>

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {subjects.map((s) => <Card key={s.subject} className="p-4">
          <div className="text-sm font-semibold text-white">{s.subject}</div>
          <div className="mt-1 font-mono text-2xl text-sky-300">{s.progress}%</div>
          <div className="mt-1 text-[11px] text-slate-500">{s.count} topics · {s.mastered} mastered</div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full bg-sky-400/70" style={{ width: `${s.progress}%` }} /></div>
        </Card>)}
      </div>

      <Note tone="amber" className="mb-5">Chapter names follow the NCERT/CBSE structure used in the master profile. Topic strings are tracking prompts, not an official substitute. Verify the current syllabus and practical components at <a className="text-sky-300 underline" href="https://cbseacademic.nic.in/" target="_blank" rel="noreferrer">cbseacademic.nic.in</a> and record a last-verified date on each item you confirm.</Note>

      <Tabs tabs={['All topics', 'Class 11', 'Class 12', 'Physics', 'Mathematics', 'Chemistry', 'CS & English', 'Needs Attention']} active={tab} onChange={setTab} />
      <DataTable collection="syllabus" fixedFilter={fixedFilter} predicate={predicate} defaults={{ class: tab === 'Class 11' || tab === 'Class 12' ? tab : 'Class 11', status: 'Not Started', confidence: 'None', verification: 'Needs Verification', exam: 'CBSE', source: 'https://cbseacademic.nic.in/' }} />
    </div>
  );
}
