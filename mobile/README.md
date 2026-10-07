# Virtual Science Lab Mobile

The Expo React Native app presents the complete existing Virtual Science Lab website inside a native application shell. It uses the same landing page, accounts, dashboard, experiment catalog, simulations, quizzes, progress, admin tools, and responsive design instead of maintaining a reduced duplicate implementation.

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

The current testing build is `Virtual-Science-Lab-1.1.0-testing.apk` at the repository root. See [Android installation notes](../docs/ANDROID-INSTALL.md). It uses the combined local website/API at port 5056 and requires the phone and computer on the same Wi-Fi. Start `npm run start:local` at the root before opening it. The older `Virtual-Science-Lab.apk` is retained for reference.

## Student learning update

See [learning documentation](../docs/LEARNING.md) for the 33 syllabus practicals, assessments, reports, database behavior and deployment steps. The 1.1.0 testing APK includes the native PDF download/share bridge.
