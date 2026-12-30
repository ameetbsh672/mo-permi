import { router } from 'expo-router';
import { useState } from 'react';

import { Screen } from '@/components/screen';
import { Btn, Card, ListItem, Toggle, Txt } from '@/components/ui';
import { confirm } from '@/lib/confirm';
import { questions } from '@/lib/content';
import { fmt, formatDate } from '@/lib/i18n';
import { drawMock, isExpired, passed, SCORED, toKey } from '@/lib/quiz';
import { useNow, useStore } from '@/lib/store';

export function TestScreen() {
  const { state, t, update } = useStore();
  const now = useNow();
  const [timed, setTimed] = useState(false);
  const expired = !!state.open && isExpired(state.open, now);
  const open = expired ? null : state.open;
  const last = [...state.mocks].sort((a, b) => b.finished.localeCompare(a.finished)).slice(0, 5);

  const start = () => {
    update((s) => ({ ...s, open: drawMock(questions, s.mocks, new Date(), timed) }));
    router.push('/mock');
  };

  return (
    <Screen title={t.tabTest}>
      {open ? (
        <Card tone="accentSoft">
          <Txt kind="heading">{t.openTest}</Txt>
          <Txt>{fmt(t.openTestText, { n: open.at + 1 })}</Txt>
          <Btn kind="main" icon="play_arrow" label={t.resume} onPress={() => router.push('/mock')} />
          <Btn
            kind="danger"
            label={t.discard}
            onPress={() => confirm(t, t.discardAsk, t.cannotUndo, t.discard, () => update((s) => ({ ...s, open: null })))}
          />
        </Card>
      ) : (
        <Card>
          {expired && <Txt color="warn">{t.expired}</Txt>}
          <Txt>{t.testRules}</Txt>
          <Toggle label={t.timer} hint={t.timerHint} value={timed} onChange={setTimed} />
          <Btn kind="main" icon="play_arrow" label={t.startTest} onPress={start} />
        </Card>
      )}
      <Card>
        <Txt kind="heading">{t.lastScores}</Txt>
        {last.length ? (
          last.map((m) => (
            <ListItem
              key={m.id}
              icon={passed(m.score) ? 'check_circle' : 'cancel'}
              color={passed(m.score) ? 'ok' : 'warn'}
              title={passed(m.score) ? t.pass : t.fail}
              detail={formatDate(state.lang, toKey(new Date(m.finished)))}
              value={`${m.score}/${SCORED}`}
              onPress={() => router.push({ pathname: '/result', params: { id: m.id } })}
            />
          ))
        ) : (
          <Txt color="muted">{t.noScores}</Txt>
        )}
      </Card>
      <Txt kind="small" color="muted">{t.notReal}</Txt>
    </Screen>
  );
}
