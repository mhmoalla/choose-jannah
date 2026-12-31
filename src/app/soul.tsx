import readGif from '@assets/images/hudhud-read.gif';
import readStill from '@assets/images/hudhud-read-still.png';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { CheckMark, Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { FocusPill, SectionHeading, Txt } from '@/components/ui';
import { habits } from '@/sample-data';
import { colors, progress } from '@/theme';

export default function SoulScreen() {
  // Kept in memory only, so the page can be tried out. Nothing is saved yet.
  const [done, setDone] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(habits.map((habit) => [habit.id, habit.done])),
  );
  const count = habits.filter((habit) => done[habit.id]).length;

  return (
    <Screen
      theme="soul"
      title="Soul"
      hero={{ animated: readGif, still: readStill, description: 'Hudhud reading the Quran' }}
      button={{ icon: 'pencil', label: 'Write in journal' }}>
      <View style={styles.body}>
        <SectionHeading title="Today’s habits" value={`${count} of ${habits.length}`} />
        <View style={styles.segments}>
          {habits.map((habit, i) => (
            <View key={habit.id} style={[styles.segment, i < count && styles.segmentDone]} />
          ))}
        </View>
        {habits.map((habit, i) => (
          <View key={habit.id} style={[styles.row, i > 0 && styles.rowDivider]}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel={habit.label}
              aria-checked={done[habit.id]}
              onPress={() => setDone((prev) => ({ ...prev, [habit.id]: !prev[habit.id] }))}
              style={styles.toggle}>
              <CheckMark checked={done[habit.id]} color={progress.soul.fill} ring={colors.ring} />
              <Txt style={styles.label}>{habit.label}</Txt>
            </Pressable>
            {habit.focus && <FocusPill activity={habit.label} />}
            <View style={styles.icon}>
              <Icon name={habit.icon} color="#0A6914" />
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 19, paddingBottom: 8 },
  // The mockup fills the segments from the right. Use 'row' to fill them from the left.
  segments: { flexDirection: 'row-reverse', gap: 3, marginBottom: 8 },
  segment: { flex: 1, height: 17, borderRadius: 9, backgroundColor: progress.soul.track },
  segmentDone: { backgroundColor: progress.soul.fill },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 51 },
  rowDivider: { borderTopWidth: 1, borderTopColor: colors.divider },
  toggle: { flex: 1, minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 3 },
  label: { flexShrink: 1, fontSize: 22, lineHeight: 34 },
  icon: { marginLeft: 6 },
});
