import { useState } from 'react';
import { Cpu, FolderGit2, GraduationCap } from 'lucide-react';
import { useData } from '../lib/store';
import { progressOf } from '../lib/metrics';
import { DataTable } from '../components/DataTable';
import { Note, PageHeader, StatCard, Tabs } from '../components/ui';

const TABS = ['All skills', 'Programming', 'Electronics', 'Mechanical', 'Robotics', 'Energy Engineering', 'Software & Design'];

export function Skills() {
  const [tab, setTab] = useState('All skills');
  const { data } = useData();
  const skills = data.skills ?? [];
  const predicate = tab === 'All skills' ? undefined : tab === 'Software & Design' ? (r: any) => ['Software', 'Design'].includes(r.category) : (r: any) => r.category === tab;
  return (
    <div>
      <PageHeader eyebrow="Technical development" title="Engineering Skill Roadmap" description="Python to C/C++, electronics, embedded systems, CAD, robotics and energy engineering — each with level, prerequisites, milestones and portfolio evidence." />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Cpu} label="Skills tracked" value={skills.length} sub="Across five engineering domains" />
        <StatCard icon={GraduationCap} label="Average progress" value={`${progressOf(skills)}%`} sub="Calculated from recorded progress" tone="blue" />
        <StatCard icon={FolderGit2} label="With portfolio evidence" value={skills.filter((s) => s.portfolio).length} sub="Add links only for real work" tone="green" />
      </div>
      <Note tone="amber" className="mb-5">Progress is self-reported. Add a small project, exercise or document as evidence before claiming a skill as applied or mastered.</Note>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      <DataTable collection="skills" predicate={predicate} defaults={{ category: tab === 'All skills' ? 'Programming' : tab === 'Software & Design' ? 'Software' : tab, level: 'Beginner', status: 'Not Started', progress: 0 }} />
    </div>
  );
}
