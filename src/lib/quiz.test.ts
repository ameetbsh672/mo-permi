/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { signArt, signIds } from '../content/sign-art.ts';
import {
  checkState, drawMock, emptyState, finishMock, isDue, isExpired, makeBackup, passed, practiceRound, PRACTICE, progress,
  quotas, readBackup, ROUND, SCORED, TOPICS,
  type Attempt, type Mock, type OpenMock, type Question, type State,
} from './quiz.ts';

const read = (name: string) => JSON.parse(readFileSync(new URL(`../content/${name}.json`, import.meta.url), 'utf8'));
const questions: Question[] = read('questions');
const signs: { id: string; name: object; meaning: object }[] = read('signs');
const byId = new Map(questions.map((q) => [q.id, q]));
const topicOf = (id: string) => byId.get(id)!.topic;
const now = new Date('2027-01-15T09:00:00');

/** Answers a mock with the given number of correct answers in each part. */
const answer = (open: OpenMock, scored: number, practice: number): OpenMock => ({
  ...open,
  shown: open.shown.map((s, i) => {
    const right = i < PRACTICE ? i < practice : i - PRACTICE < scored;
    const { answer: a } = byId.get(s.question)!;
    return { ...s, chosen: right ? a : (a + 1) % 3 };
  }),
});
const run = (open: OpenMock, base: State = emptyState('en')) => finishMock({ ...base, open }, byId, now);

for (const [scored, practice, pass] of [[29, 0, true], [28, 5, false], [35, 5, true]] as const) {
  test(`${scored} scored and ${practice} practice correct: ${pass ? 'pass' : 'fail'}`, () => {
    const { mocks, open } = run(answer(drawMock(questions, [], now, false), scored, practice));
    assert.equal(open, null);
    assert.equal(mocks[0].score, scored);
    assert.equal(passed(mocks[0].score), pass);
  });
}

test('a mock has 40 different questions, scored in proportion to topic size', () => {
  const { shown } = drawMock(questions, [], now, false);
  assert.equal(shown.length, PRACTICE + SCORED);
  assert.equal(new Set(shown.map((s) => s.question)).size, 40);
  for (const topic of TOPICS) {
    const exact = (questions.filter((q) => q.topic === topic).length * SCORED) / questions.length;
    const got = shown.slice(PRACTICE).filter((s) => topicOf(s.question) === topic).length;
    assert.ok(Math.abs(got - exact) < 1, `${topic}: ${got} for ${exact}`);
  }
});

test('quotas always add up', () => {
  const q = quotas(new Map([['signs', 1], ['speed', 1], ['parking', 1]]), 35);
  assert.equal([...q.values()].reduce((a, b) => a + b), 35);
});

test('scored questions do not repeat in six mocks, apart from the smallest rounding', () => {
  let past: Mock[] = [];
  for (let i = 0; i < 6; i++) {
    const at = new Date(now.getTime() + i * 1000);
    const open = drawMock(questions, past, at, false);
    const lastTwo = new Set(past.slice(-2).flatMap((m) => m.shown.slice(PRACTICE).map((s) => s.question)));
    assert.ok(open.shown.slice(PRACTICE).every((s) => !lastTwo.has(s.question)));
    past = [...past, { id: open.id, started: open.started, finished: open.started, score: 0, shown: open.shown }];
  }
  const all = past.flatMap((m) => m.shown.slice(PRACTICE).map((s) => s.question));
  assert.ok(all.length - new Set(all).size <= TOPICS.length * 6 - 1);
});

test('practice and unanswered questions leave progress alone', () => {
  const open = answer(drawMock(questions, [], now, true), 30, 2);
  open.shown[39] = { ...open.shown[39], chosen: null };
  const { attempts } = run(open);
  assert.equal(attempts.length, 34);
  assert.ok(!attempts.some((a) => open.shown.slice(0, PRACTICE).some((s) => s.question === a.question)));
});

test('an open mock lasts 24 hours', () => {
  const open = drawMock(questions, [], now, false);
  const hour = 3600_000;
  assert.equal(isExpired(open, now.getTime() + 24 * hour), false);
  assert.equal(isExpired(open, now.getTime() + 24 * hour + 1), true);
});

const track = (...days: [string, boolean][]) =>
  progress(days.map(([date, correct]): Attempt => ({ question: 'q', date, correct }))).get('q')!;

test('mastered means correct twice in a row on different days', () => {
  assert.equal(track(['2027-01-01', true]).mastered, false);
  assert.equal(track(['2027-01-01', true], ['2027-01-01', true]).mastered, false);
  assert.equal(track(['2027-01-01', true], ['2027-01-02', true]).mastered, true);
  assert.equal(track(['2027-01-01', true], ['2027-01-02', true], ['2027-01-03', false]).mastered, false);
  assert.equal(track(['2027-01-01', true], ['2027-01-02', false], ['2027-01-02', true]).mastered, false);
});

test('a mistake comes back on another day until it is mastered', () => {
  assert.equal(isDue(undefined, '2027-01-01'), false);
  assert.equal(isDue(track(['2027-01-01', false]), '2027-01-01'), true);
  const once = track(['2027-01-01', false], ['2027-01-01', true]);
  assert.equal(isDue(once, '2027-01-01'), false);
  assert.equal(isDue(once, '2027-01-02'), true);
  assert.equal(isDue(track(['2027-01-01', false], ['2027-01-01', true], ['2027-01-02', true]), '2027-01-03'), false);
});

test('a practice round takes new questions and mistakes before mastered ones', () => {
  const penalties = questions.filter((q) => q.topic === 'penalties');
  const known = penalties.slice(0, 4).flatMap(({ id }) =>
    ['2027-01-01', '2027-01-02'].map((date) => ({ question: id, date, correct: true })));
  const fewer = questions.filter((q) => q.topic !== 'penalties').concat(penalties, penalties.slice(4).map((q) => ({ ...q, id: `${q.id}-b` })));
  const round = practiceRound(fewer, 'penalties', progress(known), '2027-01-05');
  assert.equal(round.length, ROUND);
  assert.ok(!round.some((q) => known.some((k) => k.question === q.id)));
  assert.equal(practiceRound(questions, 'review', progress(known), '2027-01-05').length, 0);
});

test('a backup gives back the same records, and a damaged one is refused', () => {
  const state = { ...run(answer(drawMock(questions, [], now, false), 20, 1)), open: drawMock(questions, [], now, true) };
  assert.deepEqual(readBackup(makeBackup(state)), state);
  assert.throws(() => readBackup('{}'));
  assert.throws(() => readBackup('not json'));
  assert.throws(() => checkState({ ...state, attempts: [{ question: 'x', date: 'soon', correct: true }] }));
});

test('every question is complete', () => {
  assert.ok(questions.length >= 210);
  assert.equal(byId.size, questions.length);
  for (const q of questions) {
    assert.ok(TOPICS.includes(q.topic), q.id);
    assert.ok(q.options.length >= 2 && q.options[q.answer], q.id);
    for (const lang of ['en', 'fr'] as const) {
      assert.ok(q.text[lang], q.id);
      const options = q.options.map((o) => o[lang]);
      assert.ok(options.every(Boolean) && new Set(options).size === options.length, q.id);
    }
    for (const lang of ['mfe', 'fr', 'en'] as const) assert.ok(q.explanation[lang], q.id);
    assert.ok(q.source, q.id);
    assert.match(q.checked, /^\d{4}-\d\d-\d\d$/);
    assert.ok(!q.image || signArt[q.image], `${q.id} has no picture`);
  }
  assert.equal(new Set(questions.map((q) => q.text.en + (q.image ?? ''))).size, questions.length);
});

test('every sign has a picture, a name and a meaning', () => {
  assert.deepEqual(signs.map((s) => s.id).sort(), [...signIds].sort());
  for (const s of signs) assert.ok(Object.values({ ...s.name, ...s.meaning }).every(Boolean) && signArt[s.id], s.id);
});
