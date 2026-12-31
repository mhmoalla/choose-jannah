import runGif from '@assets/images/hudhud-run.gif';
import runStill from '@assets/images/hudhud-run-still.png';
import { Pressable, StyleSheet, View } from 'react-native';

import { DayGoal } from '@/components/day-goal';
import { GrowHint } from '@/components/grow-hint';
import { HabitsSection } from '@/components/habits-section';
import { Icon } from '@/components/icon';
import { JournalSection } from '@/components/journal-section';
import { Screen } from '@/components/screen';
import { Pill, SectionHeading, Stepper, Txt } from '@/components/ui';
import { activities, goals } from '@/sample-data';
import { isFasting, movedMinutes, useStore } from '@/state';
import { colors, fonts, progress, themes } from '@/theme';

const glasses = Array.from({ length: goals.water }, (_, i) => i + 1);

/** These are always listed. The others appear once they are logged. */
const usual: string[] = ['walking', 'stretching'];

const REACHED = 'Goal reached. A bush grew.';
/** "2 more glasses and a bush grows." */
const stillNeeded = (amount: number, one: string, many = `${one}s`) =>
  amount > 0 ? `${amount} more ${amount === 1 ? one : many} and a bush grows.` : REACHED;

function sleepHint(hours: number | null) {
  const goal = `A bush grows after a ${goals.sleep}-hour night.`;
  if (hours === null) return goal;
  return hours >= goals.sleep ? REACHED : `${goal} Try for tonight.`;
}

export default function HealthScreen() {
  const { day, update, openSheet } = useStore();
  const minutes = movedMinutes(day);
  const percent = Math.min(100, Math.round((minutes / goals.movement) * 100));
  const fasting = isFasting(day);
  const { sleep } = day;

  return (
    <Screen
      theme="health"
      title="Health"
      hudhud={{ picture: { animated: runGif, still: runStill, description: 'Hudhud runs' } }}
      button={{ icon: 'plus', label: 'Log activity', onPress: () => openSheet({ name: 'activity' }) }}>
      <DayGoal theme="health" />
      <View>
        <SectionHeading title="Today’s movement" value={`${percent}%`} valueStyle={styles.percent} />
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Today’s movement"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          style={styles.track}>
          <View style={[styles.fill, { width: `${percent}%` }]} />
        </View>
        <GrowHint plant="bush" text={stillNeeded(goals.movement - minutes, 'minute')} />
        {activities
          .filter(({ id }) => day.minutes[id] > 0 || usual.includes(id))
          .map(({ id, icon, label }, i) => {
            const soFar = day.minutes[id] > 0 ? `${day.minutes[id]} min today` : 'Not yet today';
            const add = () => openSheet({ name: 'activity', id });
            return (
              <View key={id} style={[styles.row, i > 0 && styles.divider]}>
                {/* The plus button is the one screen readers get. The row only makes the tap area bigger. */}
                <Pressable accessible={false} tabIndex={-1} onPress={add} style={styles.activity}>
                  <View style={styles.icon}>
                    <Icon name={icon} color={colors.streak} />
                  </View>
                  <View style={styles.text}>
                    <Txt style={styles.label}>{label}</Txt>
                    <Txt style={styles.soFar}>{soFar}</Txt>
                  </View>
                </Pressable>
                <Pill
                  icon="watch"
                  label="Focus"
                  accessibilityLabel={`Focus on ${label}`}
                  onPress={() => openSheet({ name: 'focus', target: { kind: 'activity', id, label } })}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Add minutes to ${label}`}
                  onPress={add}
                  style={({ pressed }) => [styles.plus, pressed && styles.pressed]}>
                  <View style={styles.plusIcon}>
                    <Icon name="plus" color={themes.health.onSoft} />
                  </View>
                </Pressable>
              </View>
            );
          })}
      </View>

      <View>
        <SectionHeading title="Water" value={fasting ? 'Fasting' : `${day.water} of ${goals.water}`} />
        <GrowHint
          plant="bush"
          text={fasting ? 'No water goal while you fast.' : stillNeeded(goals.water - day.water, 'glass', 'glasses')}
        />
        <View style={styles.glasses}>
          {glasses.map((glass) => (
            <Pressable
              key={glass}
              accessibilityRole="button"
              accessibilityLabel={`Glass ${glass}`}
              aria-pressed={glass <= day.water}
              // Tapping the last full glass empties it again.
              onPress={() => update((now) => ({ water: now.water === glass ? glass - 1 : glass }))}
              style={({ pressed }) => [styles.glass, pressed && styles.pressed]}>
              <Icon name="drop" color={glass <= day.water ? colors.water : colors.waterSoft} />
            </Pressable>
          ))}
        </View>
      </View>

      <View>
        <View style={styles.sleep}>
          <Txt accessibilityRole="header" style={styles.sleepTitle}>
            Last night’s sleep
          </Txt>
          <Stepper
            label="sleep"
            value={sleep === null ? '– h' : `${sleep} h`}
            theme="health"
            onLess={sleep ? () => update(() => ({ sleep: sleep - 0.5 })) : undefined}
            onMore={(sleep ?? 0) < 14 ? () => update(() => ({ sleep: sleep === null ? goals.sleep - 1 : sleep + 0.5 })) : undefined}
          />
        </View>
        <GrowHint plant="bush" text={sleepHint(sleep)} />
      </View>

      <HabitsSection page="health" />
      <JournalSection page="health" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  percent: { color: colors.streak, fontSize: 32, fontFamily: fonts.bold },
  track: { height: 17, borderRadius: 9, backgroundColor: progress.health.track, alignItems: 'flex-start', marginBottom: 8 },
  fill: { height: 17, borderRadius: 9, backgroundColor: progress.health.fill },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 60 },
  divider: { borderTopWidth: 1, borderTopColor: colors.divider },
  activity: { flex: 1, minHeight: 58, flexDirection: 'row', alignItems: 'center' },
  icon: { width: 56, marginLeft: -4 },
  text: { flexShrink: 1 },
  label: { fontSize: 22, lineHeight: 28 },
  soFar: { fontSize: 16, lineHeight: 20, color: colors.muted },
  plus: {
    width: 44,
    height: 44,
    marginLeft: 8,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: themes.health.soft,
  },
  plusIcon: { transform: [{ scale: 0.65 }] },
  glasses: { flexDirection: 'row' },
  glass: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ scale: 0.88 }] },
  sleep: { flexDirection: 'row', alignItems: 'center', minHeight: 50 },
  sleepTitle: { flex: 1, color: colors.ink, fontSize: 24, lineHeight: 30 },
});
