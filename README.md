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
