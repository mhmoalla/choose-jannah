import { useWindowDimensions } from 'react-native';

/** Shrinks text and icons on phones narrower than 375 pt, so the rows still fit. */
export function useUiScale() {
  const { width } = useWindowDimensions();
  return Math.min(1, width / 375);
}
