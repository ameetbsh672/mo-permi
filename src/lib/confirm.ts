import { Alert } from 'react-native';

import type { Strings } from './i18n';

/** Asks before something that cannot be undone. Alert has no web version, so the preview goes straight on. */
export function confirm(t: Strings, title: string, text: string | undefined, action: string, go: () => void) {
  if (process.env.EXPO_OS === 'web') return go();
  Alert.alert(title, text, [
    { text: t.cancel, style: 'cancel' },
    { text: action, style: 'destructive', onPress: go },
  ]);
}
