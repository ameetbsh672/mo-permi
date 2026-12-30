import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Bar, Btn, Card, Icon, Txt } from '@/components/ui';
import { questionById, questions } from '@/lib/content';
import { fmt } from '@/lib/i18n';
import { isDue, progress, TOPICS, type PracticeSet } from '@/lib/quiz';
import { useStore, useToday } from '@/lib/store';
import { useTheme } from '@/theme';

const icons = {
  signs: 'signpost',
  priority: 'swap_vert',
  speed: 'speed',
  parking: 'local_parking',
  safety: 'health_and_safety',
  vehicle: 'directions_car',
  documents: 'badge',
  penalties: 'gavel',
} as const;

export function LearnScreen() {
  const theme = useTheme();
  const { state, t } = useStore();
  const today = useToday();
  const done = progress(state.attempts);
  const mistakes = [...done].filter(([id, m]) => m.review && questionById.has(id));
  const due = mistakes.filter(([, m]) => isDue(m, today)).length;
  const open = (set: PracticeSet) => router.push({ pathname: '/practice', params: { set } });

  return (
    <Screen title={t.tabLearn}>
      <Card tone={due ? 'accentSoft' : 'card'}>
        <Txt kind="heading">{t.review}</Txt>
        <Txt color={due ? 'ink' : 'muted'}>
          {due === 1 ? t.reviewCountOne : due ? fmt(t.reviewCount, { n: due }) : mistakes.length ? fmt(t.reviewLater, { n: mistakes.length }) : t.reviewNone}
        </Txt>
        {due > 0 && <Btn kind="main" icon="replay" label={t.start} onPress={() => open('review')} />}
      </Card>
      {TOPICS.map((topic) => {
        const all = questions.filter((q) => q.topic === topic);
        const n = all.filter((q) => done.get(q.id)?.mastered).length;
        const label = fmt(t.masteredOf, { n, total: all.length });
        return (
          <Pressable
            key={topic}
            accessibilityRole="button"
            accessibilityLabel={`${t[`topic_${topic}`]}. ${label}`}
            onPress={() => open(topic)}
            android_ripple={{ color: theme.line }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 16, overflow: 'hidden', backgroundColor: theme.card }}>
            <Icon name={icons[topic]} color="accent" size={28} />
            <View style={{ flex: 1, gap: 6 }}>
              <Txt style={{ fontWeight: '600' }}>{t[`topic_${topic}`]}</Txt>
              <Bar value={n / all.length} />
              <Txt kind="small" color="muted">{label}</Txt>
            </View>
            <Icon name="chevron_right" color="muted" size={20} />
          </Pressable>
        );
      })}
      <Txt kind="small" color="muted">{t.masteredHint}</Txt>
    </Screen>
  );
}
