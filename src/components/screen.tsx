import { Image, type ImageSource } from 'expo-image';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { streakDays } from '@/sample-data';
import { colors, fonts, type ThemeName } from '@/theme';
import { Icon, type IconName } from './icon';
import { PrimaryButton, Txt } from './ui';

type Props = {
  theme: ThemeName;
  title: string;
  hero: { animated: ImageSource | number; still: ImageSource | number; description: string };
  button: { icon: IconName; label: string };
  children: ReactNode;
};

/** The frame shared by the three pages: header, title, animated picture, content, button. */
export function Screen({ theme, title, hero, button, children }: Props) {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 12) }]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.header}>
          <Icon name="sprout" />
          <Txt style={styles.brand}>Choose Jannah</Txt>
          <View accessible accessibilityLabel={`${streakDays} day streak`} style={styles.streak}>
            <Icon name="flame" />
            <Txt style={styles.streakCount}>{streakDays}</Txt>
          </View>
        </View>
        <Txt accessibilityRole="header" style={styles.title}>
          {title}
        </Txt>
        {/* The picture takes whatever height is left, so short and tall phones both fit. */}
        <View style={styles.hero}>
          <Image
            source={reducedMotion ? hero.still : hero.animated}
            accessibilityLabel={hero.description}
            contentFit="contain"
            style={StyleSheet.absoluteFill}
          />
        </View>
        {children}
      </ScrollView>
      <View style={styles.footer}>
        <PrimaryButton theme={theme} {...button} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, minHeight: 0, backgroundColor: colors.screen },
  scroll: { flex: 1 },
  content: { flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', height: 40, paddingLeft: 17, paddingRight: 20 },
  brand: { flex: 1, marginLeft: 4, fontSize: 21, lineHeight: 32, color: colors.ink },
  streak: { flexDirection: 'row', alignItems: 'center' },
  streakCount: { fontSize: 28, lineHeight: 40, color: colors.streak, fontFamily: fonts.extraBold },
  title: { marginLeft: 20, fontSize: 46, lineHeight: 58, color: colors.ink, fontFamily: fonts.extraBold },
  hero: { flex: 1, minHeight: 200 },
  footer: { paddingTop: 8, paddingBottom: 10 },
});
