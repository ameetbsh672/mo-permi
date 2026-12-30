import { Stack, useLocalSearchParams } from 'expo-router';

import type { PracticeSet } from '@/lib/quiz';
import { useStore } from '@/lib/store';
import { PracticeScreen } from '@/screens/practice';

export default function Practice() {
  const { set } = useLocalSearchParams<{ set: PracticeSet }>();
  const { t } = useStore();
  return (
    <>
      <Stack.Screen options={{ title: set === 'review' ? t.review : t[`topic_${set}`] }} />
      <PracticeScreen set={set} />
    </>
  );
}
