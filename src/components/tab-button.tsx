import type { TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentRef, Ref } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useStore } from '@/state';
import { colors, themes, type ThemeName } from '@/theme';
import { Icon, type IconName } from './icon';
import { Txt } from './ui';

export const tabs = [
  { name: 'jannah', href: '/', label: 'My Jannah', icon: 'tree', activeIcon: 'tree' },
  { name: 'health', href: '/health', label: 'Health', icon: 'heartLine', activeIcon: 'heart' },
  { name: 'soul', href: '/soul', label: 'Soul', icon: 'moon', activeIcon: 'moon' },
] as const satisfies readonly { name: ThemeName; href: string; label: string; icon: IconName; activeIcon: IconName }[];

type Props = Omit<TabTriggerSlotProps, 'ref'> & { tab: (typeof tabs)[number]; ref?: Ref<ComponentRef<typeof Pressable>> };

export function TabButton({ tab, isFocused, ...props }: Props) {
  const theme = themes[tab.name];
  const ready = useStore().day.ready.length;
  const badge = tab.name === 'jannah' && ready > 0 ? ready : null;
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityLabel={badge ? `${tab.label}, ${badge} ready to plant` : tab.label}
      aria-selected={!!isFocused}
      style={[styles.tab, isFocused && { backgroundColor: theme.soft }]}>
      <Icon name={isFocused ? tab.activeIcon : tab.icon} color={isFocused ? theme.onSoft : colors.muted} />
      <Txt style={[styles.label, { color: isFocused ? theme.label : colors.muted }]}>{tab.label}</Txt>
      {badge && (
        <View style={styles.badge}>
          <Txt style={styles.badgeText}>{badge}</Txt>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: { width: 104, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 2,
    right: 22,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 5,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.badge,
  },
  badgeText: { fontSize: 14, lineHeight: 20, color: '#fff' },
  label: { fontSize: 18.5, lineHeight: 22, marginTop: -2 },
});
