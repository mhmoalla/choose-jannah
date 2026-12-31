# Choose Jannah

Mobile app layout built with Expo (React Native) and TypeScript. It has three pages: My Jannah, Health and Soul. Habits, goals and journal notes on Health and Soul grow plants, and the user places them in their own garden on My Jannah.

This is the layout stage only. The starting content is sample data, everything is kept in memory until the app closes, and there is no backend.

Before release: a scholar should confirm the religious texts and the dhikr counts, and the two "Demo" options (1-minute focus, skip to tomorrow) should be removed.

## Run it

```
npm install
npm run web
```

To open it on a phone, run `npx expo start` and scan the code with Expo Go.

## Where things are

- `design/`: the original mockup and the three hoopoe GIFs
- `src/app/`: the three pages and the tab bar
- `src/components/`: shared parts (screen frame, buttons, icons)
- `src/theme.ts`: colours and fonts
- `src/state.tsx`: what the user does, the rules for growing plants, and the change of day
- `src/sample-data.ts`: the starting content and the numbers in the rules
- `assets/images/`: the images the app uses

## Checks

```
npm run typecheck
npm run lint
```
