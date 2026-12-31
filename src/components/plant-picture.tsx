import bush from '@assets/images/bush.png';
import flower from '@assets/images/flower.png';
import pinkFlower from '@assets/images/flower-pink.png';
import tree from '@assets/images/tree.png';
import { Image, type ImageStyle } from 'expo-image';
import type { StyleProp } from 'react-native';

import type { Plant } from '@/sample-data';

const pictures = { tree, bush, flower };

/** Decorative only: the text beside it names the plant. */
type Props = { plant: Plant; pink?: boolean; style: StyleProp<ImageStyle> };

export function PlantPicture({ plant, pink, style }: Props) {
  return <Image source={pink ? pinkFlower : pictures[plant]} contentFit="contain" contentPosition="bottom" style={style} />;
}
