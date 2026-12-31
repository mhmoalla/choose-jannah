import { StyleSheet, View } from 'react-native';

import { dailyGoal } from '@/sample-data';
import { goodThings, useStore } from '@/state';
import { colors, themes, type ThemeName } from '@/theme';
import { PlantPicture } from './plant-picture';
import { Txt } from './ui';

/** How far today is from the pink flower. The same on Soul and Health. */
export function DayGoal({ theme }: { theme: ThemeName }) {
  const { day } = useStore();
  const count = Math.min(goodThings(day), dailyGoal);
  const reached = count === dailyGoal;
  const { main, soft } = themes[theme];
  return (
    <View
      accessible
      accessibilityLabel={`${count} of ${dailyGoal} good things today. ${reached ? 'Your pink flower has grown.' : 'Three grow a pink flower.'}`}
      style={styles.goal}>
      <View style={styles.text}>
        <Txt style={styles.label}>{reached ? 'Three good things today!' : `${count} of ${dailyGoal} good things today`}</Txt>
        <View style={[styles.track, { backgroundColor: soft }]}>
          <View style={[styles.fill, { backgroundColor: main, width: `${(count / dailyGoal) * 100}%` }]} />
        </View>
      </View>
      <PlantPicture plant="flower" pink style={[styles.prize, !reached && { opacity: 0.45 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  goal: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 3 },
  label: { fontSize: 18, lineHeight: 24, color: colors.ink },
  track: { height: 16, borderRadius: 8 },
  fill: { height: 16, borderRadius: 8 },
  prize: { width: 54, height: 46 },
});
