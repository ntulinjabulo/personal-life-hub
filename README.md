# Life Hub

A mobile-first personal hub for everyday planning. The app is built with React Native and Expo, with Expo Router handling navigation.

## Run locally

```bash
npm install
npm run start
```

From the Expo terminal, press `a` to open the Android emulator, or scan the QR code with Expo Go on a device.

## Build an installable APK

```bash
npm run apk
```

This generates the Android project and builds a standalone, debug-signed APK with the JavaScript bundle included. The output is `android/app/build/outputs/apk/release/app-release.apk`. It requires Android Studio with the Android SDK installed. For quick development, use Expo Go and `npm start` instead.

To install the APK on a connected device, enable USB debugging and run `adb install android/app/build/outputs/apk/release/app-release.apk`.

## GitHub APK builds and releases

The GitHub Actions workflow builds a standalone APK for pull requests and pushes to `main`. The downloadable build artifact is retained for 7 days. Pushing a version tag such as `v0.1.0-beta.2` also creates a GitHub prerelease and attaches the APK. Standard GitHub-hosted runners are free for this public repository.

These are debug-signed APKs for personal testing and sideloading. Each GitHub Actions run generates its own debug signing key, so a later APK may not install as an update over an earlier GitHub-built APK. Android may require uninstalling the older build first, which deletes that installation's local app data. Keep a backup before replacing an installation with important data.

## Current front-end

- **Home** — today overview and shortcuts.
- **Tasks** — add and complete to-dos; includes a grocery-list preview.
- **Goals** — progress cards using sample data.
- **Money** — budget summary and recent activity using sample data.
- **Profile** — editable display name and saved light/dark/system preference.

Tasks, lists, goals, transactions, and the theme preference persist locally in SQLite. Existing data from earlier builds is copied from AsyncStorage into SQLite on first launch. Data remains on this Android device and does not sync elsewhere. Uninstalling the app removes its local data, so export/backup should be added before relying on it for important information. No backend, sign-in, or bank connection is wired up.

The app targets Android only. A backend is not needed for this personal, single-device version.

## Project structure

- `src/app/(tabs)` contains the four primary sections and their tab navigation.
- Other `src/app` routes are profile, list detail, goal detail, and transaction history screens.
- `src/components/ui` contains reusable screen, text, card, button, form, search, row, and progress components.
- `src/hooks` contains the shared theme and local data providers.
- `src/types` contains the shared app data types.
