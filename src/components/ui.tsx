import { Pressable, StyleSheet, Text, View, type TextProps, type TextStyle } from 'react-native';

import { useUiScale } from '@/hooks/use-ui-scale';
import { colors, fonts, themes, type ThemeName } from '@/theme';
import { Icon, type IconName } from './icon';

/** App text. Growth is capped so large system font sizes do not break the rows. */
export function Txt({ style, ...props }: TextProps) {
  const scale = useUiScale();
  const { fontSize = 22, ...rest }: TextStyle = StyleSheet.flatten([styles.text, style]) ?? {};
  return <Text maxFontSizeMultiplier={1.25} {...props} style={[rest, { fontSize: fontSize * scale }]} />;
}

type ButtonProps = { theme: ThemeName; icon: IconName; label: string; onPress?: () => void };

/** The big button with a solid bottom edge. It sinks into the edge while pressed. */
export function PrimaryButton({ theme, icon, label, onPress }: ButtonProps) {
  const { main, edge } = themes[theme];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.button, { backgroundColor: edge }]}>
      {({ pressed }) => (
        <View style={[styles.buttonFace, { backgroundColor: main }, pressed && styles.buttonPressed]}>
          <Icon name={icon} color="#fff" />
          <Txt numberOfLines={1} style={styles.buttonLabel}>
            {label}
          </Txt>
        </View>
      )}
    </Pressable>
  );
}

export function FocusPill({ activity, onPress }: { activity: string; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Focus on ${activity}`}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, pressed && { opacity: 0.6 }]}>
      <Icon name="watch" color={colors.focus} />
      <Txt style={styles.pillLabel}>Focus</Txt>
    </Pressable>
  );
}

export function SectionHeading({ title, value, valueStyle }: { title: string; value: string; valueStyle?: TextProps['style'] }) {
  return (
    <View style={styles.heading}>
      <Txt accessibilityRole="header" style={styles.headingTitle}>
        {title}
      </Txt>
      <Txt style={[styles.headingTitle, valueStyle]}>{value}</Txt>
    </View>
  );
}

const EDGE = 7;

const styles = StyleSheet.create({
  text: { fontFamily: fonts.bold, color: colors.text, includeFontPadding: false },
  button: { marginHorizontal: 12, borderRadius: 22, paddingBottom: EDGE },
  buttonFace: {
    height: 51,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonPressed: { transform: [{ translateY: EDGE - 2 }] },
  buttonLabel: { color: '#fff', fontSize: 27, lineHeight: 38 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    borderRadius: 15,
    paddingLeft: 10,
    paddingRight: 15,
    gap: 3,
    backgroundColor: colors.focusBg,
  },
  pillLabel: { color: colors.focus, fontSize: 16.5, lineHeight: 24 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  headingTitle: { color: colors.ink, fontSize: 26, lineHeight: 40 },
});
