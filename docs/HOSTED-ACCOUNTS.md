# Phone accounts and shared progress

The website, Express API and MongoDB database must be available to every student. Each student registers a separate account; attempts, topic completion and contacts are already keyed to that student's user ID. Registration now signs the student in immediately.

## Current local access

Run `npm run start:local`, keep MongoDB running, and use the printed Wi-Fi URL on each phone. Everyone must use the same Wi-Fi and the computer must remain awake. Use `Virtual-Science-Lab-1.1.0-testing.apk`, not the older `Virtual-Science-Lab.apk`. The testing APK is tied to the address documented in [Android installation](ANDROID-INSTALL.md).

The Vite proxy and default API port now both use 5056. Port 5000 on this computer returns a different service's response, which caused the JSON-reading error. If an existing environment file overrides the port, set `VITE_API_PROXY_TARGET` to that API's actual address and restart Vite.

## Public access from any network

1. Connect this repository to a Render Blueprint using `render.yaml`. It creates a single web service for the website and API. No service has been created by adding this file.
2. Supply a MongoDB connection string in Render's private `MONGO_URI` environment variable. Use a dedicated application database user and allow the host's outbound addresses in the database network settings. Do not put database credentials in the frontend, APK or GitHub Pages variables.
3. Deploy, check `/api/health` reports a connected database, then open the HTTPS service URL. Register two test accounts on separate devices and confirm each sees only its own progress.
4. Use that HTTPS URL directly on phones. To update the APK, set `EXPO_PUBLIC_WEB_APP_URL` to that same URL at build time and rebuild the Android app. Older APKs do not automatically change their embedded website address.
5. If retaining the GitHub Pages website, set the GitHub repository Actions variable `VITE_API_BASE_URL` to `https://YOUR_SERVICE/api`, then run the Pages workflow. The workflow now fails rather than publishing account screens without a backend. The Render template permits the existing Pages origin through CORS.

The initial template uses a free web-service plan. Check current hosting limits before choosing it for regular student use; free services may sleep while idle. Existing local student records are not automatically transferred to a hosted MongoDB database.

References: [Render Express deployment](https://render.com/docs/deploy-node-express-app), [Render Blueprint configuration](https://render.com/docs/blueprint-spec), [GitHub Pages static hosting](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).
