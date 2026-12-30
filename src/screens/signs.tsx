import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { Art } from '@/components/art';
import { Screen } from '@/components/screen';
import { Choices, Txt } from '@/components/ui';
import { GROUPS, signs, type Group } from '@/lib/content';
import { useStore } from '@/lib/store';
import { useTheme } from '@/theme';

export function SignsScreen() {
  const theme = useTheme();
  const { state, t } = useStore();
  const { fontScale } = useWindowDimensions();
  const [group, setGroup] = useState<Group>('warning');
  return (
    <Screen title={t.tabSigns}>
      <Choices
        label={t.tabSigns}
        value={group}
        onChange={setGroup}
        options={GROUPS.map((value) => ({ value, label: t[`group_${value}`] }))}
      />
      <Txt color="muted">{t[`groupHint_${group}`]}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {signs.filter((s) => s.group === group).map((s) => (
          <Pressable
            key={s.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/sign', params: { id: s.id } })}
            android_ripple={{ color: theme.line }}
            style={{
              flexBasis: fontScale > 1.4 ? '100%' : '46%',
              flexGrow: 1,
              alignItems: 'center',
              gap: 10,
              padding: 14,
              borderRadius: 16,
              overflow: 'hidden',
              backgroundColor: theme.card,
            }}>
            <Art id={s.id} size={88} />
            <Txt kind="small" style={{ textAlign: 'center' }}>{s.name[state.testLang]}</Txt>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
