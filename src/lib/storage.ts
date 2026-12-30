import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { checkState, type State } from './quiz';

const VERSION = 1;
const SCHEMA = `
  CREATE TABLE setting (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
  CREATE TABLE attempt (id INTEGER PRIMARY KEY, question TEXT NOT NULL, date TEXT NOT NULL, correct INTEGER NOT NULL);
  CREATE TABLE mock (id TEXT PRIMARY KEY NOT NULL, started TEXT NOT NULL, finished TEXT NOT NULL, score INTEGER NOT NULL, shown TEXT NOT NULL);
`;

let opening: Promise<SQLiteDatabase> | null = null;
function database() {
  opening ??= open().catch((e) => {
    opening = null; // so "Try again" really tries again
    throw e;
  });
  return opening;
}
async function open() {
  const db = await openDatabaseAsync('mo-permi.db');
  await db.execAsync('PRAGMA journal_mode = WAL;');
  const version = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version ?? 0;
  if (version > VERSION) throw new Error('Data is from a newer version of the app');
  if (version < 1) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(SCHEMA);
      await db.execAsync(`PRAGMA user_version = ${VERSION}`);
    });
  }
  return db;
}

const settings = ({ lang, testLang, welcomed, open }: State) => ({ lang, testLang, welcomed, open });

/** null on first launch. Throws when saved data cannot be read. */
export async function loadState(): Promise<State | null> {
  const db = await database();
  const rows = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM setting');
  if (!rows.length) return null;
  const attempts = await db.getAllAsync<{ correct: number }>('SELECT question, date, correct FROM attempt ORDER BY id');
  const mocks = await db.getAllAsync<{ shown: string }>('SELECT id, started, finished, score, shown FROM mock ORDER BY started');
  return checkState({
    ...Object.fromEntries(rows.map((r) => [r.key, JSON.parse(r.value)])),
    attempts: attempts.map((a) => ({ ...a, correct: a.correct === 1 })),
    mocks: mocks.map((m) => ({ ...m, shown: JSON.parse(m.shown) })),
  });
}

/** Writes what changed since `saved` in one transaction: it all lands, or none of it does. */
export async function saveState(s: State, saved: State | null) {
  const db = await database();
  await db.withTransactionAsync(async () => {
    const before = saved && settings(saved);
    for (const [key, value] of Object.entries(settings(s))) {
      if (before && before[key as keyof typeof before] === value) continue;
      await db.runAsync('INSERT OR REPLACE INTO setting VALUES (?, ?)', key, JSON.stringify(value));
    }
    if (s.attempts !== saved?.attempts) {
      // Answers are normally only added. Anything else, such as a restored backup, rewrites the table.
      const kept = saved && saved.attempts.every((a, i) => a === s.attempts[i]) ? saved.attempts.length : 0;
      if (!kept) await db.runAsync('DELETE FROM attempt');
      const insert = await db.prepareAsync('INSERT INTO attempt (question, date, correct) VALUES (?, ?, ?)');
      try {
        for (const a of s.attempts.slice(kept)) await insert.executeAsync(a.question, a.date, Number(a.correct));
      } finally {
        await insert.finalizeAsync();
      }
    }
    if (s.mocks !== saved?.mocks) {
      await db.runAsync('DELETE FROM mock');
      for (const m of s.mocks) {
        await db.runAsync('INSERT INTO mock VALUES (?, ?, ?, ?, ?)', m.id, m.started, m.finished, m.score, JSON.stringify(m.shown));
      }
    }
  });
}
