import readGif from '@assets/images/hudhud-read.gif';
import readStill from '@assets/images/hudhud-read-still.png';
import { Pressable, StyleSheet, View } from 'react-native';

import { DayGoal } from '@/components/day-goal';
import { GrowHint } from '@/components/grow-hint';
import { HabitsSection } from '@/components/habits-section';
import { CheckMark } from '@/components/icon';
import { JournalSection } from '@/components/journal-section';
import { Screen } from '@/components/screen';
import { SectionHeading, Txt } from '@/components/ui';
import { prayers } from '@/sample-data';
import { prayersDone, useStore } from '@/state';
import { colors, progress } from '@/theme';

export default function SoulScreen() {
  const { day, update, openSheet } = useStore();
  const prayed = prayersDone(day);
  const { paused } = day;

  let hint = 'All five grow a tree. Prayed one late? Tick it too.';
  if ('prayers' in day.grown) hint = 'Today’s tree has grown.';
  else if (paused) hint = 'For days when prayer isn’t required. Dhikr or du’a grows today’s tree.';

  return (
    <Screen
      theme="soul"
      title="Soul"
      hudhud={{ picture: { animated: readGif, still: readStill, description: 'Hudhud reads the Quran' } }}
      button={{ icon: 'pencil', label: 'Write in journal', onPress: () => openSheet({ name: 'journal', page: 'soul' }) }}>
      <DayGoal theme="soul" />
      <View>
        <SectionHeading title="Today’s prayers" value={paused ? 'Paused' : `${prayed} of ${prayers.length}`} />
        <GrowHint plant="tree" text={hint} />
        <View style={[styles.prayers, paused && { opacity: 0.35 }]}>
          {prayers.map((prayer) => (
            <Pressable
              key={prayer}
              accessibilityRole="checkbox"
              accessibilityLabel={`${prayer} prayer`}
              aria-checked={!!day.prayers[prayer]}
              disabled={paused}
              onPress={() => update((now) => ({ prayers: { ...now.prayers, [prayer]: !now.prayers[prayer] } }))}
              style={({ pressed }) => [styles.prayer, pressed && styles.pressed]}>
              <CheckMark checked={!!day.prayers[prayer]} color={progress.soul.fill} ring={colors.ring} size={46} />
              <Txt numberOfLines={1} style={styles.prayerName}>
                {prayer}
              </Txt>
            </Pressable>
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => update((now) => ({ paused: !now.paused }))}
          style={({ pressed }) => [styles.pause, pressed && { opacity: 0.6 }]}>
          <Txt style={styles.pauseLabel}>{paused ? 'Resume prayers' : 'Not praying today'}</Txt>
        </Pressable>
      </View>
      <HabitsSection page="soul" />
      <JournalSection page="soul" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  prayers: { flexDirection: 'row', marginHorizontal: -6 },
  prayer: { flex: 1, alignItems: 'center', paddingVertical: 4 },
  pressed: { transform: [{ scale: 0.92 }] },
  prayerName: { fontSize: 17, lineHeight: 26 },
  pause: { alignSelf: 'center', minHeight: 44, paddingHorizontal: 16, justifyContent: 'center' },
  pauseLabel: { fontSize: 17, lineHeight: 24, color: colors.muted },
});
