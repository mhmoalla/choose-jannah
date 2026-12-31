import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import type { Plant } from '@/sample-data';
import { grewText, useStore } from '@/state';
import { colors, themes } from '@/theme';
import { PlantPicture } from './plant-picture';
import { Txt } from './ui';

/** Says what was done and what grew from it, and leads to the garden. */
export function GardenNews() {
  const { news } = useStore().day;
  return (
    <View aria-live="polite" style={styles.area}>
      {news && !news.quiet && <Note key={news.id} from={news.from} plants={news.plants} />}
    </View>
  );
}

function Note({ from, plants }: { from: string; plants: Plant[] }) {
  const { closeSheet } = useStore();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [shown] = useState(() => new Animated.Value(0));
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const move = (toValue: number) =>
      Animated.timing(shown, { toValue, duration: 260, useNativeDriver: Platform.OS !== 'web' });
    const animation = Animated.sequence([move(1), Animated.delay(4000), move(0)]);
    animation.start(({ finished }) => finished && setGone(true));
    return () => animation.stop();
  }, [shown]);

  if (gone) return null;
  const translateY = shown.interpolate({ inputRange: [0, 1], outputRange: [reducedMotion ? 0 : -40, 0] });
  return (
    <Animated.View style={[styles.note, { marginTop: Math.max(insets.top, 12), opacity: shown, transform: [{ translateY }] }]}>
      <PlantPicture plant={plants[0]} style={styles.picture} />
      <View style={styles.text}>
        <Txt numberOfLines={1} style={styles.from}>
          {from}
        </Txt>
        <Txt numberOfLines={1} style={styles.grew}>
          {grewText(plants)}
        </Txt>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          closeSheet();
          setGone(true);
          router.navigate('/');
        }}
        style={({ pressed }) => [styles.go, pressed && { opacity: 0.7 }]}>
        <Txt style={styles.goLabel}>Plant it</Txt>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  area: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center', pointerEvents: 'box-none' },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 60,
    marginHorizontal: 12,
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: 30,
    backgroundColor: '#fff',
    boxShadow: '0 4px 18px rgba(20, 40, 20, 0.22)',
  },
  picture: { width: 38, height: 36 },
  text: { flexShrink: 1 },
  from: { fontSize: 18, lineHeight: 23, color: colors.ink },
  grew: { fontSize: 16, lineHeight: 20, color: colors.muted },
  go: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, justifyContent: 'center', backgroundColor: themes.jannah.main },
  goLabel: { fontSize: 18, lineHeight: 26, color: '#fff' },
});
