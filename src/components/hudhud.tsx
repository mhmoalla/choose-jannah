import { Image, type ImageSource } from 'expo-image';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { goals } from '@/sample-data';
import { isDone, isFasting, useStore } from '@/state';
import { colors, themes, type ThemeName } from '@/theme';
import { Txt } from './ui';

type Line = { text: string; action?: { label: string; onPress: () => void } };

/**
 * What Hudhud can say on a page, one line per tap. The first line explains the page.
 * He never comments on whether someone prayed, and never says a deed was accepted.
 */
function useLines(theme: ThemeName): Line[] {
  const { day, update, openSheet } = useStore();
  if (theme === 'jannah') {
    return [{ text: 'Good habits grow plants. Plant them here!' }, { text: 'Tap a plant to see what it grew from.' }];
  }
  if (theme === 'health') {
    const lines: Line[] = [{ text: 'Reach a goal and a bush grows for your garden.' }];
    if (isFasting(day)) lines.push({ text: 'Fasting today? Water can wait until iftar.' });
    else if (day.water < goals.water) {
      lines.push({
        text: 'Drink a glass with me?',
        action: { label: 'I drank one', onPress: () => update((now) => ({ water: Math.min(goals.water, now.water + 1) })) },
      });
    }
    return [...lines, { text: 'Even ten minutes counts.' }];
  }
  const lines: Line[] = [{ text: 'Start with Bismillah. Tick a habit and a flower grows.' }];
  if (day.paused) {
    if (!isDone(day, 'dhikr')) {
      lines.push({
        text: 'Shall we make dhikr together?',
        action: { label: 'Open dhikr', onPress: () => openSheet({ name: 'dhikr' }) },
      });
    }
  } else if (!isDone(day, 'quran')) {
    const target = { kind: 'habit', id: 'quran', label: 'Read Quran' } as const;
    lines.push({
      text: 'Shall we read together?',
      action: { label: 'Start 10 min', onPress: () => openSheet({ name: 'focus', target }) },
    });
  }
  return [...lines, { text: 'One line in your journal is enough.' }];
}

type Props = {
  theme: ThemeName;
  picture: { animated: ImageSource | number; still: ImageSource | number; description: string };
  /** Something about what the user just did. It goes before the usual lines until Hudhud is tapped. */
  say?: string | null;
  onTap?: () => void;
};

/** Hudhud talks when tapped and hops at every new plant. While he reads the Quran he only nods. */
export function Hudhud({ theme, picture, say, onTap }: Props) {
  const { day } = useStore();
  const lines = useLines(theme);
  const reducedMotion = useReducedMotion();
  const calm = theme === 'soul';
  const [hop] = useState(() => new Animated.Value(0));
  const [taps, setTaps] = useState({ count: 0, greeted: 0 });

  const newsId = day.news?.id;
  const [firstNews] = useState(newsId);
  useEffect(() => {
    // News from before this page was opened is not greeted with a hop.
    if (reducedMotion || newsId === undefined || newsId === firstNews) return;
    const animation = jump(hop, 2);
    animation.start();
    return () => animation.stop();
  }, [newsId, firstNews, hop, reducedMotion]);

  const greeting = day.greeting && taps.greeted !== day.number ? day.greeting : null;
  const special = say ?? greeting;
  const line: Line = special ? { text: special } : lines[taps.count % lines.length];

  const next = () => {
    setTaps(({ count }) => ({ count: special ? count : count + 1, greeted: day.number }));
    onTap?.();
    if (!reducedMotion) jump(hop, 1).start();
  };

  const between = (low: number, rest: number, high: number) =>
    hop.interpolate({ inputRange: [-1, 0, 1], outputRange: [low, rest, high] });
  const tilt = hop.interpolate({ inputRange: [-1, 0, 1], outputRange: ['0deg', '0deg', calm ? '3deg' : '-7deg'] });
  const transform = calm
    ? [{ rotate: tilt }]
    : [{ translateY: between(4, 0, -20) }, { rotate: tilt }, { scaleX: between(1.08, 1, 0.97) }, { scaleY: between(0.9, 1, 1.05) }];

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${picture.description}. Hear another tip`}
        onPress={next}>
        <Animated.View style={[styles.picture, { transform }]}>
          <Image source={reducedMotion ? picture.still : picture.animated} contentFit="contain" style={StyleSheet.absoluteFill} />
        </Animated.View>
      </Pressable>
      <View style={styles.speech}>
        <View style={styles.bubbleRow}>
          <View style={[styles.tail, { borderColor: themes[theme].soft }]} />
          {/* The picture is the button for screen readers. The bubble only makes the tap area bigger. */}
          <Pressable tabIndex={-1} onPress={next} style={[styles.bubble, { borderColor: themes[theme].soft }]}>
            <Txt aria-live="polite" style={styles.line}>
              {line.text}
            </Txt>
          </Pressable>
        </View>
        {line.action && (
          <Pressable
            accessibilityRole="button"
            onPress={line.action.onPress}
            style={({ pressed }) => [styles.action, { backgroundColor: themes[theme].soft }, pressed && { opacity: 0.6 }]}>
            <Txt style={[styles.actionLabel, { color: themes[theme].onSoft }]}>{line.action.label}</Txt>
          </Pressable>
        )}
      </View>
    </View>
  );
}

/** -1 is a crouch, 0 is standing, 1 is the top of the jump. */
function jump(hop: Animated.Value, times: number) {
  const move = (toValue: number, duration: number) =>
    Animated.timing(hop, { toValue, duration, useNativeDriver: Platform.OS !== 'web' });
  return Animated.loop(Animated.sequence([move(-1, 90), move(1, 170), move(-0.6, 170), move(0, 120)]), { iterations: times });
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 128, paddingLeft: 16, paddingRight: 16, gap: 6 },
  picture: { width: 128, height: 128, transformOrigin: 'bottom' },
  speech: { flex: 1, gap: 6 },
  bubbleRow: { flexDirection: 'row', alignItems: 'center' },
  bubble: {
    flexShrink: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 18,
    borderWidth: 2.5,
    backgroundColor: colors.screen,
  },
  tail: {
    width: 14,
    height: 14,
    marginRight: -8.5,
    borderLeftWidth: 2.5,
    borderBottomWidth: 2.5,
    backgroundColor: colors.screen,
    transform: [{ rotate: '45deg' }],
    zIndex: 1,
  },
  line: { fontSize: 17.5, lineHeight: 23, color: colors.ink },
  action: { alignSelf: 'flex-start', minHeight: 44, marginLeft: 6, paddingHorizontal: 18, borderRadius: 22, justifyContent: 'center' },
  actionLabel: { fontSize: 18, lineHeight: 26 },
});
