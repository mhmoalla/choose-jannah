import type { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { flameCount, flameLit, useStore } from '@/state';
import { colors, fonts, type ThemeName } from '@/theme';
import { Hudhud } from './hudhud';
import { Icon, type IconName } from './icon';
import { PrimaryButton, Txt } from './ui';

type Props = {
  theme: ThemeName;
  title: string;
  hudhud: Omit<ComponentProps<typeof Hudhud>, 'theme'>;
  button: { icon: IconName; label: string; onPress: () => void };
  children: ReactNode;
};

/** The frame shared by the three pages: header, title, Hudhud, content, button. */
export function Screen({ theme, title, hudhud, button, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 12) }]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.header}>
          <Icon name="sprout" />
          <Txt style={styles.brand}>Choose Jannah</Txt>
          <Flame />
        </View>
        <Txt accessibilityRole="header" style={styles.title}>
          {title}
        </Txt>
        <Hudhud theme={theme} {...hudhud} />
        <View style={styles.body}>{children}</View>
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton theme={theme} {...button} />
      </View>
    </View>
  );
}

/** Grey until something is ticked today. */
function Flame() {
  const { day, openSheet } = useStore();
  const count = flameCount(day);
  const lit = flameLit(day);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Flame, ${count} ${count === 1 ? 'day' : 'days'}, ${lit ? 'lit today' : 'not lit yet today'}`}
      onPress={() => openSheet({ name: 'flame' })}
      style={({ pressed }) => [styles.flame, pressed && { opacity: 0.6 }]}>
      <Icon name="flame" flat={!lit} color={colors.ring} />
      <Txt style={[styles.flameCount, !lit && { color: colors.muted }]}>{count}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, minHeight: 0, backgroundColor: colors.screen },
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', height: 44, paddingLeft: 17, paddingRight: 12 },
  brand: { flex: 1, marginLeft: 4, fontSize: 21, lineHeight: 32, color: colors.ink },
  flame: { flexDirection: 'row', alignItems: 'center', minWidth: 60, height: 44, justifyContent: 'flex-end', paddingRight: 8 },
  flameCount: { fontSize: 28, lineHeight: 40, color: colors.streak, fontFamily: fonts.extraBold },
  // Above the picture, so a hop does not cover it.
  title: { zIndex: 1, marginLeft: 20, fontSize: 34, lineHeight: 44, color: colors.ink, fontFamily: fonts.extraBold },
  body: { gap: 18, paddingHorizontal: 19, paddingTop: 6, paddingBottom: 14 },
  footer: { paddingTop: 8, paddingBottom: 10 },
});
