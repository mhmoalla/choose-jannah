/** Colours sampled from the mockup. */
export const colors = {
  screen: '#FEFEFE', // same white as the GIF backgrounds, so they blend in
  outside: '#E0F0DC',
  ink: '#021A02',
  text: '#0B0C02',
  muted: '#565554',
  divider: '#D2D2D5',
  ring: '#B4B4B4',
  streak: '#FD5205',
  focus: '#3B029F',
  focusBg: '#E6D9FC',
} as const;

export const themes = {
  jannah: { main: '#04ADA5', edge: '#015A52', soft: '#CEF1EB', onSoft: '#02503C', label: '#0A2A0F' },
  health: { main: '#FE6A04', edge: '#C12900', soft: '#FDE5D2', onSoft: '#FD5A05', label: '#FD5205' },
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
