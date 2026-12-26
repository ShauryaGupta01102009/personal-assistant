import { useState } from 'react';
import { Languages as LangIcon, BookMarked, Mic } from 'lucide-react';
import { useData } from '../lib/store';
import { progressOf } from '../lib/metrics';
import { DataTable } from '../components/DataTable';
import { Note, PageHeader, StatCard, Tabs } from '../components/ui';

export function Languages() {
  const [tab, setTab] = useState('Language overview');
  const { data } = useData();
  const jp = (data.languageTopics ?? []).filter((t) => t.language === 'Japanese');
  return (
    <div>
      <PageHeader eyebrow="Linguistics & communication" title="Language Command" description="Japanese for the MEXT pathway, academic English for applications and presentations, and German foundations — tracked by script, grammar and the four skills." />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard icon={LangIcon} label="Languages tracked" value={(data.languages ?? []).length} />
        <StatCard icon={BookMarked} label="Japanese progress" value={`${progressOf(jp)}%`} sub={`${jp.length} skill areas`} tone="green" />
        <StatCard icon={Mic} label="Vocabulary entries" value={(data.vocab ?? []).length} sub="Add words with review dates" tone="blue" />
      </div>
      <Note tone="amber" className="mb-5">FIT 1 German is recorded from your profile as reported; add certificate evidence before claiming it in an application.</Note>
      <Tabs tabs={['Language overview', 'Skill breakdown', 'Vocabulary', 'Language tasks']} active={tab} onChange={setTab} />
      {tab === 'Skill breakdown' ? <DataTable collection="languageTopics" defaults={{ language: 'Japanese', level: 'Beginner', status: 'Not Started', progress: 0 }} />
        : tab === 'Vocabulary' ? <DataTable collection="vocab" defaults={{ language: 'Japanese', status: 'New' }} />
        : tab === 'Language tasks' ? <DataTable collection="tasks" predicate={(r) => r.category === 'Languages'} defaults={{ category: 'Languages', status: 'Not Started' }} />
        : <DataTable collection="languages" defaults={{ level: 'Beginner', status: 'Planned', progress: 0 }} />}
    </div>
  );
}
