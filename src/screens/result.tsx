import { router } from 'expo-router';
import { View } from 'react-native';

import { Art } from '@/components/art';
import { Screen } from '@/components/screen';
import { Btn, Card, Txt } from '@/components/ui';
import { confirm } from '@/lib/confirm';
import { questionById } from '@/lib/content';
import { fmt, formatDate } from '@/lib/i18n';
import { isCorrect, passed, PRACTICE, SCORED, toKey } from '@/lib/quiz';
import { useStore } from '@/lib/store';

export function ResultScreen({ id }: { id: string }) {
  const { state, t, update } = useStore();
  const mock = state.mocks.find((m) => m.id === id);
  if (!mock) return <Screen>{null}</Screen>;

  const pass = passed(mock.score);
  // A question may have been removed from the app since.
  const wrong = mock.shown.slice(PRACTICE).flatMap((s) => {
    const question = questionById.get(s.question);
    return question && !isCorrect(s, questionById) ? [{ question, chosen: s.chosen }] : [];
  });
  const remove = () =>
    confirm(t, t.deleteResultAsk, t.cannotUndo, t.delete, () => {
      router.back();
      update((s) => ({ ...s, mocks: s.mocks.filter((m) => m.id !== id) }));
    });

  return (
    <Screen>
      <Card tone={pass ? 'okSoft' : 'warnSoft'}>
        <Txt kind="heading" color={pass ? 'ok' : 'warn'}>{pass ? t.pass : t.fail}</Txt>
        <Txt style={{ fontSize: 40, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{`${mock.score}/${SCORED}`}</Txt>
        <Txt>{t.needed}</Txt>
        <Txt kind="small" color="muted">{formatDate(state.lang, toKey(new Date(mock.finished)))}</Txt>
      </Card>
      <Txt kind="small" color="muted">{t.notReal}</Txt>
      <Txt kind="heading" accessibilityRole="header">{t.toReview}</Txt>
      {!wrong.length && <Txt>{t.allCorrect}</Txt>}
      {wrong.map(({ question, chosen }) => (
        <Card key={question.id}>
          {question.image && <Art id={question.image} size={100} label={t.picture} />}
          <Txt style={{ fontWeight: '600' }}>{question.text[state.testLang]}</Txt>
          <View style={{ gap: 2 }}>
            <Txt kind="small" color="warn" style={{ fontWeight: '600' }}>{t.yourAnswer}</Txt>
            <Txt>{chosen === null ? t.notAnswered : question.options[chosen]?.[state.testLang]}</Txt>
          </View>
          <View style={{ gap: 2 }}>
            <Txt kind="small" color="ok" style={{ fontWeight: '600' }}>{t.correctAnswer}</Txt>
            <Txt>{question.options[question.answer][state.testLang]}</Txt>
          </View>
          <Txt>{question.explanation[state.lang]}</Txt>
          <Txt kind="small" color="muted">{fmt(t.source, { s: question.source })}</Txt>
        </Card>
      ))}
      <Btn kind="danger" label={t.deleteResult} onPress={remove} />
    </Screen>
  );
}
