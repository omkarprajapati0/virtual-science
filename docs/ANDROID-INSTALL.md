# Updated Android testing build

**File:** `Virtual-Science-Lab-1.1.0-testing.apk` (version 1.1.0, code 3)

This APK contains the updated native shell and PDF sharing bridge. It opens the updated app at `http://192.168.0.100:5056/`. The app and login/quiz API are served together from this computer.

## Install and use

1. Keep this computer and your Android phone on the same Wi-Fi. Keep MongoDB running.
2. In the project folder, run `npm run start:local`. This builds the web app and starts the combined website/API on port 5056. A random local session secret is saved privately under `server/.local/` so restarting does not invalidate all logins.
3. Transfer the APK to your phone and open it. Android may ask you to allow installation from the app used to open the file.
4. Open Virtual Science Lab. Create an account if needed, then log in and take a quiz.

The local server is already running at the time this build was delivered. If the computer's Wi-Fi address changes, this particular testing APK must be rebuilt with the new address. Your computer must stay on and connected while using it.

The APK is signed with the development certificate for direct testing, not for Play Store distribution. Its signature was verified. A physical-device installation/share-sheet check has not been performed.

## Fixes included

- Temporary server/network failures no longer erase login sessions.
- Invalid/expired sessions redirect to login and preserve the intended destination.
- Science quizzes use implemented, authenticated APIs and server-calculated marks.
- Repeated submit/retry requests do not create duplicate attempts.
- Quiz answers and submission IDs resume after navigation or reauthentication in the same browser session.
- Late responses cannot overwrite another quiz after navigating between subjects.
- Startup adds missing science quizzes without deleting existing experiment IDs or progress.

## Hosted release

For an app that works anywhere, deploy the combined web/API server with MongoDB and HTTPS. A `Dockerfile` is included; alternatively run `npm ci`, `npm run build`, and `npm start` on a Node 22+ host. Supply server-side `MONGO_URI`, `JWT_SECRET`, `PORT`, and any cross-origin `CORS_ORIGIN` configuration.

For this combined deployment, the web build uses `/api` by default, so the frontend and backend share an origin. Set the native build's `EXPO_PUBLIC_WEB_APP_URL` to the deployed HTTPS address and build a new APK with a release signing key. The GitHub Pages-only site cannot run the Express/MongoDB login API.

No hosted backend has been provisioned or published. Hosting access and a database connection are still required for the anywhere-accessible release.
