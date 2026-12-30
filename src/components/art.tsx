import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { signArt } from '@/content/sign-art';

/** Without a label, a screen reader skips the picture. */
export function Art({ id, size, label }: { id: string; size: number; label?: string }) {
  return (
    <View
      accessible={!!label}
      accessibilityRole="image"
      accessibilityLabel={label}
      importantForAccessibility={label ? 'yes' : 'no-hide-descendants'}
      style={{ width: size, height: size, borderRadius: 4, overflow: 'hidden' }}>
      <SvgXml xml={signArt[id]} width={size} height={size} />
    </View>
  );
}
