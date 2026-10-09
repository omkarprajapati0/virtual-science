# LabVerse Mobile

The Expo React Native app presents the complete existing LabVerse website inside a native application shell. It uses the same landing page, accounts, dashboard, experiment catalog, simulations, quizzes, progress, admin tools, and responsive design instead of maintaining a reduced duplicate implementation.

## Development

Connect the computer and phone to the same network. In the repository root, start the website:

```bash
npm run dev:network
```

In a second terminal, start Expo:

```bash
npm run mobile:start
```

The native default is the deployed website; set `EXPO_PUBLIC_WEB_APP_URL` to your local Vite network address for development. If the Network address printed by Vite is different, copy `.env.example` to `.env`, set `EXPO_PUBLIC_WEB_APP_URL` to that address, and restart Expo.

## Production

Deploy the website over HTTPS and configure its address before producing the native build:

```dotenv
EXPO_PUBLIC_WEB_APP_URL=https://your-virtual-lab.example.com
```

The native shell includes a branded loading state, connection-error recovery, Android hardware-back navigation, local-storage support, JavaScript, inline media, and full-screen responsive rendering.

## Commands

```bash
npm run mobile:start
npm run mobile:android
npm run mobile:ios
npm run mobile:export
```

Create an installable Android APK with Expo Application Services:

```bash
cd mobile
npx eas-cli build --platform android --profile preview
```

The current APK is `LabVerse-1.3.0.apk` at the repository root. See [Android installation notes](../docs/ANDROID-INSTALL.md). It connects to the public HTTPS website and works on any internet connection. The computer does not need to stay on. Older local testing APKs should be replaced.

## Student learning update

See [learning documentation](../docs/LEARNING.md) for the 33 syllabus practicals, assessments, reports, database behavior and deployment steps. The current APK includes native PDF download/sharing and light/dark theme synchronization.
