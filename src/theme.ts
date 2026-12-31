/** Colours sampled from the mockup. Some are a little darker so text and buttons stay readable. */
export const colors = {
  screen: '#FEFEFE', // same white as the GIF backgrounds, so they blend in
  outside: '#E0F0DC',
  ink: '#021A02',
  text: '#0B0C02',
  muted: '#565554',
  divider: '#D2D2D5',
  ring: '#868686',
  streak: '#FD5205',
  focus: '#3B029F',
  focusBg: '#E6D9FC',
  badge: '#C9320A',
  water: '#1583B5',
  waterSoft: '#D5EDF7',
} as const;

export const themes = {
  jannah: { main: '#028C85', edge: '#015A52', soft: '#CEF1EB', onSoft: '#02503C', label: '#0A2A0F' },
  health: { main: '#E65400', edge: '#C12900', soft: '#FDE5D2', onSoft: '#B33A00', label: '#B33A00' },
  soul: { main: '#1DA420', edge: '#035902', soft: '#DFF5CF', onSoft: '#003C05', label: '#002A02' },
} as const;

export type ThemeName = keyof typeof themes;

export const progress = {
  health: { fill: '#FE6302', track: '#FEE6CF' },
  soul: { fill: '#15A403', track: '#D3F1C5' },
} as const;

export const fonts = { bold: 'Baloo2_700Bold', extraBold: 'Baloo2_800ExtraBold' } as const;

/** Points per mockup pixel: the mockup phones are 512 px wide, an iPhone is 390 pt. */
export const MOCKUP_SCALE = 390 / 512;
