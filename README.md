# Español — Spanish learning practice

A Bulgarian-language study companion for Castilian Spanish, organized by CEFR level and lesson. The current published learning content is A1; the content architecture supports adding further levels without changing Angular application code.

## Technology

- Angular 22 with standalone components and Angular Material
- TypeScript, RxJS and Firebase
- Build-time content discovery and compilation with Node.js
- Playwright browser tests and Node regression tests
- Static deployment to GitHub Pages

## Learning content

Authoritative content sources live under `assets/content/`:

- `lessons/<LEVEL>/*.md` — grammar lessons with JSON front matter and Markdown body.
- `tests/<LEVEL>/*.md` — tests with exactly one fenced JSON block (`schemaVersion: 1`).
- `levels/<LEVEL>.json` — optional level display metadata.
- `catalog.generated.json` — generated build artifact; never edit manually.

The build script `scripts/content-discovery.mjs` discovers and compiles source files into the catalogue. Angular loads the generated catalogue; the browser does not scan directories or parse Markdown/JSON source files. Legacy A1 lessons, quizzes and vocabulary data remain in their existing source files where still used for compatibility.

See:
- [AI content authoring guide](docs/AI-CONTENT-AUTHORING.md)
- [Content contract](docs/CONTENT-CONTRACT.md)
- [AI prompt library](docs/prompts/)
- [A1 regression checklist](docs/A1-REGRESSION-CHECKLIST.md)
- [Development roadmap](ROADMAP.md)

## Features

- Bulgarian explanations and Spanish examples for grammar topics
- Grammar grouped by CEFR level and unit
- Structured tests with nine supported question types
- Vocabulary, flashcards and conjugation data
- Local progress tracking and optional Firebase synchronization
- Responsive Angular interface and direct lesson/test routes

## Development

Requirements: Node.js 24 and npm.

```bash
npm ci
npm start
```

Useful checks:

```bash
npm run validate:content
npm run test:regression
npm run build
npm run test:e2e
```

The build generates `assets/content/catalog.generated.json` before Angular compilation. The production output is generated under `docs/browser`.

## GitHub Pages

The GitHub Actions workflow builds and deploys `docs/browser` to GitHub Pages. Configure **Settings → Pages → Build and deployment → Source: GitHub Actions**.

Expected site URL:
https://ttsvetko.github.io/spanish-dele-a1-practice/

## Firebase accounts and cloud progress

The app is designed to work locally as a guest and optionally sync progress to Firebase.

1. Create a Firebase project and add a Web app.
2. Enable Anonymous and Google sign-in providers.
3. Add `ttsvetko.github.io` and `localhost` to authorized domains as appropriate.
4. Create Cloud Firestore and publish the rules from `firestore.rules`.
5. Configure the web-app values in `src/app/firebase-config.ts` if using a different Firebase project.

The Firebase web configuration is intended for browser use, not as a server secret. Firestore Security Rules are essential before relying on cloud sync. Local browser progress remains available independently.

## Scope

This is an evolving personal study aid, not an official DELE exam or a replacement for the textbook. It is not affiliated with Difusión.
