import gardenGif from '@assets/images/hudhud-garden.gif';
import gardenStill from '@assets/images/hudhud-garden-still.png';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { GardenLand } from '@/components/garden-land';
import { PlantPicture } from '@/components/plant-picture';
import { Screen } from '@/components/screen';
import { SectionHeading, Txt } from '@/components/ui';
import { LAND_SIZE, type Plant } from '@/sample-data';
import { movePlant, openLand, plantAt, readyCount, useStore } from '@/state';
import { colors, themes } from '@/theme';

const names: Record<Plant, [one: string, many: string]> = {
  tree: ['tree', 'trees'],
  bush: ['bush', 'bushes'],
  flower: ['flower', 'flowers'],
};
const plants = ['tree', 'bush', 'flower'] as const;

export default function JannahScreen() {
  const { day, update, openSheet } = useStore();
  const [chosen, setChosen] = useState<Plant>('tree');
  const [selected, setSelected] = useState<number | null>(null);
  const [justPlanted, setJustPlanted] = useState(false);

  // When the chosen kind runs out, move on to one that is left.
  const next = readyCount(day, chosen) > 0 ? chosen : plants.find((plant) => readyCount(day, plant) > 0);
  const emptyTile = day.garden.indexOf(null);
  const full = emptyTile < 0;
  const landCount = day.garden.length / LAND_SIZE;
  const picked = selected === null ? null : day.garden[selected];

  const plant = (tile: number) => {
    if (!next) return;
    update(plantAt(tile, next));
    setJustPlanted(true);
    if (day.garden.filter((there) => there === null).length === 1) openSheet({ name: 'landFull', land: landCount });
  };

  const tapTile = (tile: number) => {
    if (day.garden[tile]) {
      setSelected(tile === selected ? null : tile);
      setJustPlanted(false);
    } else if (selected !== null) {
      update(movePlant(selected, tile));
      setSelected(null);
    } else plant(tile);
  };

  let button: ComponentProps<typeof Screen>['button'];
  if (picked) button = { icon: 'btnsprout', label: 'Keep it here', onPress: () => setSelected(null) };
  else if (full) button = { icon: 'btnsprout', label: `Open Garden ${landCount + 1}`, onPress: () => update(openLand) };
  else if (next) button = { icon: 'btnsprout', label: `Plant a ${next}`, onPress: () => plant(emptyTile) };
  else button = { icon: 'btnsprout', label: 'Grow more plants', onPress: () => openSheet({ name: 'howto' }) };

  let say: string | null = null;
  if (picked) say = `Grew from: ${picked.from}.${full ? '' : ' Tap an empty spot to move it.'}`;
  else if (justPlanted && day.garden.some((there) => there?.fresh)) say = 'Planted. Come back tomorrow to see it grown.';

  return (
    <Screen
      theme="jannah"
      title="My Jannah"
      hudhud={{
        picture: { animated: gardenGif, still: gardenStill, description: 'Hudhud waters a sprout' },
        say,
        onTap: () => {
          setSelected(null);
          setJustPlanted(false);
        },
      }}
      button={button}>
      {/* The newest garden comes first. */}
      {Array.from({ length: landCount }, (_, i) => landCount - 1 - i).map((land) => {
        const start = land * LAND_SIZE;
        const here = selected !== null && Math.floor(selected / LAND_SIZE) === land;
        return (
          <GardenLand
            key={land}
            name={`Garden ${land + 1}`}
            tiles={day.garden.slice(start, start + LAND_SIZE)}
            emptyAction={picked ? 'Move it here' : next && `Plant a ${next}`}
            selected={here ? selected - start : undefined}
            onTile={(tile) => tapTile(start + tile)}
          />
        );
      })}
      <View>
        <SectionHeading title="Ready to plant" value={`${day.ready.length}`} />
        <View accessibilityRole="radiogroup" style={styles.tray}>
          {plants.map((plant) => {
            const count = readyCount(day, plant);
            const isNext = plant === next;
            const label = `${count} ${names[plant][count === 1 ? 0 : 1]}`;
            return (
              <Pressable
                key={plant}
                accessibilityRole="radio"
                accessibilityLabel={label}
                aria-checked={isNext}
                disabled={count === 0}
                onPress={() => {
                  setChosen(plant);
                  setSelected(null);
                }}
                style={[styles.cell, isNext && styles.cellSelected, count === 0 && { opacity: 0.4 }]}>
                <PlantPicture plant={plant} style={styles.picture} />
                <Txt numberOfLines={1} style={styles.label}>
                  {label}
                </Txt>
              </Pressable>
            );
          })}
        </View>
        <Pressable accessibilityRole="button" onPress={() => openSheet({ name: 'howto' })} style={styles.howto}>
          <Txt style={styles.howtoLabel}>How do I grow more plants?</Txt>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tray: { flexDirection: 'row', gap: 8 },
  cell: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 6,
    paddingBottom: 2,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.divider,
  },
  cellSelected: { borderColor: themes.jannah.main, backgroundColor: themes.jannah.soft },
  picture: { width: 60, height: 44 },
  label: { fontSize: 19, lineHeight: 28 },
  howto: { alignSelf: 'center', minHeight: 48, justifyContent: 'center', paddingHorizontal: 16 },
  howtoLabel: { fontSize: 19, lineHeight: 28, color: themes.jannah.edge },
});
