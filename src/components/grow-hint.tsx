import { StyleSheet, View } from 'react-native';

import type { Plant } from '@/sample-data';
import { colors } from '@/theme';
import { PlantPicture } from './plant-picture';
import { Txt } from './ui';

/** One line that says which plant a section grows, and what is still needed. */
export function GrowHint({ plant, text }: { plant: Plant; text: string }) {
  return (
    <View style={styles.hint}>
      <PlantPicture plant={plant} style={styles.picture} />
      <Txt style={styles.text}>{text}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  hint: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 36, marginBottom: 6 },
  picture: { width: 32, height: 30 },
  text: { flex: 1, fontSize: 18, lineHeight: 24, color: colors.muted },
});
