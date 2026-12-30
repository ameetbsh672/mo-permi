import { NativeTabs } from 'expo-router/native-tabs';

import { useStore } from '@/lib/store';
import { useTheme } from '@/theme';

export default function TabsLayout() {
  const theme = useTheme();
  const { t } = useStore();
  return (
    <NativeTabs
      backgroundColor={theme.card}
      indicatorColor={theme.accentSoft}
      iconColor={{ default: theme.muted, selected: theme.accent }}
      labelStyle={{ default: { color: theme.muted }, selected: { color: theme.ink } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>{t.tabLearn}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="school" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="test">
        <NativeTabs.Trigger.Label>{t.tabTest}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="quiz" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="signs">
        <NativeTabs.Trigger.Label>{t.tabSigns}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="signpost" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Label>{t.tabSettings}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon md="settings" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
