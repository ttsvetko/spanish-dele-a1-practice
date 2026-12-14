# Español A1 — Aula Internacional Plus 1

A Bulgarian-language study companion for Castilian Spanish A1, organized around units 0–8.

## Current features
- Bulgarian explanations and beginner-friendly Spanish explanations for grammar topics
- Conjugation tables, Spanish examples and Bulgarian translations
- A translated vocabulary section embedded in every unit, reusing the 275-word curated flashcard collection
- Unit navigation, unit-specific practice quizzes plus a cumulative A1 test, vocabulary flashcards grouped by unit
- Local progress tracking in the browser

## Course alignment
The lesson sequence follows the unit headings and grammar/communication sections in *Aula Internacional Plus 1*. The current content has been expanded using the uploaded coursebook pages, including:
- Unit 0: greetings, spelling, alphabet, classroom objects and classroom communication
- Unit 1–2: personal information, regular present-tense forms, gender and articles, motives with por/para/porque, and querer + infinitive
- Unit 3–8: hay/estar, muy/mucho, interrogatives, superlative, demonstratives, tener que, ir/preferir, gustar, possessives, frequency, reflexive verbs, direct object pronouns, restaurant language, place expressions, quantifiers and directions

The flashcard collection is now grouped by unit and follows the textbook's visible LÉXICO sections (Units 0–8). It is a curated study selection, not a word-for-word transcription of every item or exercise in the book. Each unit has a short unit-specific quiz; a cumulative quiz is also available.

## Repository structure
- `index.html` — page shell and asset references
- `assets/css/styles.css` — layout, visual design and responsive breakpoints
- `assets/js/lessons.js` — lesson content, grouped by unit (0–8)
- `assets/js/practice.js` — mixed quiz and vocabulary deck
- `assets/js/app.js` — navigation, rendering, interactions and local progress

The content and interface logic are separated so lessons and exercises can be expanded without editing one large HTML file.

## Responsive layout
The interface uses a wider desktop workspace (up to 1800px) and adapts to tablet and phone widths. Every lesson now includes its own Spanish–Bulgarian vocabulary list alongside the grammar. On smaller screens, lesson navigation becomes a horizontally scrollable strip, content panels stack vertically, and tables can be scrolled horizontally.

## Run locally
Open `index.html` in a modern browser.

## Publish with GitHub Pages
1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/ (root)**, then click **Save**.
4. GitHub will publish the site at:
   https://ttsvetko.github.io/spanish-dele-a1-practice/

## Content note
This is an evolving personal study aid, not an official DELE exam or a replacement for the textbook. It is not affiliated with Difusión.


## General A1 tests

Six cumulative tests cover Units 0–8 with three difficulty levels: 🌶️ easy, 🌶️🌶️ intermediate, and 🌶️🌶️🌶️ challenging. Each test has 10 questions, automatic scoring, and explanations for every answer. The additional tests broaden practice with A1 grammar from the coursebook and the uploaded grammar reference, including articles, gender and number agreement, present-tense forms, ser/estar/hay, demonstratives, quantifiers, reflexive verbs, object pronouns, interrogatives, prepositions, and por/para. Unit-specific quizzes and the short mixed review remain available.


## Navigation and flashcards
- AngularJS 1.8 with ngRoute provides separate hash routes for the home page, each unit, flashcards (all or by unit), general tests, unit tests, the quick review, and progress.
- Browser back/forward navigation restores the corresponding section. Hash routing keeps the static site compatible with GitHub Pages.
- Flashcards use an accessible 3D flip animation to reveal the Bulgarian translation.
