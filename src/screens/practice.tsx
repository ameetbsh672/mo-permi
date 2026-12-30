import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { View, type ScrollViewInstance } from 'react-native';

import { Explanation, QuestionView } from '@/components/question';
import { Screen } from '@/components/screen';
import { Bar, Btn, Card, Txt } from '@/components/ui';
import { questions } from '@/lib/content';
import { fmt } from '@/lib/i18n';
import { practiceRound, progress, show, toKey, type PracticeSet, type State } from '@/lib/quiz';
import { useStore } from '@/lib/store';

const newRound = (set: PracticeSet, s: State) =>
  practiceRound(questions, set, progress(s.attempts), toKey(new Date())).map((question) => ({ question, shown: show(question) }));

export function PracticeScreen({ set }: { set: PracticeSet }) {
  const { state, t, update } = useStore();
  const [round, setRound] = useState(() => newRound(set, state));
  const [at, setAt] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);

  if (!round.length) {
    return (
      <Screen footer={<Btn kind="main" label={t.done} onPress={() => router.back()} />}>
        <Txt>{t.nothingHere}</Txt>
      </Screen>
    );
  }

  if (at === round.length) {
    const right = round.filter((r) => r.shown.chosen === r.question.answer).length;
    return (
      <Screen
        footer={
          <>
            <Btn
              kind="main"
              label={t.another}
              onPress={() => {
                setRound(newRound(set, state));
                setAt(0);
              }}
            />
            <Btn label={t.done} onPress={() => router.back()} />
          </>
        }>
        <Card>
          <Txt kind="heading" accessibilityLiveRegion="polite">{t.roundDone}</Txt>
          <Txt kind="title">{fmt(t.roundScore, { n: right, total: round.length })}</Txt>
          {right < round.length && <Txt color="muted">{t.roundReview}</Txt>}
        </Card>
      </Screen>
    );
  }

  const { question, shown } = round[at];
  const answered = shown.chosen !== null;
  const choose = (chosen: number) => {
    if (answered) return;
    setRound((all) => all.map((r, i) => (i === at ? { ...r, shown: { ...r.shown, chosen } } : r)));
    const attempt = { question: question.id, date: toKey(new Date()), correct: chosen === question.answer };
    update((s) => ({ ...s, attempts: [...s.attempts, attempt] }));
  };
  return (
    <Screen
      key={at}
      scroll={scroll}
      footer={<Btn kind="main" label={t.next} disabled={!answered} onPress={() => setAt(at + 1)} />}>
      <View style={{ gap: 8 }}>
        <Txt kind="small" color="muted">{fmt(t.questionOf, { n: at + 1, total: round.length })}</Txt>
        <Bar value={at / round.length} />
      </View>
      <QuestionView question={question} shown={shown} reveal={answered} onChoose={choose} />
      {answered && (
        <View onLayout={() => scroll.current?.scrollToEnd({ animated: true })}>
          <Explanation question={question} correct={shown.chosen === question.answer} />
        </View>
      )}
    </Screen>
  );
}
