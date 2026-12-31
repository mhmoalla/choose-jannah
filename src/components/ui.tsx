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

type ButtonProps = { theme: ThemeName; icon?: IconName; label: string; disabled?: boolean; onPress: () => void };

/** The big button with a solid bottom edge. It sinks into the edge while pressed. */
export function PrimaryButton({ theme, icon, label, disabled, onPress }: ButtonProps) {
  const { main, edge } = themes[theme];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, { backgroundColor: edge }, disabled && { opacity: 0.45 }]}>
      {({ pressed }) => (
        <View style={[styles.buttonFace, { backgroundColor: main }, pressed && styles.buttonPressed]}>
          {icon && <Icon name={icon} color="#fff" />}
          <Txt numberOfLines={1} style={styles.buttonLabel}>
            {label}
          </Txt>
        </View>
      )}
    </Pressable>
  );
}

/** A second choice under the big button. */
export function QuietButton({ label, color = colors.muted, onPress }: { label: string; color?: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.quiet, pressed && { opacity: 0.6 }]}>
      <Txt style={[styles.quietLabel, { color }]}>{label}</Txt>
    </Pressable>
  );
}

type PillProps = { label: string; icon?: IconName; accessibilityLabel: string; onPress: () => void };

/** A small button inside a row, such as Focus or Count. */
export function Pill({ label, icon, accessibilityLabel, onPress }: PillProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, !icon && styles.pillTextOnly, pressed && { opacity: 0.6 }]}>
      {icon && <Icon name={icon} color={colors.focus} />}
      <Txt style={styles.pillLabel}>{label}</Txt>
    </Pressable>
  );
}

type StepperProps = {
  label: string;
  value: string;
  theme: ThemeName;
  onLess?: () => void;
  onMore?: () => void;
};

/** Minus, value, plus. A side without a handler is switched off. */
export function Stepper({ label, value, theme, onLess, onMore }: StepperProps) {
  const { soft, onSoft } = themes[theme];
  const side = (icon: 'minus' | 'plus', onPress?: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${icon === 'minus' ? 'Less' : 'More'} ${label}`}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.step, { backgroundColor: soft }, pressed && styles.stepPressed, !onPress && { opacity: 0.4 }]}>
      <View style={styles.stepIcon}>
        <Icon name={icon} color={onSoft} />
      </View>
    </Pressable>
  );
  return (
    <View style={styles.stepper}>
      {side('minus', onLess)}
      <Txt aria-live="polite" style={styles.stepValue}>
        {value}
      </Txt>
      {side('plus', onMore)}
    </View>
  );
}

type ChipProps = { label: string; icon?: IconName; selected: boolean; theme: ThemeName; onPress: () => void };

/** One choice out of a few. */
export function Chip({ label, icon, selected, theme, onPress }: ChipProps) {
  const { main, soft, onSoft } = themes[theme];
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      aria-checked={selected}
      onPress={onPress}
      style={[styles.chip, selected && { backgroundColor: soft, borderColor: main }]}>
      {icon && <Icon name={icon} color={selected ? onSoft : colors.muted} />}
      <Txt style={[styles.chipLabel, { color: selected ? onSoft : colors.muted }]}>{label}</Txt>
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
  quiet: { alignSelf: 'center', minHeight: 48, paddingHorizontal: 24, justifyContent: 'center' },
  quietLabel: { fontSize: 20, lineHeight: 30 },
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
  pillTextOnly: { paddingLeft: 15 },
  pillLabel: { color: colors.focus, fontSize: 16.5, lineHeight: 24 },
  stepper: { flexDirection: 'row', alignItems: 'center' },
  step: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  stepPressed: { transform: [{ scale: 0.92 }] },
  stepIcon: { transform: [{ scale: 0.65 }] },
  stepValue: { minWidth: 78, textAlign: 'center', fontSize: 24, lineHeight: 36, color: colors.ink },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 46,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.divider,
  },
  chipLabel: { fontSize: 19, lineHeight: 28 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  headingTitle: { color: colors.ink, fontSize: 26, lineHeight: 40 },
});
