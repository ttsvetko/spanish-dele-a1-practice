# Baseline inventory — filesystem-driven content architecture

**Date:** 15 December 2026  
**Branch:** `fix/level-selection-navigation`  
**Pull request:** [#2](https://github.com/ttsvetko/spanish-dele-a1-practice/pull/2)

## CI baseline

The GitHub Actions run for head commit `679135b33aeccd11e34f245e898269d998b84bb0` completed successfully.

| Step | Result |
|---|---|
| npm install | Passed |
| npm run test:regression | Passed |
| npm run validate:content | Passed |
| npm run build | Passed |

This is a repository CI baseline. It does not represent a browser smoke test or verification of the deployed GitHub Pages site.

## Current content sources

| Content | Current source | Current coupling |
|---|---|---|
| Grammar topics | `assets/content/manifest.json` + Markdown files | Manifest manually lists entries, titles, IDs, unit IDs and paths |
| Tests | Manifest + Markdown files with fenced JSON | Manifest manually lists test paths; test JSON contains question definitions |
| Level list | Manifest | A1/A2/B1/B2 explicitly listed, including planned empty levels |
| Legacy lessons | `assets/js/lessons.js` | Loaded globally as `window.LESSONS` |
| Legacy practice | `assets/js/practice.js` | Loaded globally as `window.QUIZ` and `window.GENERAL_TESTS` |
| Vocabulary | `assets/data/vocabulary.csv` | Existing `level` column; consumers use positional row arrays |
| Verbs | `assets/data/verbs.csv`, `assets/data/verb_conjugations.csv` | Separate CSV data sources |
| Local progress | `src/app/progress-storage.mjs` | Legacy keys `a1done`, `a1words`, `a1quiz`; new `learningTestResults` |
| Cloud progress | `ProgressSyncService` | Legacy payload fields `completed`, `learned`, `quizResults` plus new learning test results |

## Current architectural constraints confirmed

1. `LearningLevel` is a closed TypeScript union: A1, A2, B1, B2.
2. Runtime content validation accepts only those four level IDs and requires exactly four entries.
3. The Node content validator reads `manifest.json` and requires exactly A1, A2, B1 and B2.
4. `LearningContentService` loads `manifest.json`; grammar and test documents are fetched separately.
5. The current content fetch path for tests is not consistently resolved against `document.baseURI`; nested GitHub Pages routes need explicit verification/fix.
6. Legacy A1 lessons and quizzes remain in global JavaScript data and must not be deleted during the first catalogue migration.
7. Existing progress storage must remain compatible until a separate migration is implemented.

## Regression scope already covered

The existing test suite contains regression coverage for:
- custom path navigation;
- Firebase auth/persistence behavior;
- legacy tests and flashcards;
- learning test player;
- progress actions, merging and storage;
- vocabulary data.

The suite is not a substitute for browser verification of every interactive screen.

## Exit criteria for Phase 0

- [x] Current CI pipeline is green on the working branch.
- [x] Content source locations and hard-coded assumptions are documented.
- [x] Legacy progress keys and cloud payload fields are identified.
- [x] Legacy global A1 sources are identified.
- [ ] Browser-level smoke test and live GitHub Pages deployment are still pending; these belong to the final validation phase.
