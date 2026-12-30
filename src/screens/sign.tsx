import { View } from 'react-native';

import { Art } from '@/components/art';
import { Screen } from '@/components/screen';
import { Card, Txt } from '@/components/ui';
import { signById } from '@/lib/content';
import { useStore } from '@/lib/store';

export function SignScreen({ id }: { id: string }) {
  const { state } = useStore();
  const sign = signById.get(id);
  if (!sign) return <Screen>{null}</Screen>;
  const other = state.testLang === 'en' ? 'fr' : 'en';
  return (
    <Screen>
      <View style={{ alignItems: 'center', paddingVertical: 8 }}>
        <Art id={sign.id} size={220} />
      </View>
      <Card>
        <View style={{ gap: 2 }}>
          <Txt kind="title" accessibilityRole="header" accessibilityLanguage={state.testLang}>{sign.name[state.testLang]}</Txt>
          <Txt color="muted" accessibilityLanguage={other}>{sign.name[other]}</Txt>
        </View>
        <Txt>{sign.meaning[state.lang]}</Txt>
      </Card>
    </Screen>
  );
}
