// Sample data for the expo-screenshots skill. All of it is made up.
import questions from '../../src/content/questions.json' with { type: 'json' };

const DAY = 86_400_000;
const now = Date.now();
const pad = (n) => String(n).padStart(2, '0');
const daysAgo = (n) => {
  const d = new Date(now - n * DAY);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// 5 practice questions, then 35 scored ones, spread over the topics. The first `wrong` scored ones are wrong.
const step = Math.floor(questions.length / 40);
const shown = (from, wrong) =>
  Array.from({ length: 40 }, (_, i) => {
    const q = questions[from + i * step];
    const chosen = i >= 5 && i < 5 + wrong ? (q.answer + 1) % q.options.length : q.answer;
    return { question: q.id, order: q.options.map((_, n) => n), chosen };
  });
const mock = (id, days, from, wrong) => ({
  id, started: new Date(now - days * DAY - 1_500_000).toISOString(), finished: new Date(now - days * DAY).toISOString(),
  score: 35 - wrong, shown: shown(from, wrong),
});

// Two right answers on different days master a question.
const attempts = questions.flatMap((q, i) => {
  if (i % 5 === 0) return [];
  if (i % 11 === 0) return [{ question: q.id, date: daysAgo(2), correct: false }];
  return [4, 2].slice(0, i % 3 ? 2 : 1).map((n) => ({ question: q.id, date: daysAgo(n), correct: true }));
});
const state = {
  lang: 'en', testLang: 'en', welcomed: true, attempts, open: null,
  mocks: [mock('mock-1', 9, 0, 9), mock('mock-2', 5, 1, 5), mock('mock-3', 1, 2, 3)],
};
const open = {
  id: 'open', started: new Date(now - 600_000).toISOString(), timed: true, elapsed: 600, at: 12,
  shown: shown(3, 0).map((s, i) => (i < 12 ? s : { ...s, chosen: null })),
};
const key = 'mo-permi/state';

export default {
  storage: { [key]: state },
  shots: [
    { name: 'learn', path: '/', readme: 'Progress by topic' },
    { name: 'practice', path: '/practice?set=signs', steps: [{ tap: 'No agricultural vehicles' }], readme: 'Practice, ten at a time' },
    { name: 'mock', path: '/mock', storage: { [key]: { ...state, open } }, readme: 'A mock test' },
    { name: 'result', path: '/result?id=mock-3', readme: 'Every mistake explained' },
    { name: 'signs', path: '/signs', readme: 'The signs, by group' },
    { name: 'sign', path: '/sign?id=bend-right', readme: 'What each sign means' },
    { name: 'test', path: '/test' },
    { name: 'settings', path: '/settings', height: 1100 },
    { name: 'welcome', path: '/welcome', storage: {} },
  ],
};
