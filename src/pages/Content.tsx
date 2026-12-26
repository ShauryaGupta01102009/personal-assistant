import { Camera, ExternalLink, Send } from 'lucide-react';
import { useData } from '../lib/store';
import { DataPage } from '../components/DataPage';
import { StatCard } from '../components/ui';

export function ContentPage() {
  const { data } = useData();
  const items = data.content ?? [];
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Camera} label="Content ideas" value={items.length} />
        <StatCard icon={Send} label="Published" value={items.filter((i) => i.status === 'Published').length} sub="Only count real published links" tone="green" />
        <StatCard icon={ExternalLink} label="With links" value={items.filter((i) => i.link).length} tone="blue" />
      </div>
      <DataPage eyebrow="Content creation & personal brand" title="Brand Studio" description="Engineering builds, robotics, science explainers, research, language learning and sports discipline — with accurate claims and real evidence." collection="content" note="Never present an unfinished concept as a proven product. Add the published link and honest performance numbers only after posting." defaults={{ status: 'Idea', format: 'Short video', platform: 'YouTube' }} />
    </div>
  );
}
