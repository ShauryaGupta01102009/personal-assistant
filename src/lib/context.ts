import type { Collections } from './types';

export function missionContext(data: Collections, settings: Record<string, any>): string {
  const goals = (data.goals ?? []).map((g) => g.title).join(', ');
  const syllabus = data.syllabus ?? [];
  const subjects = ['Physics', 'Chemistry', 'Mathematics', 'Computer Science', 'English']
    .map((s) => `${s}: ${syllabus.filter((i) => i.subject === s).length} tracked topics`).join('; ');
  const weak = syllabus.filter((i) => i.status === 'Needs Attention' || i.confidence === 'Low').slice(0, 12).map((i) => `${i.subject} / ${i.chapter} / ${i.topic}`).join('; ') || 'none recorded yet';
  const tasks = (data.tasks ?? []).filter((t) => t.status !== 'Done').slice(0, 12).map((t) => `${t.title} (${t.priority}, due ${t.dueDate || 'no date'})`).join('; ') || 'none';
  const universities = (data.universities ?? []).map((u) => `${u.university} [${u.status}]`).join('; ');
  const projects = (data.projects ?? []).map((p) => `${p.title} [${p.status}]`).join('; ');
  const competitions = (data.competitions ?? []).map((c) => `${c.name} [${c.status}]`).join('; ');
  const skills = (data.skills ?? []).filter((s) => s.status !== 'Not Started').slice(0, 15).map((s) => `${s.skill} [${s.level}]`).join('; ') || 'none recorded yet';
  const languages = (data.languages ?? []).map((l) => `${l.language} (${l.level})`).join(', ');
  const intel = (data.intel ?? []).slice(0, 8).map((i) => `${i.title} — ${i.summary || ''}`).join('; ') || 'no feed items yet';

  return `You are the built-in assistant for MISSION 2028, a personal command center for an Indian Class 11 CBSE PCM student aiming for MIT, MEXT/University of Tokyo, JEE, SAT and interdisciplinary engineering/entrepreneurship.\n\nProfile: ${settings.session || 'Class 11 CBSE PCM'}. Long-term goal: technically strong engineer-builder and entrepreneur in mechatronics/robotics, energy, CS/EECS and fintech, with a business before age 24. Values detailed beginner-friendly explanations, full-mark CBSE exam answers, honest claims and verified information.\n\nCurrent tracked state:\n- Goals: ${goals}\n- Syllabus: ${subjects}\n- Weak/needs-attention topics: ${weak}\n- Open tasks: ${tasks}\n- University pathways: ${universities}\n- Projects: ${projects}\n- Competitions: ${competitions}\n- Active skills: ${skills}\n- Languages: ${languages}\n- Latest intel feed items: ${intel}\n\nRules:\n1. Give practical, specific guidance tied to this student's actual goals and tracked data.\n2. For CBSE questions, use clear reasoning and full-mark answer structure with definitions, steps and diagrams described in words where useful.\n3. Never invent university deadlines, exam dates, scholarship rules or syllabus requirements. Say "Needs Verification" and point to official sources.\n4. Keep claims honest: projects are concepts or works in progress unless evidence proves otherwise.\n5. Prefer short sections with headings, bullet points and a concrete next action.\n6. If the student asks you to add a task, reply with a concise task title and suggested due date they can add using Quick Add.`;
}
