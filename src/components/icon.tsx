import type { ReactNode } from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { useUiScale } from '@/hooks/use-ui-scale';
import { MOCKUP_SCALE } from '@/theme';
import { paths } from './icon-paths';

type PathName = keyof typeof paths;
type DrawnName = keyof typeof drawn;
export type IconName = PathName | DrawnName;

/** Extra layers for the icons that have more than one colour. */
const multicolor: Partial<Record<IconName, { under?: ReactNode; fill: string; over?: ReactNode }>> = {
  sprout: {
    fill: '#62C510',
    over: (
      <Path d="M13.2 16.3 22.9 25.6M40.2 13.2 28.4 26.3" stroke="#3F9A14" strokeWidth={1} strokeLinecap="round" />
    ),
  },
  flame: {
    fill: '#FD6605',
    over: (
      <>
        <Path
          d="M20.3 18C19 22 16.5 23.5 14 26.5c-1.7 2.1-2.7 4.3-2.6 6.7.2 4.4 3.9 7.4 8.9 7.4 5.1 0 9-3.2 9.1-8 0-2.8-1.1-4.8-2.8-6.8-2.6-2.9-5.2-4.5-6.3-7.8Z"
          fill="#FFC90A"
        />
        <Path
          d="M20.6 27.2c-1 2.5-5.6 4.8-5.6 8.3 0 2.8 2.3 4.5 5.3 4.5 3.1 0 5.5-1.8 5.5-4.6 0-3.4-4.2-5.7-5.2-8.2Z"
          fill="#FFEDB5"
        />
      </>
    ),
  },
  book: {
    under: (
      <Path d="M14.5 9.5Q29 5.5 37.7 14 46.5 5.5 61 9.5L64.5 32.5 48 32 37.7 37.5 27.5 32 11 32.5Z" fill="#FFFDF0" />
    ),
    fill: '#0F6A22',
    over: (
      <Path
        d="M19.9 14.8q6-.8 11.4 2.2M18.6 20.1q7-.8 12.7 2.3M17.5 25.2q7.5-.8 13.5 2.7M55.5 14.8q-6-.8-11.4 2.2M56.8 20.1q-7-.8-12.7 2.3M57.9 25.2q-7.5-.8-13.5 2.7"
        stroke="#F5C33B"
        strokeWidth={1.1}
        strokeLinecap="round"
        fill="none"
      />
    ),
  },
};

function Plus({ color }: { color: string }) {
  return <Path d="M22 5v30M7 20h30" stroke={color} strokeWidth={7.5} strokeLinecap="round" />;
}

type ShapeProps = { color: string };

const Minus = ({ color }: ShapeProps) => <Path d="M9 20h30" stroke={color} strokeWidth={7.5} strokeLinecap="round" />;

const Close = ({ color }: ShapeProps) => (
  <Path d="M10 10 30 30M30 10 10 30" stroke={color} strokeWidth={6} strokeLinecap="round" />
);

const Drop = ({ color }: ShapeProps) => (
  <Path d="M20 3C26 13 35 22 35 32A15 15 0 0 1 5 32C5 22 14 13 20 3Z" fill={color} />
);

const Bike = ({ color }: ShapeProps) => (
  <G stroke={color} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <Circle cx={14} cy={32} r={10} />
    <Circle cx={50} cy={32} r={10} />
    <Path d="M14 32 24 16H42L50 32M24 16 31 32H14M31 32 42 16 40 7H47M20 9H27M24 16 23 9" />
  </G>
);

const Dumbbell = ({ color }: ShapeProps) => (
  <G fill={color}>
    <Rect x={16} y={18} width={30} height={6} />
    <Rect x={11} y={6} width={9} height={30} rx={3.5} />
    <Rect x={42} y={6} width={9} height={30} rx={3.5} />
    <Rect x={3} y={12} width={6} height={18} rx={3} />
    <Rect x={53} y={12} width={6} height={18} rx={3} />
  </G>
);

const beadAngles = Array.from({ length: 11 }, (_, i) => Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / 11);

const Beads = ({ color }: ShapeProps) => (
  <G fill={color}>
    {beadAngles.map((angle) => (
      <Circle key={angle} cx={26 + 17 * Math.cos(angle)} cy={21 + 17 * Math.sin(angle)} r={4.2} />
    ))}
    <Path d="M26 38v5" stroke={color} strokeWidth={3} />
    <Path d="M26 41 31 52H21Z" />
  </G>
);

const Hands = ({ color }: ShapeProps) => (
  <Path
    d="M25 46V33C25 28 20 25 16 22L13 8C12 4 7 5 7 9L8 28C8 36 14 40 16 46ZM29 46V33C29 28 34 25 38 22L41 8C42 4 47 5 47 9L46 28C46 36 40 40 38 46Z"
    fill={color}
  />
);

const Gift = ({ color }: ShapeProps) => (
  <G>
    <Path d="M26 15C20 2 8 6 13 15M26 15C32 2 44 6 39 15" stroke={color} strokeWidth={4} fill="none" />
    <Rect x={5} y={15} width={42} height={10} rx={3} fill={color} />
    <Path d="M8 28H44V41a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4Z" fill={color} />
    <Path d="M26 15V45" stroke="#fff" strokeWidth={4} />
  </G>
);

const Apple = ({ color }: ShapeProps) => (
  <G>
    <Path d="M24 16C16 10 5 15 5 28 5 39 13 47 19 46 22 45.500 26 45.500 29 46 35 47 43 39 43 28 43 15 32 10 24 16Z" fill={color} />
    <Path d="M24 14C24 9 26 5 30 3" stroke={color} strokeWidth={4} strokeLinecap="round" fill="none" />
  </G>
);

const Plate = ({ color }: ShapeProps) => (
  <G>
    <Circle cx={26} cy={26} r={21} stroke={color} strokeWidth={4.5} fill="none" />
    <Path d="M28 14A12.5 12.5 0 1 0 38 31 10.5 10.5 0 0 1 28 14Z" fill={color} />
  </G>
);

function Sun() {
  return (
    <G>
      <Path d="M19.9 34.5a15.5 15.5 0 0 1 31 0Z" fill="#FFBE08" />
      <Rect x={6} y={33.2} width={58.5} height={5.8} rx={2.9} fill="#FFA90D" />
      <Path
        d="M35.4 6.2v7.2M15.5 15l5.2 5M55.3 15l-5 5"
        stroke="#FFB80A"
        strokeWidth={5}
        strokeLinecap="round"
      />
    </G>
  );
}

const drawn = {
  sun: { w: 70, h: 44, Shape: Sun },
  plus: { w: 44, h: 40, Shape: Plus },
  minus: { w: 48, h: 40, Shape: Minus },
  close: { w: 40, h: 40, Shape: Close },
  drop: { w: 40, h: 50, Shape: Drop },
  bike: { w: 64, h: 46, Shape: Bike },
  dumbbell: { w: 62, h: 42, Shape: Dumbbell },
  beads: { w: 52, h: 54, Shape: Beads },
  hands: { w: 54, h: 50, Shape: Hands },
  gift: { w: 52, h: 48, Shape: Gift },
  plate: { w: 52, h: 52, Shape: Plate },
  apple: { w: 48, h: 50, Shape: Apple },
};

const isDrawn = (name: IconName): name is DrawnName => name in drawn;
/** `flat` draws a multicolour icon in one colour. */
type Props = { name: IconName; color?: string; flat?: boolean };

/** Decorative only: the text beside an icon carries its meaning. */
export function Icon({ name, color = '#000', flat }: Props) {
  const scale = MOCKUP_SCALE * useUiScale();
  if (isDrawn(name)) {
    const { w, h, Shape } = drawn[name];
    return (
      <Svg width={w * scale} height={h * scale} viewBox={`0 0 ${w} ${h}`} aria-hidden>
        <Shape color={color} />
      </Svg>
    );
  }
  const { w, h, d } = paths[name];
  const layers = flat ? undefined : multicolor[name];
  return (
    <Svg width={w * scale} height={h * scale} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      {layers?.under}
      <Path d={d} fill={layers?.fill ?? color} fillRule="evenodd" />
      {layers?.over}
    </Svg>
  );
}

type CheckProps = { checked: boolean; color: string; ring: string; size?: number };

export function CheckMark({ checked, color, ring, size = 30 }: CheckProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 30 30" style={{ flexShrink: 0 }} aria-hidden>
      {checked ? (
        <>
          <Circle cx={15} cy={15} r={15} fill={color} />
          <Path
            d="m8.8 15.5 4.3 4.3 8.3-8.8"
            stroke="#fff"
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </>
      ) : (
        <Circle cx={15} cy={15} r={13.5} stroke={ring} strokeWidth={2.6} fill="none" />
      )}
    </Svg>
  );
}
