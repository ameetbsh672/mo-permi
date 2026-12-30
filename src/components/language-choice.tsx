import { View } from 'react-native';

import { languageNames } from '@/lib/i18n';
import type { Lang, TestLang } from '@/lib/quiz';
import { useStore } from '@/lib/store';
import { Choices, Txt } from './ui';

const option = <T extends Lang>(value: T) => ({ value, label: languageNames[value] });

/** Two choices: Kreol is for menus and explanations, because the real test does not offer it. */
export function LanguageChoice() {
  const { state, t, update } = useStore();
  return (
    <>
      <View style={{ gap: 8 }}>
        <Txt kind="heading">{t.language}</Txt>
        <Choices<Lang>
          label={t.language}
          value={state.lang}
          onChange={(lang) => update((s) => ({ ...s, lang }))}
          options={[option('mfe'), option('fr'), option('en')]}
        />
      </View>
      <View style={{ gap: 8 }}>
        <Txt kind="heading">{t.testLanguage}</Txt>
        <Choices<TestLang>
          label={t.testLanguage}
          value={state.testLang}
          onChange={(testLang) => update((s) => ({ ...s, testLang }))}
          options={[option('fr'), option('en')]}
        />
        <Txt kind="small" color="muted">{t.testLanguageHint}</Txt>
      </View>
    </>
  );
}
