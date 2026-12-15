# AI content authoring guide

This guide describes the content format implemented in this branch. It is intended for adding Spanish (Castilian) learning material with AI assistance.

## 1. Architecture: build time only

**All content discovery, validation, Markdown parsing and transformation happen before the app runs. Nothing is generated on the fly in the browser.**

Source files are stored under `assets/content/`. The Node script `scripts/content-discovery.mjs` scans them and generates `assets/content/catalog.generated.json`. The generated catalogue contains discovered levels and units, ready-to-render grammar HTML, and structured test data. Angular's `LearningContentService` loads this finished JSON file; it does not scan directories, parse Markdown or generate content.

```bash
npm run validate:content
npm run content:generate
npm run build
```

`npm start`, `npm run watch` and `npm run build` run content generation first. Never edit `catalog.generated.json` manually. Never add browser-side discovery, Markdown parsing or catalogue generation.

## 2. File locations and naming

Create one Markdown file per grammar topic and one Markdown file per test. Files must be directly inside the level folder; nested directories are not discovered.

```text
assets/content/
  grammar/<LEVEL>/*.md
  tests/<LEVEL>/*.md
  levels/<LEVEL>.json          # optional display metadata
  catalog.generated.json      # generated; do not edit
```

Examples: `assets/content/grammar/A1/ser-identidad.md` and `assets/content/tests/A1/ser-identidad-practice.md`.

The level folder is the level ID (`A1`, `A2`, `B1`, `B2`). Use URL-safe lowercase filenames containing letters, digits, dots and hyphens, ending in `.md`. A level becomes available automatically when at least one valid grammar or test file exists.

## 3. Grammar lesson format

A grammar file begins with a JSON front matter block followed by Markdown. Required metadata:

- `id`: globally unique, stable content ID, e.g. `a1-ser-identidad`. Do not derive it from a translated title or change it after publication.
- `title`: learner-facing title.
- `unitId`: stable unit grouping ID, e.g. `unidad-1`. Several grammar files may share a unit.

Optional metadata: `order` (non-negative integer) and `description` (short summary).

The body must contain an H1 heading. Keep it consistent with `title`. The restricted renderer supports H1–H4 headings, paragraphs, unordered lists, tables, bold, italic and inline code. HTML is escaped and not executed. Do not rely on images, embedded HTML, links or unsupported Markdown features.

### Recommended pedagogical structure

1. Learning objective: what the learner will be able to say or understand.
2. Explanation in Bulgarian, broken into short sections.
3. Spanish explanation where useful.
4. Formation/conjugation tables and usage patterns.
5. Natural Castilian Spanish examples, each with Bulgarian translation.
6. Common mistakes or a contrast with a similar construction.
7. Short recap.

Use only sections that fit the topic. Keep one coherent main grammar topic per file. Match vocabulary and explanations to the requested CEFR level; do not introduce unexplained advanced grammar.

### Copy-ready grammar template

```md
---
{
  "id": "a1-example-topic",
  "title": "Заглавие на граматичната тема",
  "unitId": "unidad-1",
  "order": 30,
  "description": "Кратко описание на темата."
}
---

# Заглавие на граматичната тема

**Ниво:** A1  
**Урок:** Unidad 1 · Име на урока

## Цели

След тази тема ще можеш да…

## На български

Обясни правилото ясно и стъпка по стъпка.

### Образуване и употреба

| Форма | Употреба |
|---|---|
| … | … |

### Примери

- **Пример на испански.** — Превод на български.
- **Още един пример.** — Превод на български.

## En español

Explicación breve y adecuada al nivel.

### Ejemplos

- **Ejemplo en español.**
- **Otro ejemplo.**

## Чести грешки

- Неправилно: … → Правилно: …

## Обобщение

Кратко припомняне на най-важното.
```

## 4. Test format

A test Markdown file must contain exactly one fenced `json` block. That JSON block is the source of truth for questions, answer keys, hints and feedback. Do not put answer keys only in prose outside the JSON.

Required test fields:

- `schemaVersion`: `1`.
- `id`: globally unique test ID, e.g. `a1-ser-identidad-practice`.
- `level`: must exactly match the parent folder.
- `title`: learner-facing title.
- `questions`: non-empty array.

Optional fields: `unitId` (must match a unit discovered from grammar files in the same level), `order` (non-negative integer), and `description`. Omit `unitId` for level-wide/cumulative tests.

Every question requires a unique `id` within the test, `type`, `prompt`, positive numeric `points` and explanatory `feedback`. `hint` is optional and must guide thinking without revealing the answer. Questions must be independent of each other.

### Supported question types (schema v1)

| Type | Required answer fields | Notes |
|---|---|---|
| `single-choice` | `options[]`, `correctOptionId` | Exactly one correct option. |
| `dropdown` | `options[]`, `correctOptionId` | Choice in a sentence/context. |
| `multiple-choice` | `options[]`, `correctOptionIds[]` | Include all and only the correct option IDs. |
| `short-answer` | `acceptedAnswers[]` | Include genuinely correct variants only; optional `normalization`. |
| `fill-in-the-blanks` | `text`, `blanks[]` | Use `{{blankId}}` in text; each placeholder must match a blank with `acceptedAnswers[]`. |
| `matching` | `pairs[]` | Every pair has unique `id`, `left` and `right`. |
| `ordering` | `items[]`, `correctOrder[]` | Correct order contains each item ID exactly once. |
| `true-false` | `correctValue` | Boolean `true` or `false`. |
| `categorization` | `categories[]`, `items[]` | Every item has `id`, `text` and a valid `correctCategoryId`. |

For choice questions, every option must have a unique ID and non-empty text. All IDs referenced by answer keys must exist. Use simple IDs such as `a`, `b`, `c` or `item-1`.

### Copy-ready test template

```md
# Заглавие на теста

Кратко описание за ученика.

\`\`\`json
{
  "schemaVersion": 1,
  "id": "a1-example-topic-practice",
  "level": "A1",
  "unitId": "unidad-1",
  "title": "Практика: примерна тема",
  "description": "Кратко описание за ученика.",
  "order": 30,
  "questions": [
    {
      "id": "q1",
      "type": "single-choice",
      "prompt": "Избери правилната форма: Yo ___ de España.",
      "points": 1,
      "options": [
        { "id": "a", "text": "soy" },
        { "id": "b", "text": "eres" },
        { "id": "c", "text": "es" }
      ],
      "correctOptionId": "a",
      "hint": "Помисли коя форма се използва с yo.",
      "feedback": "С yo използваме soy."
    },
    {
      "id": "q2",
      "type": "short-answer",
      "prompt": "Напиши на испански: Аз съм от България.",
      "points": 1,
      "acceptedAnswers": ["Soy de Bulgaria.", "Soy de Bulgaria"],
      "feedback": "За произход използваме ser: Soy de Bulgaria."
    }
  ]
}
\`\`\`
```

For working examples of all nine question types, see `assets/content/tests/A1/question-types-demo.md`. It is a technical demo, not a learner-facing test.

## 5. AI generation workflow

Provide the relevant source material (coursebook pages, grammar reference, vocabulary list or notes), CEFR level, unit ID and learning objectives. Ask AI to:

1. Use only what the supplied sources support; explicitly flag gaps instead of inventing source-specific facts.
2. Produce one grammar file per coherent topic using the exact front matter contract.
3. Produce a separate test file containing exactly one valid JSON block.
4. Use Castilian Spanish and Bulgarian explanations/translations; keep content within the requested CEFR level.
5. Test the stated learning objectives with varied, meaningful questions.
6. Check every answer key, accepted answer, matching pair, ordering sequence and category reference.
7. Use globally unique stable content IDs and ensure the test `unitId` matches the grammar unit.
8. Return proposed file paths and complete file contents. Do not modify Angular code or the generated catalogue.

### Suggested prompt

> Using only the supplied source material, create content for Spanish (Castilian), level [A1/A2/B1/B2], unit [unitId].
>
> First identify the grammar points and learning objectives supported by the source. Then create one or more focused grammar Markdown files and a learner-facing test Markdown file with [number] questions, following `docs/AI-CONTENT-AUTHORING.md`.
>
> Write explanations and translations in Bulgarian. Spanish examples must be natural for Spain and appropriate to the CEFR level. Do not invent rules or source content. Avoid ambiguity, duplicate questions and hints that reveal answers. Include useful feedback and all genuinely correct accepted-answer variants.
>
> Use globally unique stable IDs, URL-safe filenames, the specified level and unit IDs. Return complete file contents and paths. Do not edit application code or `catalog.generated.json`.

## 6. Validate and build

After adding or editing files:

```bash
npm run validate:content
npm run content:generate
npm run build
npm run test:regression
```

The validator checks discovery, metadata, IDs, question types, required fields and answer references. The build regenerates the catalogue. Review generated output when debugging, but never hand-edit it. CI runs validation and build.

## 7. Compatibility rules

- Do not rename or reuse published content IDs without treating it as a migration.
- Do not change `schemaVersion` or add question types without updating models, discovery/validation, grading, UI and tests together.
- Do not assume arbitrary metadata fields are supported; update the contract and generator first.
- Do not add nested content directories; the current discovery script scans files directly inside each level directory.
- Never add browser-side content discovery, Markdown parsing or catalogue generation. The generated catalogue is the runtime content payload.


## 8. Готови специализирани AI prompts

За повтаряеми задачи използвай готовите prompt файлове в `docs/prompts/`:

- [01 — Генериране на нов урок по граматика](prompts/01-GENERATE-GRAMMAR-LESSON.md)
- [02 — Подобряване на съществуващ урок по граматика](prompts/02-IMPROVE-GRAMMAR-LESSON.md)
- [03 — Генериране на тест за урок или общ тест за ниво](prompts/03-GENERATE-TEST.md)
- [04 — Актуализиране и подобряване на тест за урок или общ тест за ниво](prompts/04-UPDATE-TEST.md)

Всеки prompt изисква от AI да върне цял файл в правилния формат и да запази ограниченията на текущата архитектура. При тестовете режимът „урок“ използва съответния `unitId`, а режимът „цяло ниво“ не задава `unitId`.
