import questionData from '@/content/questions.json';
import signData from '@/content/signs.json';
import type { Both, Lang, Question } from './quiz';

export const GROUPS = ['warning', 'priority', 'prohibitory', 'mandatory', 'information', 'marking'] as const;
export type Group = (typeof GROUPS)[number];
export type Sign = { id: string; group: Group; name: Both; meaning: Record<Lang, string> };

export const questions = questionData as Question[];
export const questionById = new Map(questions.map((q) => [q.id, q]));
export const signs = signData as Sign[];
export const signById = new Map(signs.map((s) => [s.id, s]));
/** The oldest check, so the date shown is true for every question. */
export const checkedOn = questions.reduce((d, q) => (q.checked < d ? q.checked : d), questions[0].checked);
