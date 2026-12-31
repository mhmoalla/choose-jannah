/** Placeholder content from the mockup. Replace with real data later. */
export const streakDays = 7;

export const plants = [
  { id: 'tree', label: '3 trees' },
  { id: 'bush', label: '5 bushes' },
  { id: 'flower', label: '12 flowers' },
] as const;

export const movementGoal = 30;

export const activities = [
  { id: 'walking', icon: 'shoe', label: 'Walking', minutes: 15, focus: true },
  { id: 'stretching', icon: 'stretch', label: 'Stretching', minutes: 3, focus: false },
] as const;

export const habits = [
  { id: 'fajr', icon: 'sun', label: 'Fajr prayer', done: true, focus: false },
  { id: 'quran', icon: 'book', label: 'Read Quran', done: false, focus: true },
  { id: 'gossip', icon: 'bubble', label: 'Avoid gossip', done: true, focus: false },
] as const;
