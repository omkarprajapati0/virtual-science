# LabVerse Android 1.3.0

**APK:** `LabVerse-1.3.0.apk` (version 1.3.0, code 6).

**Public website:** https://labverse-y1tf.onrender.com/

The app opens the hosted website and API over HTTPS. Friends can install the APK or open the website from any internet connection. This computer does not need to remain on.

## Install

1. Transfer `LabVerse-1.3.0.apk` to an Android phone and open it. Allow installation from the app opening the APK if Android asks.
2. Install the update, open LabVerse, and create a separate account for each student.
3. Study a practical, submit a quiz or test, and open Progress to view saved results and download/share the report.

APKs older than 1.2.0 point to the local Wi-Fi server or the old static website. Install this version to use public hosting. Accounts previously created on the local computer are not automatically migrated; register on the hosted app.

Render Free can sleep while idle, so the first opening may take around a minute. An internet connection is required.

## Verification (2026-10-08)

- Render deployment live; public `/api/health` returned HTTP 200 with MongoDB connected.
- Hosted API checks passed: two registrations, login, profile, quiz grading, subject test submission, duplicate-submit protection, saved completion/attempts, and isolation of two students' progress.
- Android release build passed; package version, LabVerse label, APK signature, and embedded HTTPS URL verified.
- APK uses the existing development signing certificate for direct installation. It is not a Play Store release. Physical-phone installation and native PDF sharing were not tested in this deployment session.

## Light and dark mode (1.3.0)

Use the sun/moon button beside the menu. The app follows your device preference until you choose a theme, then remembers that choice on this device. Android status-bar icons, loading and connection-error screens follow the active theme. Progress reports retain a print-friendly white background.

## Release QA (2026-10-09)

- All 50 automated tests pass, including authentication, student isolation, assessment grading, progress aggregation, practical calculations, and theme preference storage.
- All 77 activity routes checked in desktop dark mode and narrow-mobile light mode: no route crashes or horizontal overflow after fixing practical state reuse during navigation.
- Browser checks: login, saved theme after reload, mobile navigation, topic completion, quiz submission (2/2), nine-subject progress, and PDF download. The downloaded two-page PDF was rendered and visually reviewed.
- Production dependency audit: zero known vulnerabilities. Web production build and Android release build pass; APK version and signature verified.
- Physical-phone installation, Android status-bar appearance, system PDF folder picker and native share-sheet delivery still require testing on a connected phone. This is not a claim that every possible interaction or device has been tested.
