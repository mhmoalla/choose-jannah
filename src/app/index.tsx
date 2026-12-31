import gardenGif from '@assets/images/hudhud-garden.gif';
import gardenStill from '@assets/images/hudhud-garden-still.png';
import bush from '@assets/images/bush.png';
import flower from '@assets/images/flower.png';
import tree from '@assets/images/tree.png';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Txt } from '@/components/ui';
import { plants } from '@/sample-data';
import { colors } from '@/theme';

const pictures = { tree, bush, flower };

export default function JannahScreen() {
  return (
    <Screen
      theme="jannah"
      title="Jannah"
      hero={{ animated: gardenGif, still: gardenStill, description: 'Hudhud waters a sprout in your garden' }}
      button={{ icon: 'btnsprout', label: 'My plants' }}>
      <View style={styles.row}>
        {plants.map((plant, i) => (
          <View key={plant.id} style={[styles.cell, i > 0 && styles.cellDivider]}>
            <Image source={pictures[plant.id]} contentFit="contain" contentPosition="bottom" style={styles.picture} />
            <Txt numberOfLines={1} style={styles.label}>
              {plant.label}
            </Txt>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', paddingHorizontal: 12, paddingTop: 10, paddingBottom: 18 },
  cell: { flex: 1, alignItems: 'center' },
  cellDivider: { borderLeftWidth: 1, borderLeftColor: colors.divider },
  picture: { width: 75, height: 62 },
  label: { fontSize: 21, lineHeight: 32 },
});
