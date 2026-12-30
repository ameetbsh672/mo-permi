import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import type { Strings } from './i18n';
import { makeBackup, readBackup, toKey, type State } from './quiz';

export async function shareBackup(t: Strings, s: State) {
  const file = new File(Paths.cache, `mo-permi-${toKey(new Date())}.json`);
  file.create({ overwrite: true });
  await file.write(makeBackup(s));
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: t.saveBackup });
}

/** null when the user closes the picker. Throws when the file is not a valid backup. */
export async function pickBackup() {
  const picked = await File.pickFileAsync({ mimeTypes: ['*/*'] });
  return picked.canceled ? null : readBackup(await picked.result.text());
}
