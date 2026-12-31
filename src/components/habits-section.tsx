import { Pressable, StyleSheet, View } from 'react-native';

import { flowersPerDay, timesForTree, type CarePage, type Habit } from '@/sample-data';
import { habitFlowers, setHabit, useStore } from '@/state';
import { colors, progress, themes } from '@/theme';
import { GrowHint } from './grow-hint';
import { CheckMark, Icon } from './icon';
import { Pill, SectionHeading, Txt } from './ui';

const iconColor = { soul: '#0A6914', health: colors.streak };

/** The line under a habit: how far it is on its way to a tree. */
function statusText(habit: Habit, paused: boolean) {
  if (habit.id === 'fasting') {
    if (habit.done) return 'Fasting today';
    return paused ? 'Paused' : 'Any day you fast';
  }
  if (paused && habit.id === 'quran' && !habit.done) return 'Paused, count kept';
  const times = habit.times + (habit.done ? 1 : 0);
  if (times === 0) return 'Start today';
  const towards = times % timesForTree;
  if (habit.done && towards === 0) return `${timesForTree} of ${timesForTree}. A tree grew`;
  return `${towards} of ${timesForTree} to a tree`;
}

/** The habits of one page: tick them, focus on them, add your own. */
export function HabitsSection({ page }: { page: CarePage }) {
  const { day, update, openSheet } = useStore();
  const habits = day.habits.filter((habit) => habit.page === page);
  const count = habits.filter((habit) => habit.done).length;
  const { fill, track } = progress[page];

  return (
    <View>
      <SectionHeading title="Today’s habits" value={`${count} of ${habits.length}`} />
      <View style={styles.segments}>
        {habits.map((habit, i) => (
          <View key={habit.id} style={[styles.segment, { backgroundColor: i < count ? fill : track }]} />
        ))}
      </View>
      <GrowHint
        plant="flower"
        text={
          habitFlowers(day) < flowersPerDay
            ? `Tick a habit and a flower grows. Every ${timesForTree}th time, a tree.`
            : 'Three flowers today. More ticks still count towards a tree.'
        }
      />
      {habits.map((habit, i) => {
        const status = statusText(habit, day.paused);
        return (
          <View key={habit.id} style={[styles.row, i > 0 && styles.divider]}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel={`${habit.label}, ${status}`}
              aria-checked={habit.done}
              onPress={() => update(setHabit(habit.id, !habit.done))}
              style={styles.toggle}>
              <CheckMark checked={habit.done} color={fill} ring={colors.ring} />
              <View style={styles.text}>
                <Txt style={styles.label}>{habit.label}</Txt>
                <Txt style={styles.status}>{status}</Txt>
              </View>
            </Pressable>
            {habit.tool === 'focus' && (
              <Pill
                icon="watch"
                label="Focus"
                accessibilityLabel={`Focus on ${habit.label}`}
                onPress={() => openSheet({ name: 'focus', target: { kind: 'habit', id: habit.id, label: habit.label } })}
              />
            )}
            {habit.tool === 'count' && (
              <Pill label="Count" accessibilityLabel={`Count ${habit.label}`} onPress={() => openSheet({ name: 'dhikr' })} />
            )}
            {habit.custom ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${habit.label}`}
                onPress={() => openSheet({ name: 'removeHabit', habit })}
                style={styles.icon}>
                <Icon name="close" color={colors.muted} />
              </Pressable>
            ) : (
              <View style={styles.icon}>
                <Icon name={habit.icon} color={iconColor[page]} />
              </View>
            )}
          </View>
        );
      })}
      <Pressable accessibilityRole="button" onPress={() => openSheet({ name: 'habit', page })} style={[styles.row, styles.divider, styles.add]}>
        <View style={styles.addIcon}>
          <Icon name="plus" color={themes[page].onSoft} />
        </View>
        <Txt style={[styles.label, { color: themes[page].onSoft }]}>Add a habit</Txt>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  segments: { flexDirection: 'row', gap: 3, marginBottom: 8 },
  segment: { flex: 1, height: 17, borderRadius: 9 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 60 },
  divider: { borderTopWidth: 1, borderTopColor: colors.divider },
  toggle: { flex: 1, minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 3 },
  text: { flexShrink: 1 },
  label: { fontSize: 22, lineHeight: 28 },
  status: { fontSize: 16, lineHeight: 20, color: colors.muted },
  icon: { width: 60, minHeight: 48, marginLeft: 4, alignItems: 'center', justifyContent: 'center' },
  add: { gap: 14, paddingLeft: 3 },
  addIcon: { width: 30, alignItems: 'center', transform: [{ scale: 0.75 }] },
});
