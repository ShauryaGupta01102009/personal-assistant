import { useState } from 'react';
import { BriefcaseBusiness, Lightbulb, Wallet } from 'lucide-react';
import { useData } from '../lib/store';
import { DataTable } from '../components/DataTable';
import { Note, PageHeader, StatCard, Tabs } from '../components/ui';

export function Business() {
  const [tab, setTab] = useState('Business Ideas');
  const { data } = useData();
  return (
    <div>
      <PageHeader eyebrow="Business & entrepreneurship" title="Venture Lab" description="Problem identification, customer discovery, validation, product experiments and the finance learning roadmap toward practical business experience before age 24." />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Lightbulb} label="Ideas in database" value={(data.businessIdeas ?? []).length} />
        <StatCard icon={BriefcaseBusiness} label="Validated beyond idea" value={(data.businessIdeas ?? []).filter((i) => !['Idea', 'Research'].includes(i.validation)).length} tone="green" />
        <StatCard icon={Wallet} label="Finance topics" value={(data.financeTopics ?? []).length} sub="Personal to startup finance" tone="blue" />
      </div>
      <Note tone="amber" className="mb-5">Business ideas are hypotheses. Record customer conversations, cost estimates and experiments before treating any idea as validated.</Note>
      <Tabs tabs={['Business Ideas', 'Finance Roadmap', 'Business tasks']} active={tab} onChange={setTab} />
      {tab === 'Finance Roadmap' ? <DataTable collection="financeTopics" defaults={{ status: 'Not Started', progress: 0 }} />
        : tab === 'Business tasks' ? <DataTable collection="tasks" predicate={(r) => r.category === 'Business'} defaults={{ category: 'Business', status: 'Not Started' }} />
        : <DataTable collection="businessIdeas" defaults={{ status: 'Planned', validation: 'Idea' }} />}
    </div>
  );
}
