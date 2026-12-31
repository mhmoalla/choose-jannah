import type { IconName } from '@/components/icon';

/** The starting content. Everything the user changes lives in state.tsx. */

export type Plant = 'tree' | 'bush' | 'flower';

/** A plant remembers what it grew from. `fresh` means planted today: it is drawn small until tomorrow. */
export type Grown = { plant: Plant; from: string; fresh?: boolean; pink?: boolean };

/** Grown on earlier days and still waiting to be planted. */
export const readyToPlant: Grown[] = [
  { plant: 'tree', from: 'A day of prayer' },
  { plant: 'bush', from: '8 glasses of water' },
  { plant: 'bush', from: '7 hours of sleep' },
  { plant: 'flower', from: 'Read Quran' },
  { plant: 'flower', from: 'Dhikr' },
  { plant: 'flower', from: 'Speak kindly' },
];

/** One piece of land is LAND_SIDE x LAND_SIDE tiles, listed from the back corner, row by row. */
export const LAND_SIDE = 4;
export const LAND_SIZE = LAND_SIDE * LAND_SIDE;
const planted: Record<number, Grown> = {
  0: { plant: 'tree', from: 'Focus on Read Quran' },
  2: { plant: 'flower', from: 'A note in your journal' },
  5: { plant: 'flower', from: 'Make du’a' },
  8: { plant: 'bush', from: '30 minutes of movement' },
};
export const garden: (Grown | null)[] = Array.from({ length: LAND_SIZE }, (_, tile) => planted[tile] ?? null);

/** Days the flame has been lit before today, and what happened on each of the last six. */
export type FlameDay = 'lit' | 'warm' | 'paused' | 'out';
export const flame: { count: number; week: FlameDay[] } = { count: 6, week: Array<FlameDay>(6).fill('lit') };

export const goals = { movement: 30, water: 8, sleep: 7 };

/** This many good things in one day grow a pink flower. */
export const dailyGoal = 3;

/** Every time a habit has been done this often, it grows a tree instead of a flower. */
export const timesForTree = 7;
/** Ticking habits grows at most this many flowers a day, across both pages. */
export const flowersPerDay = 3;

export const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;
export type Prayer = (typeof prayers)[number];

/** The pages that have habits and a journal. */
export type CarePage = 'soul' | 'health';

export type Habit = {
  id: string;
  page: CarePage;
  icon: IconName;
  label: string;
  done: boolean;
  /** How often it was done before today. This total never goes down. */
  times: number;
  tool?: 'focus' | 'count';
  custom?: boolean;
};

export const habits: Habit[] = [
  { id: 'quran', page: 'soul', icon: 'book', label: 'Read Quran', done: false, times: 6, tool: 'focus' },
  { id: 'dhikr', page: 'soul', icon: 'beads', label: 'Dhikr', done: false, times: 3, tool: 'count' },
  { id: 'dua', page: 'soul', icon: 'hands', label: 'Make du’a', done: false, times: 1 },
  { id: 'sadaqah', page: 'soul', icon: 'gift', label: 'Give sadaqah', done: false, times: 0 },
  { id: 'fasting', page: 'soul', icon: 'plate', label: 'Fasting', done: false, times: 0 },
  { id: 'kind', page: 'soul', icon: 'bubble', label: 'Speak kindly', done: true, times: 4 },
  { id: 'fruit', page: 'health', icon: 'apple', label: 'Eat fruit', done: false, times: 2 },
  { id: 'early', page: 'health', icon: 'moon', label: 'In bed by 11', done: false, times: 5 },
];

/** 33, 33 and 34, in any order. A scholar should confirm the counts before release. */
export const dhikrPhrases = [
  { label: 'SubhanAllah', round: 33 },
  { label: 'Alhamdulillah', round: 33 },
  { label: 'Allahu Akbar', round: 34 },
] as const;

export const activities = [
  { id: 'walking', icon: 'shoe', label: 'Walking' },
  { id: 'stretching', icon: 'stretch', label: 'Stretching' },
  { id: 'cycling', icon: 'bike', label: 'Cycling' },
  { id: 'strength', icon: 'dumbbell', label: 'Strength' },
] as const satisfies readonly { id: string; icon: IconName; label: string }[];
export type ActivityId = (typeof activities)[number]['id'];

export const noMinutes: Record<ActivityId, number> = { walking: 0, stretching: 0, cycling: 0, strength: 0 };
export const minutesSoFar: Record<ActivityId, number> = { ...noMinutes, walking: 15, stretching: 3 };
export const waterSoFar = 3;
export const sleepLastNight = 6;

export const journalQuestion: Record<CarePage, string> = {
  soul: 'What are you grateful for today?',
  health: 'How did your body feel today?',
};
