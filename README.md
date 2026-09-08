# Virtual Science Lab

## Project Description

Virtual Science Lab is a software-only, browser-based educational project being built phase by phase. Its intended experience lets students explore a 3D science laboratory, interact with equipment, perform experiments, take quizzes, and track learning progress. It runs on a normal laptop or desktop using keyboard and mouse; no physical hardware is required.

The current application includes a responsive frontend, interactive laboratory experiments, a frontend quiz system, and an Express API connected to MongoDB through Mongoose. Authentication uses JWT sessions with bcrypt-hashed passwords, and student progress is persisted per account.

## Project Goal

Make scientific concepts easier to understand through practical, interactive simulations. Keep the project understandable, maintainable, and suitable for a college demonstration, engineering viva, and final presentation. Desktop functionality comes first; VR is optional and deferred.

## Features

- [x] JavaScript React/Vite project foundation and routing
- [x] Landing page
- [x] Shared responsive navbar, footer, and reusable UI components
- [x] Login and Register UI with local validation
- [x] Student dashboard UI with explicitly labeled sample data
- [x] 3D laboratory
- [x] Player movement
- [x] Interactive objects
- [x] Authentication
- [x] Student dashboard connected to real student data
- [x] Simple Pendulum
- [x] Ohm's Law
- [x] Refraction
- [x] Titration
- [x] Quiz system
- [x] Progress tracking
- [x] Admin dashboard
- [ ] WebXR/VR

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

Planned, installed only when needed:

- Three.js, React Three Fiber, and @react-three/drei for 3D
- Node.js and Express.js for the REST API
- @react-three/xr for optional later VR

No TypeScript or external state-management library is used.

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
├── vite.config.js
├── public/
│   └── favicon.png
├── server/
│   ├── .env.example
│   ├── .gitignore
│   ├── app.js
│   ├── seed.js
│   ├── server.js
│   ├── config/
│   │   └── env.js
│   ├── controllers/
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── experimentController.js
│   │   ├── healthController.js
│   │   ├── notImplementedController.js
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
    │   ├── EquipmentInteractionPanel.jsx
    │   └── ProtectedRoute.jsx
    ├── lib/
    │   ├── api.js
    │   └── authStorage.js
    ├── experiments/
    │   ├── ohmsLaw.js
    │   ├── refraction.js
    │   ├── simplePendulum.js
    │   └── titration.js
    ├── data/
    │   ├── experiments.js
    │   ├── labEquipment.js
    │   └── quizQuestions.js
    ├── layouts/
    │   ├── AccountLayout.jsx
    │   └── AppLayout.jsx
    ├── pages/
    │   ├── DashboardPage.jsx
    │   ├── LandingPage.jsx
    │   ├── LoginPage.jsx
    │   ├── NotFoundPage.jsx
    │   ├── RegisterPage.jsx
    │   ├── OhmsLawPage.jsx
    │   ├── RefractionPage.jsx
    │   ├── SimplePendulumPage.jsx
    │   ├── TitrationPage.jsx
    │   ├── QuizPage.jsx
    │   └── VirtualLabPage.jsx
    └── styles/
        └── global.css
```

Git is initialized locally. node_modules/ and dist/ are generated and ignored. Additional frontend folders and server/ will be created only when needed.

## Development Progress

| Phase | Description         | Status      |
| ----- | ------------------- | ----------- |
| 1     | Project Setup       | Completed   |
| 2     | UI Foundation       | Completed   |
| 3     | 3D Laboratory       | Completed   |
| 4     | Player Movement     | Completed   |
| 5     | Interactive Objects | Completed   |
| 6     | Simple Pendulum     | Completed   |
| 7     | Other Experiments   | Completed   |
| 8     | Quiz System         | Completed   |
| 9     | Backend             | Completed   |
| 10    | MongoDB             | Completed   |
| 11    | Authentication      | Completed   |
| 12    | Progress Tracking   | Completed   |
| 13    | Admin Dashboard     | Completed   |
| 14    | WebXR               | Not Started |
| 15    | Testing             | Not Started |
| 16    | Deployment          | Not Started |

## Current Phase

CURRENT PHASE: 13

Phases 1 through 13 are completed and verified. Admin users can manage experiments and review students, progress, and quiz performance through a role-protected dashboard, while student access remains denied.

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
- The lab renders a lightweight procedural 3D room with flooring, walls, ceiling, tables, shelves, cabinets, chairs, basic equipment, lighting, and orbit camera movement.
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

The integrated browser had no available connection, so tests used a temporary Playwright installation outside the project and the installed Chrome browser. Prettier was also run temporarily to format source files. Neither tool was added to package.json. Cross-browser testing and a committed end-to-end test suite remain future work.

Manual UI verification:

1. Open `/` and use the subject filters; open an experiment overview and close it with Escape.
2. Open `/register`; test empty fields, a malformed email, fewer than eight password characters, and mismatched passwords. Use sample details only. A valid submission must report that no account was created.
3. Open `/login`; validate required inputs and check that submission explains login is not connected.
4. Open `/dashboard`; confirm the sample-data notice and test the Continue Learning overview.
5. At mobile width, open Menu and navigate to Dashboard. Follow Features back to the landing section.
6. Open an unknown address and use Return home.

## Next Steps

Phase 13 complete:

1. Added role-protected admin experiment CRUD and reporting APIs.
2. Added a simple professional `/admin` teacher dashboard for content and learning reports.
3. Added frontend admin-route protection and conditional admin navigation.
4. Tested unauthorized student access and admin workflows, then stopped after Phase 13 as requested.

VR remains scheduled for its later phase.

## How to Run

Prerequisites: Node.js 22.12+ (a supported LTS release is recommended), npm, and a running MongoDB instance for the API. No VR headset or physical equipment is needed.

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

- No known Phase 2 build, route, or tested browser-interaction errors.
- Dashboard experiment recommendations remain illustrative; progress metrics and recent activity are persisted per authenticated user.
- Quiz questions and scoring are frontend-only; answers and results are not persisted after refresh.
- Quiz attempt authoring and broader admin-management API workflows remain intentionally limited to their current phase scope.
- Responsive tests used Chrome; Safari/Firefox and a full accessibility audit remain pending.
- This execution environment requires elevated tool access for local browser processes and development-port binding; normal local startup uses the npm commands above.

## Future Improvements

- Multiple subjects and additional educational experiments.
- Simple teacher/admin experiment and student-progress management.
- Optional WebXR support using the same laboratory where practical.
- Optional AI learning assistant after the core project is stable.
- Performance, accessibility, and broader browser compatibility checks as functionality grows.
