import { Alert } from 'react-native';

import { LanguageChoice } from '@/components/language-choice';
import { Screen } from '@/components/screen';
import { Btn, Card, Txt } from '@/components/ui';
import { confirm } from '@/lib/confirm';
import { checkedOn } from '@/lib/content';
import { pickBackup, shareBackup } from '@/lib/files';
import { fmt, formatDate } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export function SettingsScreen() {
  const { state, t, update } = useStore();

  const save = () => shareBackup(t, state).catch(() => Alert.alert(t.failed));
  const restore = async () => {
    let next: Awaited<ReturnType<typeof pickBackup>>;
    try {
      next = await pickBackup();
    } catch {
      Alert.alert(t.badBackup);
      return;
    }
    if (!next) return;
    const restored = next;
    confirm(t, t.restoreAsk, t.cannotUndo, t.replace, () => {
      update(() => restored);
      Alert.alert(t.restored);
    });
  };
  const erase = () =>
    confirm(t, t.eraseAsk, t.cannotUndo, t.delete, () => update((s) => ({ ...s, attempts: [], mocks: [], open: null })));

  return (
    <Screen title={t.tabSettings}>
      <Card>
        <LanguageChoice />
      </Card>
      <Card>
        <Txt kind="heading">{t.backup}</Txt>
        <Txt color="muted">{t.backupHint}</Txt>
        <Btn label={t.saveBackup} icon="save" onPress={save} />
        <Btn label={t.restore} icon="upload_file" onPress={restore} />
      </Card>
      <Card>
        <Txt kind="heading">{t.aboutTitle}</Txt>
        <Txt>{t.notReal}</Txt>
        <Txt>{fmt(t.aboutChecked, { d: formatDate(state.lang, checkedOn) })}</Txt>
        <Txt>{t.aboutSigns}</Txt>
        <Txt>{t.aboutOfficial}</Txt>
      </Card>
      <Btn kind="danger" label={t.erase} onPress={erase} />
    </Screen>
  );
}
