import { createContext, use, useEffect, useReducer, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import {
  dailyGoal,
  flame,
  flowersPerDay,
  garden,
  goals,
  habits,
  LAND_SIZE,
  minutesSoFar,
  noMinutes,
  prayers,
  readyToPlant,
  sleepLastNight,
  timesForTree,
  waterSoFar,
  type ActivityId,
  type CarePage,
  type FlameDay,
  type Grown,
  type Habit,
  type Plant,
  type Prayer,
} from '@/sample-data';

/** Kept in memory only. Closing the app starts it over. */
type Day = {
  /** Counts up by one each day. */
  number: number;
  /** The calendar day this is, see `today()`. */
  date: number;
  prayers: Partial<Record<Prayer, boolean>>;
  /** Prayer does not apply right now. Stays on until the user resumes. */
  paused: boolean;
  habits: Habit[];
  dhikr: Record<string, number>;
  minutes: Record<ActivityId, number>;
  water: number;
  /** null until last night's sleep is entered. */
  sleep: number | null;
  /** What today's focus sessions were about. */
  focused: string[];
  journal: { day: number; page: CarePage; text: string }[];
  /** What has already been rewarded today, so nothing is given twice or taken back. */
  grown: Record<string, Plant>;
  ready: Grown[];
  garden: (Grown | null)[];
  flame: { count: number; week: FlameDay[] };
  /** Hudhud's hello on a new day. */
  greeting: string | null;
  /** The latest new plants. `quiet` means the screen that is open already says so. */
  news: { id: number; from: string; plants: Plant[]; quiet: boolean } | null;
  /** The daily goal was just reached and has not been celebrated yet. */
  celebrate: boolean;
};

/** The app's day starts at 3:00, so Isha after midnight still belongs to the evening before. */
const DAY_STARTS_AT = 3;
function today() {
  const now = new Date();
  now.setHours(now.getHours() - DAY_STARTS_AT);
  return Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
}

const firstDay = (): Day => ({
  number: 1,
  date: today(),
  prayers: { Fajr: true },
  paused: false,
  habits,
  dhikr: {},
  minutes: minutesSoFar,
  water: waterSoFar,
  sleep: sleepLastNight,
  focused: [],
  journal: [],
  grown: Object.fromEntries(habits.filter((habit) => habit.done).map((habit) => [`habit-${habit.id}`, 'flower'])),
  ready: readyToPlant,
  garden,
  flame,
  greeting: null,
  news: null,
  celebrate: false,
});

export const movedMinutes = (day: Day) => Object.values(day.minutes).reduce((sum, m) => sum + m, 0);
export const isFasting = (day: Day) => day.habits.some((habit) => habit.id === 'fasting' && habit.done);
export const isDone = (day: Day, id: string) => day.habits.some((habit) => habit.id === id && habit.done);
export const prayersDone = (day: Day) => Object.values(day.prayers).filter(Boolean).length;
export const readyCount = (day: Day, plant: Plant) => day.ready.filter((grown) => grown.plant === plant).length;

/** Fasting is not something to do seven times in a row, so it has no count towards a tree. */
export const countsToTree = (habit: Habit) => habit.id !== 'fasting';
const growsTree = (habit: Habit) => countsToTree(habit) && (habit.times + 1) % timesForTree === 0;

export const habitFlowers = (day: Day) =>
  Object.entries(day.grown).filter(([key, plant]) => key.startsWith('habit-') && key !== 'habit-fasting' && plant === 'flower').length;

const wroteToday = (day: Day, page: CarePage) => day.journal.some((note) => note.day === day.number && note.page === page);

/** What is finished today on Soul and Health together. */
export const goodThings = (day: Day) =>
  day.habits.filter((habit) => habit.done).length +
  [
    prayersDone(day) === prayers.length,
    movedMinutes(day) >= goals.movement,
    day.water >= goals.water && !isFasting(day),
    (day.sleep ?? 0) >= goals.sleep,
    wroteToday(day, 'soul'),
    wroteToday(day, 'health'),
  ].filter(Boolean).length;

export const flameLit = (day: Day) =>
  prayersDone(day) > 0 ||
  day.habits.some((habit) => habit.done) ||
  day.focused.length > 0 ||
  day.journal.some((note) => note.day === day.number) ||
  movedMinutes(day) >= goals.movement ||
  day.water >= goals.water ||
  (day.sleep ?? 0) >= goals.sleep;
export const flameCount = (day: Day) => day.flame.count + (flameLit(day) ? 1 : 0);

/** "A tree and a flower grew" */
export function grewText(plants: Plant[]) {
  const kinds = (['tree', 'bush', 'flower'] as const).flatMap((plant) => {
    const count = plants.filter((other) => other === plant).length;
    if (count === 0) return [];
    return count === 1 ? [`a ${plant}`] : [`${count} ${plant === 'bush' ? 'bushes' : `${plant}s`}`];
  });
  const text = kinds.length > 1 ? `${kinds.slice(0, -1).join(', ')} and ${kinds.at(-1)}` : kinds[0];
  return `${text.charAt(0).toUpperCase()}${text.slice(1)} grew`;
}

/** Hands out the plants that today's actions have grown and that were not given yet. */
function reward(day: Day): Day {
  const grown = { ...day.grown };
  const fresh: Grown[] = [];
  const give = (key: string, plant: Plant, from: string) => {
    if (key in grown) return;
    grown[key] = plant;
    fresh.push({ plant, from });
  };

  for (const habit of day.habits) {
    const key = `habit-${habit.id}`;
    if (!habit.done || key in grown) continue;
    if (day.paused && (habit.id === 'dhikr' || habit.id === 'dua') && !('prayers' in grown)) {
      // The same tree as the five prayers, so there is only one a day. It takes the place of the flower.
      give('prayers', 'tree', 'A day of dhikr and du’a');
      grown[key] = 'tree';
    } else if (growsTree(habit)) give(key, 'tree', habit.label);
    else if (habit.id === 'fasting' || habitFlowers({ ...day, grown }) < flowersPerDay) give(key, 'flower', habit.label);
  }
  if (!day.paused && prayersDone(day) === prayers.length) give('prayers', 'tree', 'A day of prayer');
  if (day.focused.length > 0) give('focus', 'tree', `Focus on ${day.focused[0]}`);
  if (movedMinutes(day) >= goals.movement) give('movement', 'bush', `${goals.movement} minutes of movement`);
  if (day.water >= goals.water && !isFasting(day)) give('water', 'bush', `${goals.water} glasses of water`);
  if ((day.sleep ?? 0) >= goals.sleep) give('sleep', 'bush', `${goals.sleep} hours of sleep`);
  for (const note of day.journal) if (note.day === day.number) give(`journal-${note.page}`, 'flower', 'A note in your journal');

  const reachedGoal = goodThings(day) >= dailyGoal && !('gift' in grown);
  if (reachedGoal) grown.gift = 'flower';
  if (fresh.length === 0 && !reachedGoal) return day;
  // The pink flower goes first, so it is the next one to be planted.
  const gift: Grown[] = reachedGoal ? [{ plant: 'flower', from: 'Three good things in one day', pink: true }] : [];
  return {
    ...day,
    grown,
    ready: [...gift, ...day.ready, ...fresh],
    celebrate: day.celebrate || reachedGoal,
    news: {
      id: (day.news?.id ?? 0) + 1,
      from: (fresh[0] ?? gift[0]).from,
      plants: fresh.map(({ plant }) => plant),
      quiet: reachedGoal || ('focus' in grown && !('focus' in day.grown)),
    },
  };
}

type Change = (day: Day) => Partial<Day>;
const reducer = (day: Day, change: Change): Day => reward({ ...day, ...change(day) });

/** Marks a habit as done, or undoes it. */
export const setHabit =
  (id: string, done: boolean): Change =>
  (day) => ({ habits: day.habits.map((habit) => (habit.id === id ? { ...habit, done } : habit)) });

export const addMinutes =
  (id: ActivityId, minutes: number): Change =>
  (day) => ({ minutes: { ...day.minutes, [id]: day.minutes[id] + minutes } });

/** What a focus session is about. It is ticked or logged when the session ends well. */
export type FocusTarget = { kind: 'habit'; id: string; label: string } | { kind: 'activity'; id: ActivityId; label: string };

export const finishFocus =
  (target: FocusTarget, minutes: number): Change =>
  (day) => ({
    focused: [...day.focused, target.label],
    ...(target.kind === 'habit' ? setHabit(target.id, true) : addMinutes(target.id, minutes))(day),
  });

/** Puts a waiting plant on an empty tile. */
export const plantAt =
  (tile: number, plant: Plant): Change =>
  (day) => {
    const next = day.ready.findIndex((grown) => grown.plant === plant);
    if (day.garden[tile] !== null || next < 0) return {};
    return {
      ready: day.ready.filter((_, i) => i !== next),
      garden: day.garden.map((there, i) => (i === tile ? { ...day.ready[next], fresh: true } : there)),
    };
  };

export const movePlant =
  (from: number, to: number): Change =>
  (day) => {
    if (!day.garden[from] || day.garden[to] !== null) return {};
    return { garden: day.garden.map((there, i) => (i === to ? day.garden[from] : i === from ? null : there)) };
  };

/** A new empty piece of land, once the last one is full. */
export const openLand: Change = (day) =>
  day.garden.includes(null) ? {} : { garden: [...day.garden, ...Array<null>(LAND_SIZE).fill(null)] };

/** Closes today and starts the next day. Totals, the garden and a prayer pause carry over. */
export const nextDay: Change = (day) => {
  // One missed day in any seven keeps the flame. After that it starts again.
  const how: FlameDay = flameLit(day) ? 'lit' : day.paused ? 'paused' : day.flame.week.includes('warm') ? 'out' : 'warm';
  const grewOvernight = day.garden.some((tile) => tile?.fresh);
  return {
    number: day.number + 1,
    prayers: {},
    habits: day.habits.map((habit) => ({
      ...habit,
      done: false,
      times: habit.times + (habit.done && countsToTree(habit) ? 1 : 0),
    })),
    dhikr: {},
    minutes: noMinutes,
    water: 0,
    sleep: null,
    focused: [],
    grown: {},
    garden: day.garden.map((tile) => tile && { ...tile, fresh: false }),
    flame: { count: how === 'out' ? 0 : flameCount(day), week: [...day.flame.week.slice(1), how] },
    greeting: grewOvernight ? 'Assalamu alaikum! Your garden grew overnight.' : 'Assalamu alaikum! A new day for your garden.',
    news: null,
    celebrate: false,
  };
};

const catchUp =
  (date: number): Change =>
  (day) => {
    let now = day;
    // More than a week away changes nothing further, so there is no need to count every day.
    for (let missed = Math.min(date - day.date, 8); missed > 0; missed--) now = { ...now, ...nextDay(now) };
    return { ...now, date };
  };

export type SheetName =
  | { name: 'howto' }
  | { name: 'flame' }
  | { name: 'landFull'; land: number }
  | { name: 'activity'; id?: ActivityId }
  | { name: 'focus'; target: FocusTarget }
  | { name: 'dhikr' }
  | { name: 'habit'; page: CarePage }
  | { name: 'removeHabit'; habit: Habit }
  | { name: 'journal'; page: CarePage };

type Store = {
  day: Day;
  update: (change: Change) => void;
  sheet: SheetName | null;
  openSheet: (sheet: SheetName) => void;
  closeSheet: () => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [day, update] = useReducer(reducer, undefined, firstDay);
  const [sheet, setSheet] = useState<SheetName | null>(null);

  const { date } = day;
  useEffect(() => {
    const check = () => {
      if (today() > date) update(catchUp(today()));
    };
    const timer = setInterval(check, 60_000);
    const subscription = AppState.addEventListener('change', check);
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [date]);

  return (
    <StoreContext value={{ day, update, sheet, openSheet: setSheet, closeSheet: () => setSheet(null) }}>
      {children}
    </StoreContext>
  );
}

export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error('useStore needs a StoreProvider above it');
  return store;
}
