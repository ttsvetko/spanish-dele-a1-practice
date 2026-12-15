# Español A1 — Aula Internacional Plus 1

A Bulgarian-language study companion for Castilian Spanish A1, organized around Units 0–8.

## Technology

- Angular 22.3.3 with standalone components and TypeScript
- Angular Material 22.3.3 for navigation, cards, buttons, chips, expansion panels, forms, progress bars and dialogs/feedback
- Angular CLI application builder
- Responsive layout and GitHub Pages deployment workflow
- Browser localStorage for lesson and vocabulary progress

The lesson and exercise content is retained in `assets/js/lessons.js` and `assets/js/practice.js` and loaded into the Angular application. The Angular UI renders the same course material and practice collections.

## Features

- Bulgarian explanations and beginner-friendly Spanish explanations for grammar topics
- Conjugation tables, Spanish examples and Bulgarian translations
- Translated vocabulary section embedded in every unit, reusing the 275-word curated flashcard collection
- Unit navigation, unit-specific practice quizzes, six cumulative A1 tests, vocabulary flashcards grouped by unit
- Local progress tracking in the browser

## Course alignment

The lesson sequence follows the unit headings and grammar/communication sections in *Aula Internacional Plus 1*. The content has been expanded using the uploaded coursebook pages and relevant grammar reference material. The flashcard collection is a curated study selection, not a word-for-word transcription of every item or exercise in the book.

## Development

Requirements: Node.js 24 and npm.

```bash
npm ci
npm start
```

Production build:

```bash
npm run build
```

The production build is generated in `docs/browser`.

## GitHub Pages

A GitHub Actions workflow builds Angular and deploys the contents of `docs/browser` to GitHub Pages on pushes to `main`. In repository settings, set **Settings → Pages → Build and deployment → Source: GitHub Actions** if it is not already selected.

The expected site URL is:
https://ttsvetko.github.io/spanish-dele-a1-practice/

## Content note

This is an evolving personal study aid, not an official DELE exam or a replacement for the textbook. It is not affiliated with Difusión.


## Firebase accounts and cloud progress

The app is designed to work immediately as a local guest and optionally sync progress to Firebase after configuration.

### 1. Create a Firebase project

1. Create a project at https://console.firebase.google.com/.
2. Add a **Web app** and copy its Firebase configuration.
3. In **Authentication → Sign-in method**, enable **Anonymous** and **Google** providers.
4. In **Authentication → Settings → Authorized domains**, add `ttsvetko.github.io`.
5. Create a **Cloud Firestore** database (production mode).

### 2. Add the web configuration

The current branch already contains a Firebase web-app configuration in `src/app/firebase-config.ts`. If you intend to use a different Firebase project, replace all six values (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, and `appId`) with that project's web-app configuration.

The Firebase web configuration is intended to be included in a browser app; it is not a server secret. The app considers Firebase configured when all six values are non-empty. Firestore Security Rules are essential: publish the rules below in the matching Firebase project before relying on cloud sync. Until then, local browser progress remains available, but cloud operations may fail.

### 3. Apply Firestore rules

Publish the contents of `firestore.rules` in **Firestore Database → Rules**. Each signed-in user can read and write only the document whose ID matches their Firebase Authentication UID.

### Guest-to-Google flow

- Before Firebase is configured, the app works as a local guest using browser storage.
- After configuration, the app automatically creates an anonymous Firebase session for a guest.
- **Запази прогреса с Google** links a Google identity to the anonymous account when possible.
- If that Google identity already has an account, the app signs in to it and merges the current device's local lesson, vocabulary, and quiz progress with cloud progress.
- Progress is stored in `users/{uid}` in Firestore. No passwords are collected by this app.

### Local development

Use the GitHub Pages host above as an authorized domain for production. For local development, also add `localhost` to Firebase Authentication's authorized domains.

### Browser regression tests

The project uses Playwright for real-browser smoke tests against the production build. After `npm install` and `npm run build`, run `npm run test:e2e`. The preview server emulates the GitHub Pages base path and `404.html` deep-link fallback. CI installs Chromium and checks grammar/test deep links and legacy A1 unit navigation; failure screenshots and traces are retained by Playwright.
