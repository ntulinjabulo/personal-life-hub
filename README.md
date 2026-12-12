# Life Hub

A mobile-first personal hub for everyday planning. The app is built with React Native and Expo, with Expo Router handling navigation.

## Run locally

```bash
npm install
npm run start
```

From the Expo terminal, press `a` to open the Android emulator, or scan the QR code with Expo Go on a device.

## Run in a browser

```bash
npm run web
```

This starts the web version locally. For a production web bundle, run:

```bash
npm run web:build
```

The export is a single-page app, so static hosting should route unknown paths back to `index.html` to support direct links and browser refreshes on detail pages.

## Current front-end

- **Home** — today overview and shortcuts.
- **Tasks** — add and complete to-dos; includes a grocery-list preview.
- **Goals** — progress cards using sample data.
- **Money** — budget summary and recent activity using sample data.
- **Profile** — editable display name and saved light/dark/system preference.

Tasks, lists, goals, and transactions can be added or updated. Their demo data and the theme preference persist locally in SQLite. Existing data from earlier builds is copied from AsyncStorage into SQLite on first launch. Local data is unencrypted; use sample values only. No backend, sign-in, or bank connection is wired up.

On web, SQLite is stored in that browser and does not sync with the Android app or another browser. Expo SQLite requires the COOP and COEP headers configured in `metro.config.js` during development; production hosting must send these headers too. Sign-in and remote sync are planned separately.

## Project structure

- `src/app/(tabs)` contains the four primary sections and their tab navigation.
- Other `src/app` routes are profile, list detail, goal detail, and transaction history screens.
- `src/components/ui` contains reusable screen, text, card, button, form, search, row, and progress components.
- `src/hooks` contains the shared theme and local data providers.
- `src/types` contains the shared app data types.