# Virtual Science Lab

## Project Description

Virtual Science Lab is a software-only, browser-based educational project being built phase by phase. Its intended experience lets students explore a 3D science laboratory, interact with equipment, perform experiments, take quizzes, and track learning progress. It runs on a normal laptop or desktop using keyboard and mouse; no physical hardware is required.

The current application includes a responsive frontend, interactive laboratory experiments, a frontend quiz system, and an Express API connected to MongoDB through Mongoose. Authentication uses JWT sessions with bcrypt-hashed passwords, and student progress is persisted per account.

## Project Goal

Make scientific concepts easier to understand through practical, interactive simulations. Keep the project understandable, maintainable, and suitable for a college demonstration, engineering viva, and final presentation. Desktop functionality remains the default; optional VR shares the laboratory scene.

## Features

- [x] JavaScript React/Vite project foundation and routing
- [x] Landing page
- [x] Shared responsive navbar, footer, and reusable UI components
- [x] Login and Register UI with local validation
- [x] Student dashboard UI with explicitly labeled sample data
- [ ] 3D laboratory in the current UI (removed after testing by product direction)
- [ ] Player movement in the current UI (retained only in archived scene code)
- [ ] Interactive 3D objects in the current UI (retained only in archived scene code)
- [x] Authentication
- [x] Student dashboard connected to real student data
- [x] Simple Pendulum
- [x] Ohm's Law
- [x] Refraction
- [x] Titration
- [x] Quiz system
- [x] Progress tracking
- [x] Admin dashboard
- [ ] Optional WebXR/VR in the current UI (integration retained but inactive without the room)
- [x] 2D experiment activity hub with direct start buttons
- [x] Application-wide testing and bug-fixing pass
- [ ] Physical headset validation and VR comfort/performance checks

## Technology Stack

Installed:

- React 19 and React DOM
- Vite 8 and the React Vite plugin
- React Router 7
- JavaScript and plain CSS
- npm with package-lock.json for reproducible dependency resolution
- Express, CORS, and dotenv for the REST API
- Mongoose for MongoDB connection handling and models
- bcrypt and jsonwebtoken for password hashing and JWT authentication
- Three.js 0.185, React Three Fiber 9, and Drei 10 for 3D
- @react-three/xr 6.6.30 for optional immersive VR

Application code uses JavaScript and React state; XR session state is managed through the XR library’s store.

Native mobile foundation:

- React Native 0.86.3
- Expo SDK 57
- React 19.2.3
- JavaScript and native `StyleSheet` components

## Architecture

Planned data flow:

```text
React frontend → REST API (Node.js / Express) → MongoDB (Mongoose)
```

React Router renders pages inside a shared layout; the account pages share a form and layout, and the landing/dashboard pages reuse experiment cards and native modal dialogs. The Express API handles JWT authentication, bcrypt password hashing, protected user access, health, MongoDB-backed experiment metadata, and per-user progress. Backend secrets must stay on the server.

The eventual student journey is Login → Dashboard → Virtual Laboratory → Select Experiment → Interactive 3D Experiment → Result → Quiz → Score → Progress.

## Folder Structure

```text
Virtual Science Lab/
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── README.md
├── tests/
│   ├── api.integration.test.js
│   └── experiment-calculations.test.js
├── vite.config.js
├── layouts/
│   ├── AccountLayout.jsx
│   └── AppLayout.jsx
├── public/
│   ├── favicon.png
│   └── xr-profiles/
│       ├── profilesList.json
│       └── generic-trigger/profile.json
├── server/
│   ├── .env.example
│   ├── .gitignore
│   ├── app.js
│   ├── seed.js
│   ├── server.js
│   ├── config/
│   │   ├── database.js
│   │   └── env.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── experimentController.js
│   │   ├── healthController.js
│   │   ├── notImplementedController.js
│   │   ├── progressController.js
│   │   ├── protectedController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── Experiment.js
│   │   ├── Progress.js
│   │   └── User.js
│   ├── scripts/
│   │   ├── checkDatabase.js
│   │   └── readExperiments.js
│   └── routes/
│       ├── adminRoutes.js
│       ├── authRoutes.js
│       ├── experimentRoutes.js
│       ├── healthRoutes.js
│       ├── index.js
│       ├── progressRoutes.js
│       ├── quizRoutes.js
│       └── userRoutes.js
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── components/
    │   ├── AccountForm.jsx
    │   ├── Brand.jsx
    │   ├── ExperimentCard.jsx
    │   ├── ExperimentDialog.jsx
    │   ├── ElectronicsBenchSimulation.jsx
    │   ├── EngineeringProjectSimulation.jsx
    │   ├── PracticalSimulation.jsx
    │   ├── Footer.jsx
    │   ├── Navbar.jsx
    │   ├── SectionHeading.jsx
    │   ├── PendulumSimulation.jsx
    │   ├── OhmsLawSimulation.jsx
    │   ├── RefractionSimulation.jsx
    │   ├── TitrationSimulation.jsx
    │   ├── ExperimentWorkspace.jsx
    │   ├── QuizQuestionCard.jsx
    │   ├── QuizResult.jsx
    │   ├── QuizLaunchButton.jsx
    │   ├── QuizWorkspace.jsx
    │   ├── VirtualLabScene.jsx
    │   ├── WebXRControls.jsx
    │   ├── LabXRController.jsx
    │   ├── VRInspectionPanel.jsx
    │   ├── AdminRoute.jsx
    │   ├── EquipmentInteractionPanel.jsx
    │   └── ProtectedRoute.jsx
    ├── lib/
    │   ├── api.js
    │   ├── authStorage.js
    │   └── xr.js
    ├── experiments/
    │   ├── ohmsLaw.js
    │   ├── refraction.js
    │   ├── simplePendulum.js
    │   └── titration.js
    ├── data/
    │   ├── activityCatalog.js
    │   ├── engineeringProjects.js
    │   ├── experiments.js
    │   ├── labEquipment.js
    │   └── quizQuestions.js
    ├── layouts/
    │   └── AppLayout.jsx
    ├── pages/
    │   ├── AdminPage.jsx
    │   ├── DashboardPage.jsx
    │   ├── ElectronicsBenchPage.jsx
    │   ├── ElectronicsProjectPage.jsx
    │   ├── EngineeringProjectPage.jsx
    │   ├── LandingPage.jsx
    │   ├── LoginPage.jsx
    │   ├── NotFoundPage.jsx
    │   ├── RegisterPage.jsx
    │   ├── SciencePracticalPage.jsx
    │   ├── OhmsLawPage.jsx
    │   ├── RefractionPage.jsx
    │   ├── SimplePendulumPage.jsx
    │   ├── TitrationPage.jsx
    │   ├── QuizPage.jsx
    │   └── VirtualLabPage.jsx
    └── styles/
        └── global.css
```

The active routes import the root layouts/ files; the existing src/layouts/AppLayout.jsx copy was preserved. Existing src/assets/animations/ work is also preserved.

Git is initialized locally. node_modules/ and dist/ are generated and ignored. Additional frontend folders and server/ will be created only when needed.

## Development Progress

| Phase | Description         | Status      |
| ----- | ------------------- | ----------- |
| 1     | Project Setup       | Completed   |
| 2     | UI Foundation       | Completed   |
| 3     | 3D Laboratory       | Not Started |
| 4     | Player Movement     | Not Started |
| 5     | Interactive Objects | Not Started |
| 6     | Simple Pendulum     | Completed   |
| 7     | Other Experiments   | Completed   |
| 8     | Quiz System         | Completed   |
| 9     | Backend             | Completed   |
| 10    | MongoDB             | Completed   |
| 11    | Authentication      | Completed   |
| 12    | Progress Tracking   | Completed   |
| 13    | Admin Dashboard     | Completed   |
| 14    | WebXR               | Not Started |
| 15    | Testing             | Completed   |
| 16    | Deployment          | Not Started |

## Current Phase

CURRENT PHASE: 15

Phase 15 is complete. The current activity hub, simulations, quiz flow, API, authentication, authorization, MongoDB persistence, security configuration, and production build were rechecked on 2026-09-13. The earlier room and WebXR implementation remains in source history but is not exposed in the current product, following the decision to remove the 3D room. Phase 16 deployment has not started.

## Completed Work

Phase 1:

- Inspected the originally empty workspace and initialized local Git.
- Set up React, Vite, JavaScript, React Router, environment examples, and ignore rules.
- Verified compilation, development serving, route rendering, and ignored files.

Phase 2:

- Reinspected and preserved the existing tooling, dependencies, and routing foundation.
- Replaced FoundationPage with the complete landing page: Hero, About, Features, Subjects, Featured Experiments, How It Works, Benefits, Call to Action, and Footer.
- Added a shared responsive navbar, mobile menu, skip link, page titles, and cross-page section navigation.
- Added reusable brand, section heading, experiment card/dialog, account form, and layout components.
- Added Physics/Chemistry filtering and informational experiment overviews. The pendulum hero illustration is static CSS, not a 3D scene or simulation.
- Added Login/Register UI with required-field, email, password-length, password-confirmation, and blank-name validation. Valid submissions clear the form and explicitly state that nothing was sent or saved. Admin is displayed as an unavailable invitation-only option.
- Added the public `/dashboard` preview with a welcome message, planned experiment count, sample completion/quiz statistics, progress bars, recent activity, recommendations, and a Continue Learning button opening an overview.
- Added the responsive green/cream theme and local favicon; no external images, fonts, or new runtime dependencies.
- Retained the not-found route and removed the obsolete foundation placeholder.

Phase 2 validation performed on 2026-09-08:

- `npm run build`: passed (39 modules; JavaScript approximately 80 kB gzip, CSS approximately 5 kB gzip).
- Development server and local HTTP serving: passed at http://127.0.0.1:5174/.
- Headless Chrome browser checks passed for all five routes: `/`, `/login`, `/register`, `/dashboard`, and an unknown route.
- No page-wide horizontal overflow at 375, 768, and 1440 px widths. The recent-activity table scrolls within its container on small screens.
- Subject filtering, experiment dialog opening/closing, Escape dismissal, mobile-menu navigation, and cross-page section anchors passed.
- Login required fields and invalid-email checks passed. Register mismatch, whitespace-only name, disabled admin option, valid feedback, and clearing password inputs passed.
- Dashboard Continue Learning opened the planned experiment overview successfully.
- Browser requests confirmed no non-GET requests during interaction tests. No console or runtime errors remained after adding the missing favicon.
- Desktop landing/dashboard screenshots were visually inspected; responsive behavior was checked by browser assertions.
- `git diff --check`: passed. All project files are still uncommitted; no remote has been added.

Phase 3 validation performed on 2026-09-08:

- `npm install --no-fund --no-audit`: completed successfully.
- `npm run build`: passed, producing the production bundle without runtime compilation errors.
- The app was started with Vite and verified in a browser at `/virtual-lab`.
- The lab began as a lightweight procedural room and now renders as an open circular discovery platform with illuminated equipment stations, a central science sculpture, lighting, and desktop movement.
- Desktop browser rendering and route access were confirmed visually; the scene loads without a blank or broken canvas.

Phase 4 validation performed on 2026-09-08:

- `npm run build`: passed after the movement and boundary logic updates.
- The app was started and checked in a browser at `/virtual-lab`.
- Forward, backward, left, and right movements were tested with keyboard input and produced position changes.
- Mouse drag camera rotation updated the yaw and pitch values without leaving the scene.
- Position values remained clipped inside the laboratory boundaries and reset with the `R` key when needed.
- The deprecated shadow warning was removed by switching the renderer to a supported shadow map type.

Phase 5 validation performed on 2026-09-08:

- `npm run build`: passed after adding reusable object interaction behavior.
- The lab includes interactive Beaker, Flask, Test Tube, Bunsen Burner, Measuring Cylinder, Pendulum, Voltmeter, Resistor, and Prism objects.
- Pointing at or clicking an object selects it, adds a visible highlight, and updates the reusable interaction panel with its name and short description.
- The panel includes a clear-selection control and a disabled placeholder for future experiment controls; no complete experiment behavior was added.

Phase 6 validation performed on 2026-09-08:

- `npm run build`: passed after adding the Simple Pendulum workspace and 3D simulation.
- The pure calculation uses `T = 2π√(L/g)` with `g = 9.81 m/s²`.
- The workspace includes title, objective, theory, equipment, procedure, 3D simulation, controls, live values, and result sections.
- Length, mass, and initial angle controls update the live values and theoretical time period.
- Start, Pause, and Reset control the visible pendulum motion and elapsed simulation time.
- After three simulated theoretical cycles, the workspace shows `Experiment Completed` and enables `Take Quiz` without implementing quiz backend behavior.

Phase 7 validation performed on 2026-09-08:

- `npm run build`: passed after adding the shared experiment workspace and three interactive simulations.
- Ohm's Law at 12 V and 6 Ω displayed 2.00 A and updated the animated circuit.
- Refraction at 60° displayed a changed refracted angle of 35.3° and updated the ray simulation.
- Titration at 25 mL displayed pH 7.00, endpoint status, and the endpoint indicator color.
- Pure assertions passed for Ohm's Law, Snell's law, and titration pH/color behavior.
- All three routes rendered a Canvas simulation and their controls updated live values in the browser.

Phase 8 validation performed on 2026-09-08:

- `npm run build`: passed after adding the reusable quiz system.
- Four frontend question banks were added, one for each experiment.
- Question navigation and answer selection work across all quiz routes.
- Empty submission is rejected with an answer-all-questions message.
- Correct answers produced 4/4 and 100% Passed; incorrect answers produced 0/4 and 0% failure.
- Retry clears the previous answers and returns to question 1.
- No MongoDB, persistence, or quiz backend was added.

Phase 9 validation performed on 2026-09-08:

- `npm install express dotenv cors`: completed successfully with no reported vulnerabilities.
- `npm run server` started the API independently; port 5050 was used for validation because macOS AirTunes occupied port 5000.
- `GET /api/health`: returned 200 with service status and environment data.
- `GET /api/experiments`: returned the four frontend experiment records.
- `GET /api/experiments/pendulum`: returned the requested experiment detail.
- Missing experiments returned 404 through centralized error handling.
- Auth, quiz, progress, and user routes exist and return explicit 501 placeholders until implemented in their own phases.
- No real secrets were added; server configuration is documented in `server/.env.example` and ignored through `server/.gitignore`.

Phase 10 validation performed on 2026-09-08:

- `npm install mongoose`: completed successfully with no reported vulnerabilities.
- `npm run db:check`: connected to MongoDB successfully.
- `npm run db:seed`: inserted the four initial experiment documents and embedded quiz questions.
- `npm run db:read-experiments`: read all four seeded experiment documents from MongoDB.
- The live API health response reported `database: connected`.
- `GET /api/experiments` returned four MongoDB documents, and the Ohm's Law document returned four embedded quiz questions.
- Connection errors fail API startup clearly, and shutdown handlers close the HTTP server and MongoDB connection.

Phase 11 validation performed on 2026-09-08:

- `npm install bcrypt jsonwebtoken`: completed successfully with no reported vulnerabilities.
- Registration returned 201, rejected invalid input with 400, and rejected duplicate email with 409.
- Login returned a JWT for valid credentials and 401 for invalid credentials.
- Password storage was verified as a bcrypt hash; plaintext passwords were not stored.
- Protected `/api/auth/me` accepted a valid token and rejected missing, invalid, and expired tokens with 401.
- Student access to the admin-only users route returned 403.
- Logout returned success and the frontend removed the client token.
- Browser flow passed: Register → Login → protected Dashboard → Logout.
- Visiting `/dashboard` without a token redirected to `/login`.

Phase 12 validation performed on 2026-09-08:

- Progress submissions require JWT authentication and validate the experiment and score.
- Quiz submissions save completion status, quiz score, attempt count, last attempt time, and completion date in MongoDB.
- The protected dashboard reads completed experiments, total experiments, average score, overall percentage, and recent activity from MongoDB.
- Two authenticated users were tested with separate experiments and scores; their summaries remained isolated.
- A user with two submissions for one experiment retained `attempts: 2` and the latest score.
- Browser validation passed: quiz submit showed `Progress saved to your account`, and the dashboard displayed live saved values and recent activity.

Phase 13 validation performed on 2026-09-08:

- Added role-protected admin endpoints for experiment CRUD: `GET`, `POST`, `PATCH`, and `DELETE /api/admin/experiments`.
- Added admin reports for students, progress, and quiz performance.
- Student access to admin endpoints returned 403.
- Admin CRUD, report retrieval, and deletion cleanup were tested with temporary admin and student accounts.
- Added the protected `/admin` teacher dashboard with experiment form editing, delete actions, student list, progress report, and quiz performance report.
- Admin navigation is shown only to authenticated admin users.

Phase 14 implementation and validation performed on 2026-09-09:

- Inspected the current workspace, including the existing lab, movement, equipment interactions, and initial XR scaffolding. Preserved unrelated changes in ExperimentCard, animation assets, and dependency files.
- Configured optional XR without automatic emulation, automatic session entry, or AR-specific feature requests.
- Added support detection, secure-context guidance, entry/exit feedback, duplicate-request prevention, and session cleanup when leaving the lab. Entry waits for the Canvas to initialize.
- Added a floor-level XROrigin at a stationary lab starting position. Headset pose drives the VR camera; desktop movement/input pauses during VR and resumes afterward.
- Added lightweight procedural controllers with trigger-driven ray selection and local generic controller profiles. No controller model, font, or profile CDN is needed.
- Shared equipment selection/highlights between mouse and VR rays. The in-world panel shows selected equipment descriptions and controller-selectable Clear selection / Exit VR buttons.
- Corrected the existing forward movement sign, reset held inputs on focus/session changes, capped movement delta after stalls, and stopped publishing unchanged camera values each frame. Contact shadows are baked for the static platform.
- `npm run build`: passed. The existing large-chunk warning remains; the main bundle is approximately 479 kB gzip after the existing Lottie animation dependency was included. XR’s optional emulator chunks are emitted by the library but were not requested in the tested desktop runtime.
- Desktop Chrome passed WebGL rendering, forward movement, mouse-drag look, reset, and selecting the Prism.
- Production preview at http://127.0.0.1:4184/virtual-lab passed desktop rendering/input, layout checks at 375/768/1440 px, and local profile loading. No console/runtime errors, emulator downloads, or remote controller CDN requests were observed.
- Missing WebXR, rejected support detection, and denied session permission were tested with controlled browser API stubs; each retained desktop access and displayed feedback.
- Native browser check reported `immersive-vr: false`; no real headset session was available.
- An isolated IWER Meta Quest 3 emulation passed XR entry, two tracked controller inputs, floor-level origin, suspension of desktop movement, trigger-based Prism selection, and the in-world Clear and Exit controls.
- Exiting the emulated session restored desktop camera movement. Leaving the lab route ended the active session. No XR JavaScript runtime errors or failed controller-asset requests were observed.
- Emulation was injected only by the temporary test runner; it is disabled in the application. These tests do not establish physical headset comfort, stereo quality, or hardware frame rates.

The integrated browser had no available connection, so tests used a temporary Playwright installation outside the project and the installed Chrome browser. Prettier was also run temporarily to format source files. Neither tool was added to package.json. Cross-browser testing and a committed end-to-end test suite remain future work.

Phase 15 implementation and validation performed on 2026-09-10:

- Added repeatable Node test commands for the four experiment calculations and the database-backed REST API.
- Fixed malformed JSON requests incorrectly becoming HTTP 500 responses; Express parser errors now retain their 400 status.
- Fixed admin `PATCH /api/admin/experiments/:id` so valid partial updates work and empty updates return 400.
- Replaced duplicated experiment-card animation files with lightweight inline SVG illustrations for the pendulum, electrical circuit, prism, and titration apparatus. The unused Lottie dependency was removed.
- Added route-level lazy loading with a visible loading state. The initial production JavaScript entry is approximately 239 kB (77 kB gzip); 3D, XR, experiment, and page code loads on demand.
- `npm run test`: passed 10 tests. Four pure calculation tests cover pendulum, Ohm's Law, refraction, and titration. Six integration groups cover API health, MongoDB experiment reads, input validation, malformed JSON, bcrypt hashes, JWT authentication, role authorization, user-specific progress, attempt updates, admin CRUD/reports, and controlled 404/501 errors.
- `npm run build`: passed. Vite still reports large on-demand chunks from React Three Fiber and optional XR emulator environments. The previous third-party Lottie `eval` warning was removed with the unused dependency.
- Headless desktop Chrome passed 23 checks: landing navigation/footer, register validation and account creation, failed/successful login, protected dashboard data, progress loading/error states, all experiment routes and canvases, live Ohm/refraction/titration controls, pendulum start/pause, incomplete and completed quiz submission, persisted score feedback, 3D WebGL rendering, forward movement, reset, and Prism selection.
- Responsive checks at 390 × 844 passed for the landing, account, protected route, and experiment layouts without page-wide horizontal overflow.
- The four unique experiment-card illustrations were visually inspected and passed automated desktop/mobile rendering and overflow checks after the card-art correction.
- The landing-page hero pendulum now swings from its pivot with CSS animation; a browser check confirmed movement and automatic disabling when reduced motion is requested.
- Redesigned the procedural laboratory with a clear central aisle, tiled floor, modern teal workstations, windows, ceiling lights, wall accents, improved lighting, and an eye-level starting view while preserving desktop/VR controls and equipment interaction.
- Experiment overview dialogs now link directly to the matching interactive workspace through a working **Perform activity** button; the outdated planned-experiment message was removed.
- Replaced the 3D laboratory route with a clean 2D Experiment Activity Hub at `/virtual-lab`, because the current product direction does not use a 3D room. Existing experiment workspaces remain available through direct activity buttons.
- Final browser verification passed after the open-platform redesign, including activity navigation, WebGL rendering, and direct Bunsen burner station selection.
- Added in-scene station name labels and direct click-to-start behavior for Pendulum, Ohm's Law, Refraction, and Titration; supporting equipment remains inspectable.
- Replaced the user-facing `/virtual-lab` 3D scene with a responsive 2D Experiment Activity Hub. It presents all four experiment names, objectives, and direct start buttons without loading a 3D canvas.
- Polished the Activity Hub with numbered experiment cards, clear ready-to-start status cues, subject-specific colors, direct action buttons, and responsive two-column/mobile layouts.
- Added five Physics practicals (Projectile Motion, Hooke’s Law, Convex Lens, Wave on a String, Specific Heat Capacity), five Chemistry practicals (Boyle’s Law, Rate of Reaction, Electrolysis, Filtration, pH Indicator Test), and five Electronics breadboard projects (LED Blinker, Automatic Night Light, Buzzer Alarm, Mini Traffic Light, Temperature Indicator).
- New practicals provide adjustable live controls and calculated observations. Breadboard projects use selectable component trays, a visual breadboard, and a circuit-ready state when all required components are chosen.
- Added dedicated responsive simulations for every new practical: trajectory, spring extension, lens rays, wave, heat transfer, gas compression, reaction bubbles, electrolysis gases, filtration, and pH indicator color. Browser checks confirmed control-driven visual changes and completed breadboard placement.
- Upgraded the breadboard projects from text tokens to detailed electronic components, dense terminal rows, dual power rails, component leads, coloured jumper wiring, and powered output feedback. A completed LED Blinker board was visually verified in the browser.
- Electronics projects now include an assembly-to-run flow: virtual power switching, sensor input controls for light and temperature circuits, an alarm button, and a sequenced traffic-light output.
- Breadboard jumper paths are now circuit-specific, showing each project’s power, ground, timing, sensor, and output signal routes instead of one shared decorative pattern.
- Improved the Physics and Chemistry practical simulations with animated process cues, apparatus details, measurement indicators, responsive particles and gas collection, and visual states that match their calculated observations.
- Rebuilt Acid-Base Titration as a procedure-based apparatus simulation with a graduated burette, stopcock, individual and continuous drop controls, live meniscus/volume/pH readings, phenolphthalein endpoint colour, and overshoot feedback.
- Completed a full experiment-quality pass: Ohm’s Law now uses a working switch and ammeter circuit, prism refraction uses the correct surface normal, every added practical has its own procedure and reset control, and electronics components use project-specific placements aligned to their wiring paths.
- Added five non-breadboard electronics experiments with dedicated virtual instrument benches: Series & Parallel Resistors, RC Capacitor Charging, Diode I–V Characteristics, Digital Logic Gate Trainer, and Transistor as a Switch.
- Reworked all five instrument-bench experiments with continuous circuit wiring, connected meter terminals, component-style resistor bodies, a separated RC response graph, a live diode operating point, correct AND/OR/XOR/NAND symbols, properly routed transistor collector/emitter paths, and a multi-trial readings recorder.
- `.env`, `server/.env`, `node_modules`, and `dist` are ignored. A source scan found no hard-coded JWT, MongoDB, password, or private-key values. Public registration remained student-only, password hashes were not returned by API responses, and test records were removed from MongoDB.

Manual UI verification:

1. Open `/` and use the subject filters; open an experiment overview and close it with Escape.
2. Open `/register`; test empty fields, a malformed email, fewer than eight password characters, and mismatched passwords. A valid submission creates a student account and links to Login.
3. Open `/login`; verify invalid credentials show an error and valid credentials open the protected dashboard.
4. Open `/dashboard`; confirm the signed-in user, persisted overall progress, recent activity, and direct Continue Experiment action.
5. At mobile width, open Menu and navigate to Dashboard. Follow Features back to the landing section.
6. Open an unknown address and use Return home.

## Next Steps

Phase 15 stops here. Phase 16 is deployment and final presentation polish; start it only after instruction. Before presenting VR on hardware, complete the headset checklist below.

### React Native companion app

A separate Expo application now lives in `mobile/`. It renders the complete responsive Virtual Science Lab inside a native shell, so the app and website use the same pages, experiments, simulations, quizzes, progress, and administration features. Run the website with `npm run dev:network`, then run Expo with `npm run mobile:start`. See `mobile/README.md` for local-network and production URL configuration.

The locally compiled Android demonstration package is available as `Virtual-Science-Lab.apk`. It targets Android SDK 36, supports Android 7.0 and newer, and is debug-signed for direct installation outside the Play Store.

The public frontend is deployed through GitHub Pages at `https://omkarprajapati0.github.io/virtual-science/`. The Android app uses this HTTPS address, so it no longer depends on the development computer or local Wi-Fi. Pushes to `main` redeploy through `.github/workflows/deploy-pages.yml`.

Detailed audit performed on 2026-09-13:

- Full MongoDB-backed test suite passed all 17 tests, including authentication, authorization, validation, progress isolation, admin operations, and controlled API errors.
- Production build and all simulation calculation tests passed.
- Verified 44 unique activities with complete titles, descriptions, objectives, routes, and no duplicate IDs.
- Removed outdated “planned,” “preview,” and phase labels from live product screens.
- Corrected dashboard progress so completed work is not incorrectly assigned entirely to Physics.
- Added all seven departments to the landing page and linked each card to its pre-filtered activity catalog.
- Aligned feature and phase tracking with the current decision to use the activity hub without a 3D room.

## Archived Optional VR Implementation

The current `/virtual-lab` route is the 2D activity hub and does not expose the earlier room or VR controls. The following checklist applies only if the archived scene is restored in a future phase.

1. Restore a route that renders `VirtualLabScene` and its XR controls.
2. On desktop, use W/A/S/D or arrow keys to move, drag to look, R to reset, and point/click to inspect equipment. Click the scene to return keyboard focus after using a button.
3. On a WebXR-capable browser with a connected VR headset, open the app through **HTTPS**, or **localhost** when the browser is running on the development computer. A headset accessing an ordinary HTTP LAN-IP URL is not a secure context. This phase does not deploy the project or set up TLS.
4. When support is detected and the renderer is ready, click **Enter VR** and approve the browser’s request.
5. Turn your head to look around. Aim a controller ray at equipment and press/release the trigger to select it. The selected description appears in the 3D panel near the starting area.
6. Use the in-world **Clear selection** and **Exit VR** buttons with the controller. The headset system menu can also end the session. On the desktop display, the entry button becomes **Exit VR** while active.
7. Return to desktop for experiment workspaces, quizzes, and account features. This phase provides VR laboratory inspection, not full VR experiment manipulation, teleportation, or hand tracking.

Physical headset checklist (not yet verified):

- [ ] Enter VR on the target headset over a secure origin.
- [ ] Confirm correct floor/eye height and comfortable stereo rendering.
- [ ] Inspect equipment with both controllers and read the in-world description.
- [ ] Clear selection and exit with the in-world controls.
- [ ] End the session from the headset menu and confirm desktop controls return.
- [ ] Check disconnection/reconnection behavior, frame rate, and comfort during a normal demonstration.

The integration follows the library’s [XR store configuration](https://pmndrs.github.io/xr/docs/tutorials/store) and [pointer interaction model](https://pmndrs.github.io/xr/docs/tutorials/interactions). Local generic profile metadata supports trigger events; the controller body is procedural rather than a device-specific model.

## How to Run

Prerequisites: Node.js 22.12+ (a supported LTS release is recommended), npm, and a running MongoDB instance for the API. No VR headset or physical equipment is needed for desktop mode. A headset is optional for immersive VR.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173.

Production build and local preview:

```bash
npm run build
npm run preview
```

Run the automated checks:

```bash
npm test
npm run test:logic
npm run test:api
```

`test:api` requires the configured local MongoDB instance. It creates uniquely named temporary records and removes them after the run.

For a clean dependency install from the lockfile, use `npm ci`. Copy `server/.env.example` to `server/.env`, set `MONGO_URI` and `JWT_SECRET`, seed with `npm run db:seed`, then run the API with `npm run server` or `npm run server:dev`. Use `npm run db:check` and `npm run db:read-experiments` to verify persistence. Stop a running server with Ctrl+C. The backend defaults to port 5000 and can be changed with `PORT`.

## Environment Variables

The current frontend runs without an .env file. To prepare optional local frontend configuration:

```bash
cp .env.example .env
```

| Variable          | Purpose             | Required now? |
| ----------------- | ------------------- | ------------- |
| VITE_API_BASE_URL | Public API base URL | No            |

All VITE\_ values are public browser configuration. Never put private keys, database URIs, or JWT secrets in them.

Server-only authentication and database configuration:

```dotenv
MONGO_URI=
JWT_SECRET=
JWT_EXPIRES_IN=1h
PORT=5000
```

Server-only configuration is documented in `server/.env.example`; copy it to `server/.env` for local backend work. Never commit actual secrets. Passwords will be hashed with bcrypt; public registration must not allow users to grant themselves admin privileges.

## Known Issues

- Physical VR hardware was unavailable. Emulated session/controller checks passed, but real headset rendering, comfort, and performance are unverified.
- Vite reports large on-demand chunks from React Three Fiber and optional XR emulator dependencies. Route-level lazy loading keeps these out of the initial entry. Automatic emulation is disabled, and emulator/remote-profile downloads were absent in the tested desktop flow.
- The current React Three Fiber development build logs a Three.js `Clock` deprecation warning from dependency code. It did not affect WebGL rendering, controls, or the production build during Phase 15.
- VR uses a fixed starting location, headset tracking, controller-ray inspection, and an in-world information panel. Smooth/teleport locomotion, hand tracking, grabbing, and immersive experiment workspaces are outside this phase.

- No known build, route, calculation, authentication, or API errors in the 2026-09-13 audit.
- Dashboard experiment recommendations remain illustrative; progress metrics and recent activity are persisted per authenticated user.
- Quiz questions and scoring run in the frontend; authenticated quiz scores, completion, and attempt counts are persisted through the progress API. Individual selected answers are not stored after refresh.
- Quiz attempt authoring and broader admin-management API workflows remain intentionally limited to their current phase scope.
- Responsive and interaction tests used Chrome; Safari/Firefox and a full accessibility audit remain pending.
- This execution environment requires elevated tool access for local browser processes and development-port binding; normal local startup uses the npm commands above.

## Future Improvements

- Quizzes and persistent progress for the newer department activities.
- Broader teacher/admin authoring fields and reporting filters.
- Physical-headset validation and optional VR locomotion / experiment controls after the current integration is stable.
- Optional AI learning assistant after the core project is stable.
- Performance, accessibility, and broader browser compatibility checks as functionality grows.

## Latest Activity Expansion

Added twenty interactive engineering projects beyond the existing science and electronics catalog, with five activities in each department:

- Telecommunication: AM Modulation, Wireless Link Budget, FM Modulation, Sampling Theorem, and Antenna Radiation Pattern.
- Mechanical: Gear Train, Hydraulic Lift, Spring–Mass Oscillator, Four-Stroke Engine Cycle, and Heat Exchanger Performance.
- Computer Science: Binary Search, CPU Scheduling, Sorting Algorithms, Page Replacement, and Network Routing.
- Civil Engineering: Cantilever Beam Deflection, Water Tank Discharge, Truss Force Analysis, Concrete Mix Design, and Levelling Survey.

Each project includes guided procedure, adjustable controls, an animated or responsive model, calculated observations, reset controls, and a four-entry lab record. Open **Virtual Lab** and filter by department to launch a project.

The twelve most recently added simulations were upgraded on 2026-09-13. Their visuals now use the actual control values: FM carrier density and bandwidth, sampled signal points and aliasing state, antenna receiver angle, spring frequency, animated engine piston/crank motion, heat-exchanger outlet temperatures, algorithm-specific sorting motion, FIFO frame contents, selected packet route, truss geometry, concrete water–cement state, and survey sight-line elevation. Reduced-motion preferences disable continuous animations.


Enjoy this Open-Source project
