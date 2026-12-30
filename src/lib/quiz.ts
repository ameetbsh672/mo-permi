export type Lang = 'mfe' | 'fr' | 'en';
/** The real test is in English or French only. */
export type TestLang = 'fr' | 'en';
export type Both = Record<TestLang, string>;

export const TOPICS = ['signs', 'priority', 'speed', 'parking', 'safety', 'vehicle', 'documents', 'penalties'] as const;
export type Topic = (typeof TOPICS)[number];

export type Question = {
  id: string;
  topic: Topic;
  image?: string;
  text: Both;
  options: Both[];
  answer: number;
  explanation: Record<Lang, string>;
  source: string;
  checked: string;
};

/** `date` is YYYY-MM-DD on the phone's clock. */
export type Attempt = { question: string; date: string; correct: boolean };
/** One question as it was shown. `order` and `chosen` hold positions in the question's own options. */
export type Shown = { question: string; order: number[]; chosen: number | null };
/** `elapsed` is in seconds. */
export type OpenMock = { id: string; started: string; timed: boolean; elapsed: number; at: number; shown: Shown[] };
export type Mock = { id: string; started: string; finished: string; score: number; shown: Shown[] };

export type State = {
  lang: Lang;
  testLang: TestLang;
  welcomed: boolean;
  attempts: Attempt[];
  mocks: Mock[];
  open: OpenMock | null;
};

export const PRACTICE = 5;
export const SCORED = 35;
export const PASS_MARK = 29;
export const TIME_LIMIT = 40 * 60;
export const ROUND = 10;
const DAY = 24 * 60 * 60 * 1000;

export const emptyState = (lang: Lang): State => ({
  lang,
  testLang: lang === 'en' ? 'en' : 'fr',
  welcomed: false,
  attempts: [],
  mocks: [],
  open: null,
});

const pad = (n: number) => String(n).padStart(2, '0');
export const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

type Random = () => number;
export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Progress

/** `day` is the last day this question was answered correctly since the last mistake. */
export type Mastery = { streak: number; day: string | null; mastered: boolean; review: boolean };

/** Mastered means correct twice in a row on different days. One wrong answer starts it again. */
export function progress(attempts: Attempt[]): Map<string, Mastery> {
  const all = new Map<string, Mastery>();
  for (const { question, date, correct } of attempts) {
    const old = all.get(question) ?? { streak: 0, day: null, mastered: false, review: false };
    if (!correct) {
      all.set(question, { streak: 0, day: null, mastered: false, review: true });
    } else if (old.day !== date) {
      const mastered = old.streak + 1 >= 2;
      all.set(question, { streak: old.streak + 1, day: date, mastered, review: old.review && !mastered });
    }
  }
  return all;
}

/** Mistakes still to clear. One answered correctly today waits for another day. */
export const isDue = (m: Mastery | undefined, today: string) => !!m?.review && m.day !== today;

export type PracticeSet = Topic | 'review';

/** Up to ten questions: new ones and mistakes first, then those still to master, then the rest. */
export function practiceRound(
  questions: Question[], set: PracticeSet, done: Map<string, Mastery>, today: string, random: Random = Math.random,
): Question[] {
  const rank = (q: Question) => {
    const m = done.get(q.id);
    if (!m || isDue(m, today)) return 0;
    if (!m.mastered && m.day !== today) return 1;
    return m.mastered ? 3 : 2;
  };
  const pool = questions.filter((q) => (set === 'review' ? isDue(done.get(q.id), today) : q.topic === set));
  return shuffle(shuffle(pool, random).sort((a, b) => rank(a) - rank(b)).slice(0, ROUND), random);
}

export const show = (q: Question, random: Random = Math.random): Shown => ({
  question: q.id,
  order: shuffle(q.options.map((_, i) => i), random),
  chosen: null,
});

// Mock tests

/** Splits `total` between topics in proportion to their size. The largest remainders get what is left over. */
export function quotas(sizes: Map<Topic, number>, total: number): Map<Topic, number> {
  const all = [...sizes.values()].reduce((a, b) => a + b, 0);
  const parts = [...sizes].map(([topic, size]) => ({ topic, exact: (size * total) / all }));
  const result = new Map(parts.map((p) => [p.topic, Math.floor(p.exact)]));
  let left = total - [...result.values()].reduce((a, b) => a + b, 0);
  for (const { topic } of [...parts].sort((a, b) => (b.exact % 1) - (a.exact % 1))) {
    if (left-- <= 0) break;
    result.set(topic, result.get(topic)! + 1);
  }
  return result;
}

/** Five practice questions, then 35 scored ones. Questions that have waited longest come first. */
export function drawMock(
  questions: Question[], past: Mock[], now: Date, timed: boolean, random: Random = Math.random,
): OpenMock {
  // The number of the last mock that scored each question. Unseen ones have none.
  const seen = new Map<string, number>();
  [...past]
    .sort((a, b) => a.started.localeCompare(b.started))
    .forEach((m, i) => m.shown.slice(PRACTICE).forEach((s) => seen.set(s.question, i)));
  const sizes = new Map<Topic, number>();
  for (const q of questions) sizes.set(q.topic, (sizes.get(q.topic) ?? 0) + 1);

  const scored = [...quotas(sizes, SCORED)].flatMap(([topic, n]) =>
    shuffle(questions.filter((q) => q.topic === topic), random)
      .sort((a, b) => (seen.get(a.id) ?? -1) - (seen.get(b.id) ?? -1))
      .slice(0, n),
  );
  const used = new Set(scored.map((q) => q.id));
  const practice = shuffle(questions.filter((q) => !used.has(q.id)), random).slice(0, PRACTICE);
  return {
    id: String(now.getTime()),
    started: now.toISOString(),
    timed,
    elapsed: 0,
    at: 0,
    shown: [...practice, ...shuffle(scored, random)].map((q) => show(q, random)),
  };
}

export const isExpired = (open: OpenMock, now: number) => now - Date.parse(open.started) > DAY;
export const passed = (correctScored: number) => correctScored >= PASS_MARK;
export const isCorrect = (s: Shown, questions: Map<string, Question>) =>
  s.chosen !== null && questions.get(s.question)?.answer === s.chosen;
/** Practice questions never count. */
export const score = (shown: Shown[], questions: Map<string, Question>) =>
  shown.slice(PRACTICE).filter((s) => isCorrect(s, questions)).length;

/** Closes the open mock: it gets a score, and its scored answers count towards progress. */
export function finishMock(s: State, questions: Map<string, Question>, now: Date): State {
  if (!s.open) return s;
  const { id, started, shown } = s.open;
  return {
    ...s,
    open: null,
    mocks: [...s.mocks, { id, started, finished: now.toISOString(), score: score(shown, questions), shown }],
    attempts: [
      ...s.attempts,
      ...shown
        .slice(PRACTICE)
        .filter((q) => q.chosen !== null)
        .map((q) => ({ question: q.question, date: toKey(now), correct: isCorrect(q, questions) })),
    ],
  };
}

// Backup

const bad = (): never => {
  throw new Error('Not a valid backup');
};
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown) => (typeof v === 'string' && v.length <= 100 ? v : bad());
const flag = (v: unknown) => (typeof v === 'boolean' ? v : bad());
const whole = (v: unknown, max: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max ? (v as number) : bad());
const list = <T>(v: unknown, item: (v: unknown) => T): T[] => (Array.isArray(v) ? v.map(item) : bad());
const day = (v: unknown) => (/^\d{4}-\d\d-\d\d$/.test(text(v)) ? text(v) : bad());
const moment = (v: unknown) => (Number.isNaN(Date.parse(text(v))) ? bad() : text(v));
const record = (v: unknown) => (isObject(v) ? v : bad());
const oneOf = <T extends string>(v: unknown, options: readonly T[]) => (options.includes(v as T) ? (v as T) : bad());

function checkShown(v: unknown): Shown[] {
  const shown = list(v, (x) => {
    const s = record(x);
    const order = list(s.order, (n) => whole(n, 9));
    if (!order.length || new Set(order).size !== order.length) bad();
    return { question: text(s.question), order, chosen: s.chosen === null ? null : whole(s.chosen, 9) };
  });
  return shown.length === PRACTICE + SCORED ? shown : bad();
}

/** Rebuilds the state from stored data and throws when anything is not as expected. */
export function checkState(v: unknown): State {
  const s = record(v);
  const mocks = list(s.mocks, (x) => {
    const m = record(x);
    return { id: text(m.id), started: moment(m.started), finished: moment(m.finished), score: whole(m.score, SCORED), shown: checkShown(m.shown) };
  });
  if (new Set(mocks.map((m) => m.id)).size !== mocks.length) bad();
  const o = s.open === null ? null : record(s.open);
  return {
    lang: oneOf(s.lang, ['mfe', 'fr', 'en']),
    testLang: oneOf(s.testLang, ['fr', 'en']),
    welcomed: flag(s.welcomed),
    attempts: list(s.attempts, (x) => {
      const a = record(x);
      return { question: text(a.question), date: day(a.date), correct: flag(a.correct) };
    }),
    mocks,
    open: o && {
      id: text(o.id), started: moment(o.started), timed: flag(o.timed), elapsed: whole(o.elapsed, TIME_LIMIT),
      at: whole(o.at, PRACTICE + SCORED - 1), shown: checkShown(o.shown),
    },
  };
}

const APP = 'mo-permi';
export const makeBackup = (state: State) => JSON.stringify({ app: APP, version: 1, state });
export function readBackup(file: string): State {
  const data = record(JSON.parse(file));
  if (data.app !== APP || data.version !== 1) bad();
  return checkState(data.state);
}
