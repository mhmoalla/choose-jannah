import type { ReactNode } from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { useUiScale } from '@/hooks/use-ui-scale';
import { MOCKUP_SCALE } from '@/theme';
import { paths } from './icon-paths';

type PathName = keyof typeof paths;
export type IconName = PathName | 'sun' | 'plus';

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
  plus: { w: 48, h: 40, Shape: Plus },
};

type Props = { name: IconName; color?: string };

/** Decorative only: the text beside an icon carries its meaning. */
export function Icon({ name, color = '#000' }: Props) {
  const scale = MOCKUP_SCALE * useUiScale();
  if (name === 'sun' || name === 'plus') {
    const { w, h, Shape } = drawn[name];
    return (
      <Svg width={w * scale} height={h * scale} viewBox={`0 0 ${w} ${h}`} aria-hidden>
        <Shape color={color} />
      </Svg>
    );
  }
  const { w, h, d } = paths[name];
  const layers = multicolor[name];
  return (
    <Svg width={w * scale} height={h * scale} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      {layers?.under}
      <Path d={d} fill={layers?.fill ?? color} fillRule="evenodd" />
      {layers?.over}
    </Svg>
  );
}

export function CheckMark({ checked, color, ring }: { checked: boolean; color: string; ring: string }) {
  return (
    <Svg width={30} height={30} viewBox="0 0 30 30" aria-hidden>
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
