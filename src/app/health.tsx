import runGif from '@assets/images/hudhud-run.gif';
import runStill from '@assets/images/hudhud-run-still.png';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { FocusPill, SectionHeading, Txt } from '@/components/ui';
import { activities, movementGoal } from '@/sample-data';
import { colors, fonts, progress } from '@/theme';

export default function HealthScreen() {
  const minutes = activities.reduce((sum, activity) => sum + activity.minutes, 0);
  const percent = Math.min(100, Math.round((minutes / movementGoal) * 100));

  return (
    <Screen
      theme="health"
      title="Health"
      hero={{ animated: runGif, still: runStill, description: 'Hudhud running' }}
      button={{ icon: 'plus', label: 'Log activity' }}>
      <View style={styles.body}>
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
        {activities.map((activity) => (
          <View key={activity.id} style={styles.row}>
            <View style={styles.icon}>
              <Icon name={activity.icon} color={colors.streak} />
            </View>
            <Txt style={styles.label}>{activity.label}</Txt>
            {activity.focus && <FocusPill activity={activity.label} />}
            <Txt style={styles.minutes}>{activity.minutes} min</Txt>
          </View>
        ))}
        <Txt style={styles.note}>{movementGoal - minutes} min until your sapling grows</Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: 19 },
  percent: { color: colors.streak, fontSize: 32, fontFamily: fonts.bold },
  // The mockup fills the bar from the right. Use 'flex-start' to fill it from the left.
  track: { height: 17, borderRadius: 9, backgroundColor: progress.health.track, alignItems: 'flex-end', marginBottom: 8 },
  fill: { height: 17, borderRadius: 9, backgroundColor: progress.health.fill },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  icon: { width: 51, marginLeft: -4 },
  label: { flex: 1, fontSize: 22, lineHeight: 34 },
  minutes: { marginLeft: 16, minWidth: 66, textAlign: 'right', fontSize: 22, lineHeight: 34 },
  note: { textAlign: 'center', color: colors.muted, fontSize: 20, lineHeight: 32, marginTop: 10, marginBottom: 8 },
});
