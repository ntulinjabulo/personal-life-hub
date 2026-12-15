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

These are debug-signed APKs for personal testing and sideloading, not Play Store releases. Android will require uninstalling the existing app before installing a build signed with a different key; uninstalling deletes that installation's local app data. Keep a backup before replacing an installation with important data.

## Current front-end

- **Home** — today overview and shortcuts.
- **Tasks** — add and complete to-dos; includes a grocery-list preview.
- **Goals** — add goals and track progress.
- **Money** — manually record income and spending.
- **Profile** — editable display name and saved light/dark/system preference.

New installs start with empty tasks, lists, goals, and transactions. Updating from the sample-data build starts a new empty dataset; the older local entries are not shown. Current data persists locally in SQLite on this Android device and does not sync elsewhere. Uninstalling the app removes its local data, so export/backup should be added before relying on it for important information. No backend, sign-in, or bank connection is wired up.

The app targets Android only. A backend is not needed for this personal, single-device version.

## Project structure

- `src/app/(tabs)` contains the four primary sections and their tab navigation.
- Other `src/app` routes are profile, list detail, goal detail, and transaction history screens.
- `src/components/ui` contains reusable screen, text, card, button, form, search, row, and progress components.
- `src/hooks` contains the shared theme and local data providers.
- `src/types` contains the shared app data types.
