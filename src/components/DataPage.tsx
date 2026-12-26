import type { ReactNode } from 'react';
import { DataTable } from './DataTable';
import { Note, PageHeader } from './ui';

export function DataPage({ eyebrow, title, description, collection, note, actions, fixedFilter, defaults, predicate, compact }: {
  eyebrow?: string;
  title: string;
  description?: string;
  collection: string;
  note?: ReactNode;
  actions?: ReactNode;
  fixedFilter?: Record<string, any>;
  defaults?: Record<string, any>;
  predicate?: (r: any) => boolean;
  compact?: boolean;
}) {
  return (
    <div>
      <PageHeader eyebrow={eyebrow} title={title} description={description} actions={actions} />
      {note && <div className="mb-5"><Note tone="amber">{note}</Note></div>}
      <DataTable collection={collection} fixedFilter={fixedFilter} defaults={defaults} predicate={predicate} compact={compact} />
    </div>
  );
}
