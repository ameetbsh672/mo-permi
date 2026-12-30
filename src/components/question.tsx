import { Pressable, View } from 'react-native';

import type { Question, Shown } from '@/lib/quiz';
import { fmt } from '@/lib/i18n';
import { useStore } from '@/lib/store';
import { useTheme } from '@/theme';
import { Art } from './art';
import { Card, Icon, Txt } from './ui';

/** A question with its options. `reveal` shows which one is correct and locks the choice. */
export function QuestionView({ question, shown, reveal, onChoose }: {
  question: Question;
  shown: Shown;
  reveal: boolean;
  onChoose: (option: number) => void;
}) {
  const theme = useTheme();
  const { state, t } = useStore();
  const lang = state.testLang;
  return (
    <View style={{ gap: 16 }}>
      {question.image && (
        <View style={{ alignItems: 'center' }}>
          <Art id={question.image} size={question.image.startsWith('scene') ? 210 : 150} label={t.picture} />
        </View>
      )}
      <Txt kind="heading" accessibilityLanguage={lang}>{question.text[lang]}</Txt>
      <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
        {shown.order.map((option) => {
          const chosen = shown.chosen === option;
          const right = reveal && option === question.answer;
          const wrong = reveal && chosen && !right;
          const color = right ? 'ok' : wrong ? 'warn' : chosen ? 'accent' : 'line';
          const note = right ? t.correctAnswer : wrong ? t.yourAnswer : null;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: chosen, disabled: reveal }}
              accessibilityLabel={[question.options[option][lang], note].filter(Boolean).join('. ')}
              accessibilityLanguage={lang}
              disabled={reveal}
              onPress={() => onChoose(option)}
              style={{
                minHeight: 56,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                padding: 14,
                borderRadius: 14,
                borderWidth: 2,
                borderColor: theme[color],
                backgroundColor: right ? theme.okSoft : wrong ? theme.warnSoft : chosen ? theme.accentSoft : theme.card,
              }}>
              <Icon
                name={right ? 'check_circle' : wrong ? 'cancel' : chosen ? 'radio_button_checked' : 'radio_button_unchecked'}
                color={color === 'line' ? 'muted' : color}
              />
              <View style={{ flex: 1, gap: 2 }}>
                <Txt>{question.options[option][lang]}</Txt>
                {note && (
                  <Txt kind="small" color={right ? 'ok' : 'warn'} style={{ fontWeight: '600' }}>
                    {note}
                  </Txt>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Explanation({ question, correct }: { question: Question; correct: boolean }) {
  const { state, t } = useStore();
  return (
    <Card tone={correct ? 'okSoft' : 'warnSoft'}>
      <View accessible accessibilityLiveRegion="polite" style={{ gap: 6 }}>
        <Txt kind="heading" color={correct ? 'ok' : 'warn'}>
          {correct ? t.correct : t.wrong}
        </Txt>
        <Txt>{question.explanation[state.lang]}</Txt>
        <Txt kind="small" color="muted">
          {fmt(t.source, { s: question.source })}
        </Txt>
      </View>
    </Card>
  );
}
