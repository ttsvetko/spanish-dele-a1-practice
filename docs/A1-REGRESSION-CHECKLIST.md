# A1 regression checklist

This checklist protects the existing A1 experience while the application evolves into a multi-level platform.

## Automated checks

Run these before merging changes that touch learning content, navigation, progress, or the test player:

```bash
npm install
npm run test:regression
npm run validate:content
npm run build
```

- [x] Legacy localStorage keys remain unchanged: `a1done`, `a1words`, `a1quiz`.
- [x] Existing A1 progress is read from the legacy keys.
- [x] Missing, malformed, and non-array localStorage values fall back safely.
- [x] Progress writes continue to use the legacy keys and separately store `learningTestResults`.
- [x] Reset writes empty arrays to every legacy and new progress key.
- [x] Unit completion can be toggled on and off.
- [x] Learned words are added once without mutating the previous array.
- [x] Legacy quiz history is prepended without dropping older entries.
- [x] New learning-test history is capped at 100 results.
- [x] Flashcard deck creation/restoration and legacy test data are covered by regression tests.
- [x] Existing route parsing, legacy hash migration, and route building are covered.
- [x] Build-time content compilation is covered: generated lessons contain rendered HTML without front matter; generated tests include parsed JSON objects.
- [x] Angular learning components consume compiled content and do not fetch/parse individual Markdown files at runtime.
- [x] Vocabulary parsing and level metadata are covered.
- [x] Cloud/local progress merge retains both sides and deduplicates identified results.
- [x] The production A1 migration function is exercised after a real cloud/local merge in regression tests, including idempotency.
- [x] Cloud write queue preserves invocation order and recovers after a failed write.
- [x] Firebase auth/persistence fallback behavior has regression coverage.
- [x] A1 demo covers all nine exercise types; the player has a grading branch and a rendered template branch for each type.
- [x] Ordering exercises restart in a scrambled state rather than revealing the correct order.
- [x] CI runs regression tests, content validation, and production build.

## Manual browser checks still required

These checks require a real browser session and cannot be established by Node unit tests alone.

- [ ] Open the deployed app and confirm the A1 home screen and unit list render.
- [ ] Open each A1 unit and verify its lesson text, grammar and practice controls.
- [ ] Complete an existing legacy A1 quiz; verify score and history.
- [ ] Reload and confirm completed units, learned words and quiz history persist.
- [ ] Open flashcards for all words and for an individual unit; flip, mark known, and navigate back/forward.
- [ ] Search the dictionary, open a word detail, and return using browser navigation.
- [ ] Open a nested URL directly and reload it; confirm the correct view is restored.
- [ ] Use browser Back/Forward between grammar topics and confirm both URL and displayed lesson change.
- [ ] Confirm grammar front matter (ID, title, unit ID, order) is not visible in the lesson body.
- [ ] Confirm A2/B1/B2 remain visibly unavailable where no content is published.
- [ ] Reset progress and confirm all local A1 progress is cleared after reload.
- [ ] In a Firebase-enabled browser, verify guest progress sync, Google sign-in/linking, sign-out to guest, and persistence after reload.
- [ ] Verify a failed/offline cloud write does not remove locally saved progress.
- [ ] Check the mobile layout at a narrow viewport and verify the navigation drawer opens/closes.

## Release gate

Do not merge while an automated check is failing or while a known data-loss regression remains unresolved. Record the date, deployment URL/commit, browser/device, and outcome for each manual check. Firebase checks must be performed only against the intended project/environment.
