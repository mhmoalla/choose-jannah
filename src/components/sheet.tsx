import { useEffect, useState, type ReactNode } from 'react';
import { Animated, BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { colors, fonts } from '@/theme';
import { Icon } from './icon';
import { Txt } from './ui';

type Props = {
  title: string;
  /** Leave out to keep the sheet open, for example during a focus session. */
  onClose?: () => void;
  children: ReactNode;
};

/** A panel that slides up over the page and the tab bar. */
export function Sheet({ title, onClose, children }: Props) {
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [shown] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(shown, { toValue: 1, duration: 240, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [shown]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose?.();
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose?.();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  const translateY = shown.interpolate({ inputRange: [0, 1], outputRange: [reducedMotion ? 0 : 320, 0] });
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.shade, { opacity: shown }]}>
        <Pressable aria-hidden tabIndex={-1} accessible={false} onPress={onClose} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <Animated.View
        role="dialog"
        aria-modal
        aria-label={title}
        style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 14), opacity: shown, transform: [{ translateY }] }]}>
        <View style={styles.header}>
          <Txt accessibilityRole="header" style={styles.title}>
            {title}
          </Txt>
          {onClose && (
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}>
              <Icon name="close" color={colors.muted} />
            </Pressable>
          )}
        </View>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" bounces={false}>
          {children}
        </ScrollView>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, justifyContent: 'flex-end' },
  shade: { backgroundColor: 'rgba(2, 26, 2, 0.4)' },
  panel: { maxHeight: '88%', borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.screen, paddingTop: 14 },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingLeft: 20, paddingRight: 10 },
  title: { flex: 1, fontSize: 30, lineHeight: 42, color: colors.ink, fontFamily: fonts.extraBold },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { paddingTop: 6, paddingBottom: 4, gap: 16 },
});
