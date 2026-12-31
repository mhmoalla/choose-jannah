# Choose Jannah

Mobile app layout built with Expo (React Native) and TypeScript. It has three pages: Jannah, Health and Soul.

This is the layout stage only. The numbers are sample data, nothing is saved, and there is no backend.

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
- `src/sample-data.ts`: all the placeholder content
- `assets/images/`: the images the app uses

## Checks

```
npm run typecheck
npm run lint
```
