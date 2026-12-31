import gardenGif from '@assets/images/hudhud-run.gif';
import gardenStill from '@assets/images/hudhud-run-still.png';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useStore } from '@/state';
import { colors, fonts } from '@/theme';
import { PlantPicture } from './plant-picture';
import { PrimaryButton, QuietButton, Txt } from './ui';

const useNativeDriver = Platform.OS !== 'web';

/** Fills the screen when the daily goal is reached. It waits until an open sheet is closed. */
export function Celebration() {
  const { day, sheet } = useStore();
  return day.celebrate && !sheet ? <Party /> : null;
}

function Party() {
  const { update } = useStore();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [grown] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.spring(grown, { toValue: 1, friction: 4, tension: 50, delay: 250, useNativeDriver }).start();
  }, [grown]);

  const close = () => update(() => ({ celebrate: false }));
  return (
    <View role="dialog" aria-modal aria-label="Three good things today" style={[styles.screen, { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 14) }]}>
      {!reducedMotion && <Confetti />}
      <View style={styles.middle}>
        <Image source={reducedMotion ? gardenStill : gardenGif} contentFit="contain" style={styles.hudhud} />
        <Animated.View style={{ transform: [{ scale: reducedMotion ? 1 : grown }] }}>
          <PlantPicture plant="flower" pink style={styles.flower} />
        </Animated.View>
        <Txt accessibilityRole="header" aria-live="polite" style={styles.title}>
          Three good things today!
        </Txt>
        <Txt style={styles.text}>A pink flower grew for your garden.</Txt>
      </View>
      <PrimaryButton
        theme="jannah"
        icon="btnsprout"
        label="Plant it"
        onPress={() => {
          close();
          router.navigate('/');
        }}
      />
      <QuietButton label="Later" onPress={close} />
    </View>
  );
}

const confettiColors = ['#FFC90A', '#FD6605', '#1DA420', '#028C85', '#F58AB0', '#8E6BE0'];
/** Fixed places, so the pieces are spread evenly every time. */
const pieces = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37 + 6) % 97}%` as const,
  start: ((i * 53) % 100) / 100,
  turn: i % 2 === 0 ? '540deg' : '-420deg',
  color: confettiColors[i % confettiColors.length],
}));

function Confetti() {
  const [fall] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const animation = Animated.timing(fall, { toValue: 1, duration: 3600, easing: Easing.linear, useNativeDriver });
    animation.start();
    return () => animation.stop();
  }, [fall]);
  return (
    <View aria-hidden style={styles.confetti}>
      {pieces.map(({ left, start, turn, color }, i) => {
        const inputRange = [start * 0.4, start * 0.4 + 0.6];
        const move = { inputRange, extrapolate: 'clamp' as const };
        return (
          <Animated.View
            key={i}
            style={[
              styles.piece,
              {
                left,
                backgroundColor: color,
                transform: [
                  { translateY: fall.interpolate({ ...move, outputRange: [-30, 900] }) },
                  { rotate: fall.interpolate({ ...move, outputRange: ['0deg', turn] }) },
                ],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.screen },
  confetti: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden', pointerEvents: 'none' },
  piece: { position: 'absolute', top: 0, width: 10, height: 16, borderRadius: 3 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  hudhud: { width: 170, height: 170 },
  flower: { width: 150, height: 124, transformOrigin: 'bottom' },
  title: { marginTop: 16, textAlign: 'center', fontSize: 28, lineHeight: 38, color: colors.ink, fontFamily: fonts.extraBold },
  text: { textAlign: 'center', fontSize: 20, lineHeight: 28, color: colors.muted },
});
