import { Redirect } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { AppState, View } from 'react-native';

import { QuestionView } from '@/components/question';
import { Screen } from '@/components/screen';
import { Bar, Btn, Txt } from '@/components/ui';
import { questionById } from '@/lib/content';
import { fmt, formatTime } from '@/lib/i18n';
import { finishMock, isExpired, PRACTICE, SCORED, TIME_LIMIT, type OpenMock } from '@/lib/quiz';
import { useNow, useStore } from '@/lib/store';

export function MockScreen() {
  const { state } = useStore();
  const now = useNow();
  // The id is kept so that the screen can move on to the result once the test is closed.
  const [id] = useState(state.open?.id);
  const open = state.open;
  if (open && !isExpired(open, now) && open.shown.every((s) => questionById.has(s.question))) return <Running open={open} />;
  if (id && state.mocks.some((m) => m.id === id)) return <Redirect href={{ pathname: '/result', params: { id } }} />;
  return <Redirect href="/test" />;
}

function Running({ open }: { open: OpenMock }) {
  const { t, update } = useStore();
  const [elapsed, setElapsed] = useState(open.elapsed);
  const clock = useRef(open.elapsed);
  const { at, timed } = open;
  const shown = open.shown[at];
  const question = questionById.get(shown.question)!;
  const last = at === open.shown.length - 1;

  const change = (edit: (o: OpenMock) => Partial<OpenMock>) =>
    update((s) => (s.open ? { ...s, open: { ...s.open, ...edit(s.open) } } : s));
  const finish = () => update((s) => finishMock(s, questionById, new Date()));

  const tick = useEffectEvent((seconds: number) => {
    clock.current = Math.min(clock.current + seconds, TIME_LIMIT);
    setElapsed(clock.current);
    if (clock.current >= TIME_LIMIT) finish();
  });
  const keepTime = useEffectEvent(() => change(() => ({ elapsed: Math.floor(clock.current) })));

  // The clock runs only while the test is on screen. Leaving pauses it.
  useEffect(() => {
    if (!timed) return;
    let before = Date.now();
    let running = true;
    const timer = setInterval(() => {
      const now = Date.now();
      if (running) tick((now - before) / 1000);
      before = now;
    }, 1000);
    const sub = AppState.addEventListener('change', (s) => {
      running = s === 'active';
      before = Date.now();
      if (!running) keepTime();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
      keepTime();
    };
  }, [timed]);

  const next = () => (last ? finish() : change((o) => ({ at: o.at + 1, elapsed: Math.floor(clock.current) })));

  return (
    <Screen
      key={at}
      footer={<Btn kind="main" label={last ? t.finish : t.next} disabled={shown.chosen === null} onPress={next} />}>
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 16 }}>
          <Txt kind="small" color="muted">
            {at < PRACTICE
              ? fmt(t.practiceOf, { n: at + 1, total: PRACTICE })
              : fmt(t.questionOf, { n: at - PRACTICE + 1, total: SCORED })}
          </Txt>
          {timed && (
            <Txt kind="small" style={{ fontVariant: ['tabular-nums'] }}>
              {fmt(t.timeLeft, { t: formatTime(TIME_LIMIT - elapsed) })}
            </Txt>
          )}
        </View>
        <Bar value={at / open.shown.length} />
      </View>
      <QuestionView
        question={question}
        shown={shown}
        reveal={false}
        onChoose={(chosen) => change((o) => ({ shown: o.shown.map((s, i) => (i === o.at ? { ...s, chosen } : s)) }))}
      />
      {at === 0 && <Txt kind="small" color="muted">{t.leaveNote}</Txt>}
    </Screen>
  );
}
