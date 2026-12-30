import { LanguageChoice } from '@/components/language-choice';
import { Screen } from '@/components/screen';
import { Btn, Card, Txt } from '@/components/ui';
import { useStore } from '@/lib/store';

export function WelcomeScreen() {
  const { t, update } = useStore();
  return (
    <Screen footer={<Btn kind="main" label={t.start} onPress={() => update((s) => ({ ...s, welcomed: true }))} />}>
      <Txt>{t.welcomeText}</Txt>
      <Card>
        <LanguageChoice />
      </Card>
      <Txt color="muted">{t.notReal}</Txt>
      <Txt color="muted">{t.aboutOfficial}</Txt>
    </Screen>
  );
}
