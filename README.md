# Daily Life & Ibadah Tracker

Daily Life & Ibadah Tracker is a fully offline self-tracking app built with Expo React Native. It combines daily time tracking, prayer tracking, Quran and study logging, reflection notes, reminders, and PDF summary export in one clean cross-platform app.

## Platform Support

- Android via Expo / EAS APK build
- Web via `react-native-web`
- Windows desktop via Electron

## Features

- Hour-based timeline tracking
- Multi-select time slot assignment
- Farz prayer status tracking
- Optional prayer tracking
- Quran recitation logging
- Fixed study book tracking with hour and minute inputs
- Daily reflection notes
- Daily summary and PDF export
- Offline local persistence with AsyncStorage

## Tech Stack

- Expo
- React Native
- React Native Web
- Expo Router
- Zustand
- AsyncStorage
- Expo Notifications
- Expo Print
- Expo Sharing
- Electron
- Electron Builder

## Project Setup

Install dependencies:

```powershell
npm install
```

Run the app in development:

```powershell
npm start
```

Run the web development server:

```powershell
npm run web
```

## Build Commands

- `npm start` starts the Expo development server
- `npm run web` starts the web development server
- `npm run build:web` exports the web build into `web-build`
- `npm run preview` serves the exported web build locally
- `npm run desktop` opens the exported web build in Electron
- `npm run build:exe` creates Windows desktop build artifacts
- `eas build -p android --profile preview` creates a shareable Android APK in Expo EAS

## Web Build

Export the static web app:

```powershell
npm run build:web
```

Preview it locally:

```powershell
npm run preview
```

Then open:

- `http://localhost:4173`

The `web-build` folder can be uploaded to any static hosting provider.

## Android APK Build

This project is configured for EAS APK output using the `preview` profile.

First-time setup:

```powershell
npm install -g eas-cli
eas login
```

Build the APK:

```powershell
eas build -p android --profile preview
```

Result:

- Expo will generate a downloadable `.apk`
- The APK can be shared directly with friends for manual install

## Windows Desktop Build

Run the app inside Electron:

```powershell
npm run desktop
```

Create installer and portable desktop builds:

```powershell
npm run build:exe
```

Output folder:

- `desktop-build`

Typical output files:

- `Daily Life & Ibadah Tracker-1.0.0-Setup.exe`
- `Daily Life & Ibadah Tracker-1.0.0-Portable.exe`

## Data Storage

The app stores data locally using AsyncStorage.

- Android stores data on-device
- Web stores data in browser storage
- Electron stores data in desktop web storage

No backend is required.

## Notifications

- Notifications are intended for mobile use
- Web notifications are disabled
- Expo Go has platform limitations for some notification features

## App Structure

- `app/` routes and screens
- `components/` reusable UI
- `store/` Zustand state management
- `lib/` app utilities
- `utils/` shared helper exports
- `electron/` desktop wrapper
- `assets/` icons, banner, splash assets

## Notes

- The app is designed to work fully offline
- PDF export is available from the Summary page
- For the best Windows installer branding later, replace `assets/icon.png` with a dedicated `.ico`
