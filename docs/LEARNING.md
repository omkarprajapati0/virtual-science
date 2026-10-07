# Student learning and mobile experience

The shared web app supplies the Expo WebView UI. The new authenticated flow is:

`Login → Dashboard → Subjects → Practical → Quiz/Test → Result → Progress → PDF / Share`

## Coverage

- **313303 Digital Techniques:** all 18 practicals, including gates, universal-gate constructions, De Morgan, adders/subtractors, decoder, comparator, MUX/DEMUX, flip-flops, registers, counters and R-2R DAC.
- **313305 Digital Techniques & Microprocessors:** all 15 practicals, including logic, SOP/POS, latch, 8086 addressing, arithmetic, BCD, multiplication/division, array operations and shifts/rotations.
- Numbering, mandatory markers and printed-page references follow the supplied manuals. Study notes and questions are newly written summaries, not copies of the manuals.
- There are two MCQs per practical (66 total). A subject test includes every question in that subject (36 DT / 30 DTM).
- Digital workbenches model ideal logic. The 8086 explorer models the relevant operations; it is not a complete assembler/emulator. Hardware wiring, electrical timing and formal practical assessment still use the prescribed equipment.
- Existing science/engineering simulations remain available under **Lab**. Their older progress records remain in the existing dashboard/API and teacher reports. The new subject charts and downloadable report cover DT/DTM assessments.
- AIML, WMC and Cyber Security were treated as examples, not added as fabricated syllabus content.

## Practical visuals

All 33 DT/DTM practicals have responsive visual workbenches. Digital diagrams show input switches, high/low paths, truth tables, segment displays, selected MUX channels, stored bits, recent state traces and weighted DAC contributions. Clocked circuits support single pulses and a one-second automatic clock; transparent and SR latches respond directly to their inputs.

Processor diagrams offer Play/Pause, Next step and Reset. Array operations also offer Finish and scroll through every input byte. Traces cover address formation, arithmetic and flags, BCD conversion, multiply/divide registers, comparisons, insertion sorting, memory copying, counting, shifts and carry rotation. Sixteen-bit displays wrap into two byte rows on narrow phones. Motion pauses when the page is hidden and respects reduced-motion preferences; manual stepping remains available.

Theories and methods are expandable below each workbench. Observations remain session-only; existing topic completion and assessment persistence are unchanged. These web updates appear in the existing testing APK after reopening it while the local server is running.

## Persistence and scoring

Existing JWT login and MongoDB accounts are reused. New collections are `learningattempts`, `topiccompletions`, and `reportcontacts`. No student result is stored as a shared browser-only value.

The server serves questions without answer keys, validates every submitted answer, computes marks and stores an immutable attempt. Submission IDs have a unique user-scoped index to make retries idempotent. Retaking creates a new ID. Existing results are never overwritten. Teacher summaries require the existing `admin` role; registration does not grant that role.

Progress = marked-complete topics / total topics. Quiz and test charts average saved attempts separately. Subject strength uses the combined average: strong >=75%, developing 50–74%, needs practice <50%. Unattempted subjects show **Not assessed**, not a fabricated percentage. Topic completion is a student study record, not proof of a hardware practical being assessed by a teacher.

## Reports and contacts

**Download PDF** produces a paginated report with student identity, completion, scores, subject strengths and every new assessment attempt. It is labelled a personal learning record, not an official marksheet.

**Share report** uses browser file sharing where available and otherwise downloads the file with an attachment instruction. In a newly built native app, the WebView passes the PDF to Expo: Android download uses the system folder picker; sharing uses the native share sheet; iOS saving uses the share sheet's Save to Files action.

Saved contacts belong to the logged-in account. **Compose email** opens a draft with the selected contact and progress summary. Browsers cannot attach a generated local PDF to `mailto:`; the UI explicitly asks the student to attach the downloaded report. No email is sent automatically.

## Run and deploy

1. Start MongoDB and configure `server/.env` using `server/.env.example`, including a strong `JWT_SECRET`.
2. Run `npm run server`, then `npm run dev:network`.
3. Configure `mobile/.env` with `EXPO_PUBLIC_WEB_APP_URL` set to the Vite network URL, then run `npm run mobile:start`.
4. For production, deploy both the web UI and Express API. Build the web UI with `VITE_API_BASE_URL=https://your-api.example/api`, allow the web origin in API `CORS_ORIGIN`, and set the native website URL to the deployed UI.
5. The updated testing APK is `Virtual-Science-Lab-1.1.0-testing.apk`; see [installation notes](ANDROID-INSTALL.md). It includes the report bridge and uses this computer on the same Wi-Fi. `npm run mobile:export` verifies JavaScript bundling; it does not create an installable APK.

If macOS AirPlay occupies port 5000, set API `PORT=5055` and run Vite with `VITE_API_PROXY_TARGET=http://localhost:5055` (or set `VITE_API_BASE_URL` and the corresponding API CORS origin).

## Validation

- `npm test`: experiment logic, digital workbenches, assessment scoring, login, MongoDB persistence, duplicate retries, contact ownership and admin restrictions. Integration tests use temporary records and clean up their own fixtures; a local MongoDB server is required.
- `npm run build`: production web bundle.
- `npm run mobile:export`: Expo Android JavaScript bundle.
- Report QA: generate a long sample report and inspect rendered pages for pagination and clipping.
- Physical-device checks still needed: Android folder picker/share targets, iOS Save to Files, keyboard/safe-area behavior, and app links on the deployed origin.

## Login and science quiz fixes

Science quizzes now load from authenticated `/api/quizzes` endpoints and save immutable server-graded `quizattempts`. The old `/api/progress` POST accepts answers and a submission ID; client-supplied scores are ignored. Startup fills missing catalog entries without deleting data. Login survives temporary network failures, and quiz drafts are scoped to each account in session storage.
