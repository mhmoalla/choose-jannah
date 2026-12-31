import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { useUiScale } from '@/hooks/use-ui-scale';
import { LAND_SIDE, type Grown, type Plant } from '@/sample-data';
import { colors } from '@/theme';
import { PlantPicture } from './plant-picture';
import { Txt } from './ui';

const TILE_W = 86;
const TILE_H = 46;
const SOIL = 18;
/** Room above the back tiles for tall plants. */
const SKY = 42;
const WIDTH = TILE_W * LAND_SIDE;
const HEIGHT = SKY + TILE_H * LAND_SIDE + SOIL;
/** Plants are this size on the day they are planted. */
const FRESH = 0.6;

const sizes: Record<Plant, { width: number; height: number }> = {
  tree: { width: 84, height: 74 },
  bush: { width: 62, height: 44 },
  flower: { width: 50, height: 42 },
};

/** The middle of a tile. Tiles run row by row from the back corner. */
const middle = (tile: number) => {
  const row = Math.floor(tile / LAND_SIDE);
  const column = tile % LAND_SIDE;
  return { x: WIDTH / 2 + ((column - row) * TILE_W) / 2, y: SKY + ((column + row + 1) * TILE_H) / 2 };
};

const diamond = (x: number, y: number) =>
  `M${x} ${y - TILE_H / 2}L${x + TILE_W / 2} ${y}L${x} ${y + TILE_H / 2}L${x - TILE_W / 2} ${y}Z`;

type Props = {
  name: string;
  tiles: (Grown | null)[];
  /** What a tap on an empty tile does, or nothing if it does nothing. */
  emptyAction?: string;
  selected?: number;
  onTile: (tile: number) => void;
};

/** One piece of the user's own garden. */
export function GardenLand({ name, tiles, emptyAction, selected, onTile }: Props) {
  const scale = useUiScale();
  const side = SKY + (TILE_H * LAND_SIDE) / 2;
  const front = SKY + TILE_H * LAND_SIDE;
  // Plants nearer the front are drawn last, so they cover the ones behind them.
  const backToFront = tiles.map((_, tile) => tile).sort((a, b) => middle(a).y - middle(b).y);

  return (
    <View style={{ width: WIDTH * scale, height: HEIGHT * scale, alignSelf: 'center' }}>
      <View style={[styles.land, { transform: [{ scale }] }]}>
        <Svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden>
          <Path d={`M0 ${side}L${WIDTH / 2} ${front}V${front + SOIL}L0 ${side + SOIL}Z`} fill="#A9683A" />
          <Path d={`M${WIDTH} ${side}L${WIDTH / 2} ${front}V${front + SOIL}L${WIDTH} ${side + SOIL}Z`} fill="#8A4F29" />
          {tiles.map((grown, tile) => {
            const { x, y } = middle(tile);
            const dark = (Math.floor(tile / LAND_SIDE) + tile) % 2 === 0;
            return (
              <G key={tile}>
                <Path d={diamond(x, y)} fill={dark ? '#86C93F' : '#95D44C'} />
                {!grown && emptyAction && (
                  <Path d={`M${x} ${y - 6}v12M${x - 10} ${y}h20`} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
                )}
              </G>
            );
          })}
          {selected !== undefined && (
            <Path d={diamond(middle(selected).x, middle(selected).y)} fill="none" stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
          )}
        </Svg>
        {backToFront.map((tile) => {
          const grown = tiles[tile];
          return grown && <Planted key={`${tile}-${grown.plant}`} {...grown} {...middle(tile)} />;
        })}
        {tiles.map((grown, tile) => {
          const { x, y } = middle(tile);
          const place = `Row ${Math.floor(tile / LAND_SIDE) + 1}, spot ${(tile % LAND_SIDE) + 1}`;
          return (
            <Pressable
              key={tile}
              accessibilityRole="button"
              accessibilityLabel={`${place}: ${grown ? `${grown.pink ? 'pink ' : ''}${grown.plant}, grew from ${grown.from}` : `empty. ${emptyAction ?? ''}`}`}
              aria-pressed={grown ? tile === selected : undefined}
              disabled={!grown && !emptyAction}
              onPress={() => onTile(tile)}
              style={[styles.tile, { left: x - 26, top: y - 22 }]}
            />
          );
        })}
      </View>
      <Txt style={[styles.corner, { left: 0 }]}>{name}</Txt>
      <Txt style={[styles.corner, { right: 0 }]}>
        {tiles.filter(Boolean).length} of {tiles.length}
      </Txt>
    </View>
  );
}

/** Springs out of the ground when planted, and grows to full size on the next day. */
function Planted({ plant, fresh, pink, x, y }: Grown & { x: number; y: number }) {
  const reducedMotion = useReducedMotion();
  const [grown] = useState(() => new Animated.Value(0));
  const size = fresh ? FRESH : 1;
  useEffect(() => {
    Animated.spring(grown, { toValue: size, friction: 5, tension: 70, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [grown, size]);
  const { width, height } = sizes[plant];
  return (
    <Animated.View
      style={[
        styles.plant,
        { left: x - width / 2, top: y + 10 - height, width, height, transform: [{ scale: reducedMotion ? size : grown }] },
      ]}>
      <PlantPicture plant={plant} pink={pink} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  land: { width: WIDTH, height: HEIGHT, transformOrigin: 'top left' },
  tile: { position: 'absolute', width: 52, height: 44 },
  plant: { position: 'absolute', transformOrigin: 'bottom', pointerEvents: 'none' },
  corner: { position: 'absolute', top: 6, fontSize: 18, lineHeight: 24, color: colors.muted },
});
