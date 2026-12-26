export type AnyRecord = Record<string, any> & { id: string; createdAt?: string; updatedAt?: string };

export type Collections = Record<string, AnyRecord[]>;

export interface AppSettings {
  missionTitle: string;
  session: string;
  missionDate: string;
  studentName: string;
  [key: string]: any;
}

export interface FieldDef {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'multiselect' | 'checkbox' | 'url' | 'ref' | 'tags';
  options?: string[];
  ref?: string;
  placeholder?: string;
  help?: string;
  half?: boolean;
}

export interface TableMeta {
  title: string;
  description?: string;
  statusField?: string;
  dateField?: string;
  progressField?: string;
}

export const STATUS = {
  task: ['Not Started', 'In Progress', 'Blocked', 'Done'],
  priority: ['Critical', 'High', 'Medium', 'Low'],
  syllabus: ['Not Started', 'Learning', 'Practicing', 'Revision', 'Mastered', 'Needs Attention'],
  generic: ['Planned', 'Active', 'Blocked', 'Completed', 'Paused'],
  verification: ['Verified', 'Needs Verification', 'Estimated'],
  university: ['Research', 'Eligibility Check', 'In Progress', 'Submitted', 'Interview', 'Decision', 'Closed'],
};
